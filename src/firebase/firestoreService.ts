import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './config';
import {
  TeacherProfile,
  TuitionClass,
  Student,
  FeePayment,
  AttendanceRecord,
  SubscriptionPlan,
  SubscriptionStatus,
  SubscriptionDetails,
  AdminTeacherRecord,
  UserFeedback,
} from '../types';

export interface UserDocumentData extends TeacherProfile {
  plan?: SubscriptionPlan;
  subscriptionStatus?: SubscriptionStatus;
  subscriptionExpiresAt?: string | null;
  subscriptionActivatedAt?: string | null;
  subscriptionDays?: number;
  lastPaymentAmount?: number;
  lastPaymentVerifiedAt?: string;
  lastRenewedBy?: string;
  role?: 'teacher' | 'admin';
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
 * Computes the real, time-authoritative subscription details from document data.
 * If a Pro subscription's expiry timestamp has passed, access automatically falls back to 'free'.
 */
export function computeSubscriptionDetails(data: Partial<UserDocumentData>): SubscriptionDetails {
  const rawPlan: SubscriptionPlan = data.plan === 'pro' ? 'pro' : 'free';
  const expiresAt = data.subscriptionExpiresAt || null;

  if (rawPlan !== 'pro' || !expiresAt) {
    return {
      plan: 'free',
      rawPlan,
      status: 'inactive',
      expiresAt: null,
      activatedAt: data.subscriptionActivatedAt || null,
      daysRemaining: 0,
      isExpired: false,
      lastPaymentAmount: data.lastPaymentAmount,
      lastPaymentVerifiedAt: data.lastPaymentVerifiedAt,
      lastRenewedBy: data.lastRenewedBy,
    };
  }

  const expiryTimestamp = new Date(expiresAt).getTime();
  const now = Date.now();

  // If expiry date is invalid or has already passed
  if (isNaN(expiryTimestamp) || expiryTimestamp <= now) {
    return {
      plan: 'free', // Expired: Pro features immediately revoked
      rawPlan: 'pro',
      status: 'expired',
      expiresAt,
      activatedAt: data.subscriptionActivatedAt || null,
      daysRemaining: 0,
      isExpired: true,
      lastPaymentAmount: data.lastPaymentAmount,
      lastPaymentVerifiedAt: data.lastPaymentVerifiedAt,
      lastRenewedBy: data.lastRenewedBy,
    };
  }

  // Active Pro subscription
  const daysRemaining = Math.max(1, Math.ceil((expiryTimestamp - now) / (1000 * 60 * 60 * 24)));
  return {
    plan: 'pro',
    rawPlan: 'pro',
    status: 'active',
    expiresAt,
    activatedAt: data.subscriptionActivatedAt || null,
    daysRemaining,
    isExpired: false,
    lastPaymentAmount: data.lastPaymentAmount,
    lastPaymentVerifiedAt: data.lastPaymentVerifiedAt,
    lastRenewedBy: data.lastRenewedBy,
  };
}

/**
 * Fetch or initialize teacher profile document at users/{uid}
 */
export async function getOrCreateTeacherProfile(
  uid: string,
  fallbackProfile?: Partial<TeacherProfile>
): Promise<{
  profile: TeacherProfile;
  plan: SubscriptionPlan;
  subscriptionDetails: SubscriptionDetails;
  onboardingCompleted: boolean;
}> {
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
    const subscriptionDetails = computeSubscriptionDetails(data);
    return {
      profile,
      plan: subscriptionDetails.plan,
      subscriptionDetails,
      onboardingCompleted: data.onboardingCompleted ?? false,
    };
  }

  // Create initial profile document for new teacher on Free plan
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
    subscriptionStatus: 'inactive',
    subscriptionExpiresAt: null,
    role: 'teacher',
    createdAt: new Date().toISOString(),
    onboardingCompleted: false,
  };

  await setDoc(userDocRef, sanitizeObject(initialData));

  const subscriptionDetails: SubscriptionDetails = {
    plan: 'free',
    rawPlan: 'free',
    status: 'inactive',
    expiresAt: null,
    daysRemaining: 0,
    isExpired: false,
  };

  return {
    profile: initialProfile,
    plan: 'free',
    subscriptionDetails,
    onboardingCompleted: false,
  };
}

/**
 * Subscribes to real-time changes of the user profile document (e.g. when Admin activates Pro)
 */
export function subscribeToUserProfile(
  uid: string,
  onUpdate: (data: { profile: TeacherProfile; subscriptionDetails: SubscriptionDetails }) => void
): Unsubscribe {
  const userDocRef = doc(db, 'users', uid);
  return onSnapshot(userDocRef, (snap) => {
    if (snap.exists()) {
      const data = snap.data() as UserDocumentData;
      const profile: TeacherProfile = {
        name: data.name || 'Teacher',
        email: data.email || '',
        phone: data.phone || '',
        subject: data.subject || '',
        centerName: data.centerName || '',
        onboardingCompleted: data.onboardingCompleted ?? false,
      };
      const subscriptionDetails = computeSubscriptionDetails(data);
      onUpdate({ profile, subscriptionDetails });
    }
  });
}

