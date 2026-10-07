import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from './config';
import {
  TeacherProfile,
  TuitionClass,
  Student,
  FeePayment,
  AttendanceRecord,
  SubscriptionPlan,
  UserFeedback,
} from '../types';

export interface UserDocumentData extends TeacherProfile {
  plan?: SubscriptionPlan;
  createdAt?: string;
  onboardingCompleted?: boolean;
}

// Helper to remove undefined keys before writing to Firestore
function sanitizeObject<T extends Record<string, any>>(obj: T): T {
  const sanitized: any = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

/**
 * Fetch or initialize teacher profile document at users/{uid}
 */
export async function getOrCreateTeacherProfile(
  uid: string,
  fallbackProfile?: Partial<TeacherProfile>
): Promise<{ profile: TeacherProfile; plan: SubscriptionPlan; onboardingCompleted: boolean }> {
  const userDocRef = doc(db, 'users', uid);
  const snap = await getDoc(userDocRef);

  if (snap.exists()) {
    const data = snap.data() as UserDocumentData;
    const profile: TeacherProfile = {
      name: data.name || fallbackProfile?.name || 'Teacher',
      email: data.email || fallbackProfile?.email || '',
      phone: data.phone || fallbackProfile?.phone || '',
      subject: data.subject || fallbackProfile?.subject || '',
      centerName: data.centerName || fallbackProfile?.centerName || '',
      onboardingCompleted: data.onboardingCompleted ?? false,
    };
    const plan: SubscriptionPlan = data.plan === 'pro' ? 'pro' : 'free';
    return { profile, plan, onboardingCompleted: data.onboardingCompleted ?? false };
  }

  // Create initial profile document for new user
  const initialProfile: TeacherProfile = {
    name: fallbackProfile?.name || 'Teacher',
    email: fallbackProfile?.email || '',
    phone: fallbackProfile?.phone || '',
    subject: fallbackProfile?.subject || '',
    centerName: fallbackProfile?.centerName || '',
    onboardingCompleted: false,
  };

  const initialData: UserDocumentData = {
    ...initialProfile,
    plan: 'free',
    createdAt: new Date().toISOString(),
    onboardingCompleted: false,
  };

  await setDoc(userDocRef, sanitizeObject(initialData));
  return { profile: initialProfile, plan: 'free', onboardingCompleted: false };
}

/**
 * Save updated teacher profile
 */
export async function saveTeacherProfile(
  uid: string,
  profile: TeacherProfile
): Promise<void> {
  const userDocRef = doc(db, 'users', uid);
  await setDoc(userDocRef, sanitizeObject(profile), { merge: true });
}

/**
 * Save onboarding completion status in users/{uid}
 */
export async function saveTeacherOnboardingStatus(
  uid: string,
  completed: boolean
): Promise<void> {
  const userDocRef = doc(db, 'users', uid);
  await setDoc(userDocRef, { onboardingCompleted: completed }, { merge: true });
}

/**
 * Save subscription plan preference
 */
export async function saveTeacherPlan(
  uid: string,
  plan: SubscriptionPlan
): Promise<void> {
  const userDocRef = doc(db, 'users', uid);
  await setDoc(userDocRef, { plan }, { merge: true });
}

/**
 * Fetch all subcollections belonging to this user:
 * users/{uid}/classes
 * users/{uid}/students
 * users/{uid}/fees
 * users/{uid}/attendance
 */
export async function loadUserAppData(uid: string): Promise<{
  classes: TuitionClass[];
  students: Student[];
  fees: FeePayment[];
  attendance: AttendanceRecord[];
}> {
  const [classesSnap, studentsSnap, feesSnap, attendanceSnap] = await Promise.all([
    getDocs(collection(db, 'users', uid, 'classes')),
    getDocs(collection(db, 'users', uid, 'students')),
    getDocs(collection(db, 'users', uid, 'fees')),
    getDocs(collection(db, 'users', uid, 'attendance')),
  ]);

  const classes: TuitionClass[] = classesSnap.docs.map(
    (d) => ({ ...d.data(), id: d.id } as TuitionClass)
  );

  const students: Student[] = studentsSnap.docs.map(
    (d) => ({ ...d.data(), id: d.id } as Student)
  );

  const fees: FeePayment[] = feesSnap.docs.map(
    (d) => ({ ...d.data(), id: d.id } as FeePayment)
  );

  const attendance: AttendanceRecord[] = attendanceSnap.docs.map(
    (d) => ({ ...d.data(), id: d.id } as AttendanceRecord)
  );

  return { classes, students, fees, attendance };
}

/**
 * Create or update a class in users/{uid}/classes/{classId}
 */
export async function saveClassDoc(
  uid: string,
  tuitionClass: TuitionClass
): Promise<void> {
  const classRef = doc(db, 'users', uid, 'classes', tuitionClass.id);
  await setDoc(classRef, sanitizeObject(tuitionClass), { merge: true });
}

/**
 * Delete a class and all associated data for this user
 */
export async function deleteClassAndRelatedDocs(
  uid: string,
  classId: string,
  studentIdsToDelete: string[],
  feeIdsToDelete: string[],
  attendanceIdsToDelete: string[]
): Promise<void> {
  const batch = writeBatch(db);

  // Delete class document
  batch.delete(doc(db, 'users', uid, 'classes', classId));

  // Delete related student documents
  for (const sId of studentIdsToDelete) {
    batch.delete(doc(db, 'users', uid, 'students', sId));
  }

  // Delete related fee documents
  for (const fId of feeIdsToDelete) {
    batch.delete(doc(db, 'users', uid, 'fees', fId));
  }

  // Delete related attendance documents
  for (const aId of attendanceIdsToDelete) {
    batch.delete(doc(db, 'users', uid, 'attendance', aId));
  }

  await batch.commit();
}

/**
 * Create or update a student and optional initial fee record
 */
export async function saveStudentDoc(
  uid: string,
  student: Student,
  initialFee?: FeePayment
): Promise<void> {
  const batch = writeBatch(db);
  const studentRef = doc(db, 'users', uid, 'students', student.id);
  batch.set(studentRef, sanitizeObject(student), { merge: true });

  if (initialFee) {
    const feeRef = doc(db, 'users', uid, 'fees', initialFee.id);
    batch.set(feeRef, sanitizeObject(initialFee));
  }

  await batch.commit();
}

/**
 * Save an attendance record and update student counters
 */
export async function saveAttendanceAndCounters(
  uid: string,
  record: AttendanceRecord,
  updatedStudents: { id: string; attendancePresent: number; attendanceAbsent: number }[]
): Promise<void> {
  const batch = writeBatch(db);

  // Save attendance record
  const attRef = doc(db, 'users', uid, 'attendance', record.id);
  batch.set(attRef, sanitizeObject(record));

  // Update students attendance counts
  for (const stu of updatedStudents) {
    const stuRef = doc(db, 'users', uid, 'students', stu.id);
    batch.set(
      stuRef,
      {
        attendancePresent: stu.attendancePresent,
        attendanceAbsent: stu.attendanceAbsent,
      },
      { merge: true }
    );
  }

  await batch.commit();
}

/**
 * Update a fee payment record
 */
export async function saveFeeDoc(
  uid: string,
  fee: FeePayment
): Promise<void> {
  const feeRef = doc(db, 'users', uid, 'fees', fee.id);
  await setDoc(feeRef, sanitizeObject(fee));
}

/**
 * Save user feedback
 */
export async function saveFeedbackDoc(
  uid: string,
  feedback: UserFeedback
): Promise<void> {
  const fbRef = doc(db, 'users', uid, 'feedback', feedback.id);
  await setDoc(fbRef, sanitizeObject(feedback));
}

/**
 * Batch restore complete backup into user's Firestore partition
 */
export async function restoreCompleteUserData(
  uid: string,
  data: {
    teacher?: TeacherProfile;
    classes?: TuitionClass[];
    students?: Student[];
    attendance?: AttendanceRecord[];
    fees?: FeePayment[];
  }
): Promise<void> {
  const batch = writeBatch(db);

  if (data.teacher) {
    const teacherRef = doc(db, 'users', uid);
    batch.set(teacherRef, sanitizeObject(data.teacher), { merge: true });
  }

  if (data.classes) {
    for (const c of data.classes) {
      batch.set(doc(db, 'users', uid, 'classes', c.id), sanitizeObject(c));
    }
  }

  if (data.students) {
    for (const s of data.students) {
      batch.set(doc(db, 'users', uid, 'students', s.id), sanitizeObject(s));
    }
  }

  if (data.attendance) {
    for (const a of data.attendance) {
      batch.set(doc(db, 'users', uid, 'attendance', a.id), sanitizeObject(a));
    }
  }

  if (data.fees) {
    for (const f of data.fees) {
      batch.set(doc(db, 'users', uid, 'fees', f.id), sanitizeObject(f));
    }
  }

  await batch.commit();
}