/**
 * Save updated teacher profile (only profile details, no subscription tampering)
 */
export async function saveTeacherProfile(
  uid: string,
  profile: TeacherProfile
): Promise<void> {
  const userDocRef = doc(db, 'users', uid);
  // Ensure subscription/role fields are NOT overwritten here
  const safeProfileUpdate = {
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    subject: profile.subject,
    centerName: profile.centerName,
  };
  await setDoc(userDocRef, sanitizeObject(safeProfileUpdate), { merge: true });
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

// ============================================================================
// ADMINISTRATOR EXCLUSIVE FIRESTORE SERVICES
// ============================================================================

/**
 * Administrator query: Retrieves all registered teachers from /users.
 * Enforced by Firestore Security Rules (only fuysan7@gmail.com has read access to /users collection).
 */
export async function adminGetAllTeachers(): Promise<AdminTeacherRecord[]> {
  const usersCollectionRef = collection(db, 'users');
  const snap = await getDocs(usersCollectionRef);

  const teacherRecords: AdminTeacherRecord[] = [];

  for (const docSnap of snap.docs) {
    const data = docSnap.data() as UserDocumentData;
    const sub = computeSubscriptionDetails(data);

    teacherRecords.push({
      uid: docSnap.id,
      name: data.name || 'Unnamed Teacher',
      email: data.email || 'No Email',
      phone: data.phone || '',
      subject: data.subject || '',
      centerName: data.centerName || '',
      onboardingCompleted: data.onboardingCompleted ?? false,
      plan: data.plan === 'pro' ? 'pro' : 'free',
      effectivePlan: sub.plan,
      subscriptionStatus: sub.status,
      subscriptionExpiresAt: sub.expiresAt,
      subscriptionActivatedAt: sub.activatedAt,
      subscriptionDays: data.subscriptionDays || 30,
      lastPaymentAmount: data.lastPaymentAmount,
      lastPaymentVerifiedAt: data.lastPaymentVerifiedAt,
      lastRenewedBy: data.lastRenewedBy,
      createdAt: data.createdAt,
      isExpired: sub.isExpired,
      daysRemaining: sub.daysRemaining,
    });
  }

  // Sort by latest created or alphabetical
  teacherRecords.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return teacherRecords;
}

/**
 * Administrator action: Activate or renew Pro subscription for 30 days.
 * - If current subscription is active and not expired: extends existing expiry date by 30 days.
 * - If subscription is expired or free: sets expiry date to 30 days from now.
 * Enforced by Firestore Security Rules.
 */
export async function adminActivateOrRenewPro(
  teacherUid: string,
  options: {
    durationDays?: number;
    paymentAmountLkr?: number;
    adminEmail: string;
  }
): Promise<{ newExpiresAt: string; daysAdded: number }> {
  const durationDays = options.durationDays || 30;
  const paymentAmount = options.paymentAmountLkr || 1500;
  const userDocRef = doc(db, 'users', teacherUid);
  const snap = await getDoc(userDocRef);

  if (!snap.exists()) {
    throw new Error(`Teacher document not found for UID: ${teacherUid}`);
  }

  const data = snap.data() as UserDocumentData;
  const now = Date.now();
  let baseTimestamp = now;

  // If user already has an active Pro subscription in the future, extend it
  if (data.plan === 'pro' && data.subscriptionExpiresAt) {
    const currentExpiryTime = new Date(data.subscriptionExpiresAt).getTime();
    if (!isNaN(currentExpiryTime) && currentExpiryTime > now) {
      baseTimestamp = currentExpiryTime;
    }
  }

  const addedMillis = durationDays * 24 * 60 * 60 * 1000;
  const newExpiryDate = new Date(baseTimestamp + addedMillis);
  const newExpiryISO = newExpiryDate.toISOString();

  const updatePayload: Partial<UserDocumentData> = {
    plan: 'pro',
    subscriptionStatus: 'active',
    subscriptionExpiresAt: newExpiryISO,
    subscriptionActivatedAt: new Date().toISOString(),
    subscriptionDays: durationDays,
    lastPaymentAmount: paymentAmount,
    lastPaymentVerifiedAt: new Date().toISOString(),
    lastRenewedBy: options.adminEmail,
  };

  await setDoc(userDocRef, sanitizeObject(updatePayload), { merge: true });

  return { newExpiresAt: newExpiryISO, daysAdded: durationDays };
}

/**
 * Administrator action: Revert teacher to Free Plan (e.g. refund or administrative correction).
 */
export async function adminRevertToFree(
  teacherUid: string,
  adminEmail: string
): Promise<void> {
  const userDocRef = doc(db, 'users', teacherUid);
  const updatePayload: Partial<UserDocumentData> = {
    plan: 'free',
    subscriptionStatus: 'inactive',
    subscriptionExpiresAt: null,
    lastRenewedBy: adminEmail,
  };
  await setDoc(userDocRef, sanitizeObject(updatePayload), { merge: true });
}
