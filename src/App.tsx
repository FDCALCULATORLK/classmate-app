/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './firebase/config';
import {
  getOrCreateTeacherProfile,
  saveTeacherProfile,
  saveTeacherPlan,
  saveTeacherOnboardingStatus,
  loadUserAppData,
  saveClassDoc,
  deleteClassAndRelatedDocs,
  saveStudentDoc,
  saveAttendanceAndCounters,
  saveFeeDoc,
  saveFeedbackDoc,
  restoreCompleteUserData,
} from './firebase/firestoreService';

import {
  Student,
  TuitionClass,
  FeePayment,
  AttendanceRecord,
  TeacherProfile,
  NavigationTab,
  ToastNotification,
  SubscriptionPlan,
  UserFeedback,
} from './types';

import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ToastContainer } from './components/Toast';
import { AddStudentModal } from './components/AddStudentModal';
import { EditStudentModal } from './components/EditStudentModal';
import { StudentProfileModal } from './components/StudentProfileModal';
import { CreateClassModal } from './components/CreateClassModal';
import { LogoutModal } from './components/LogoutModal';
import { UpgradeModal } from './components/UpgradeModal';
import { FeedbackModal } from './components/FeedbackModal';
import { DeleteAccountModal } from './components/DeleteAccountModal';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { DeleteClassModal } from './components/DeleteClassModal';
import { RestoreBackupModal } from './components/RestoreBackupModal';
import { OnboardingGuide } from './components/OnboardingGuide';
import { Footer } from './components/Footer';

import { LoginView } from './views/LoginView';
import { DashboardView } from './views/DashboardView';
import { StudentsView } from './views/StudentsView';
import { ClassesView } from './views/ClassesView';
import { AttendanceView } from './views/AttendanceView';
import { FeesView } from './views/FeesView';
import { SettingsView } from './views/SettingsView';
import { PlansView } from './views/PlansView';
import { PrivacyView } from './views/PrivacyView';
import { TermsView } from './views/TermsView';
import { ContactView } from './views/ContactView';

import { BookOpen, Loader2 } from 'lucide-react';

const EMPTY_TEACHER: TeacherProfile = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  centerName: '',
};

export default function App() {
  // Firebase Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(false);

  // First-Time Setup / Onboarding Guide State
  const [isOnboardingActive, setIsOnboardingActive] = useState<boolean>(false);
  const [onboardingStep, setOnboardingStep] = useState<1 | 2 | 3 | 4>(1);

  // Navigation State
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [selectedClassIdForDetail, setSelectedClassIdForDetail] = useState<string | null>(null);
  const [attendanceTargetClassId, setAttendanceTargetClassId] = useState<string | undefined>(undefined);

  // Subscription Plan State (Free by default, max 2 classes)
  const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan>('free');

  // Mobile drawer state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Theme State (Safe UI preference kept in localStorage)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem('classmate_theme');
    if (savedTheme) return savedTheme === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
  });

  // Apply dark mode class to <html>
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('classmate_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('classmate_theme', 'light');
    }
  }, [isDarkMode]);

  // Core Multi-User Data States (Stored per-user in Firestore)
  const [teacher, setTeacher] = useState<TeacherProfile>(EMPTY_TEACHER);
  const [classes, setClasses] = useState<TuitionClass[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [fees, setFees] = useState<FeePayment[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [, setFeedbacks] = useState<UserFeedback[]>([]);

  // Modal States
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [isCreateClassOpen, setIsCreateClassOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [selectedStudentForProfile, setSelectedStudentForProfile] = useState<Student | null>(null);
  const [studentToEdit, setStudentToEdit] = useState<Student | null>(null);

  // Delete Class Modal State
  const [classToDelete, setClassToDelete] = useState<TuitionClass | null>(null);

  // Restore Backup Modal State
  interface BackupPayload {
    app?: string;
    backupVersion?: number;
    exportedAt?: string;
    teacher?: TeacherProfile;
    classes?: TuitionClass[];
    students?: Student[];
    attendance?: AttendanceRecord[];
    fees?: FeePayment[];
  }
  const [pendingRestoreData, setPendingRestoreData] = useState<BackupPayload | null>(null);
  const [pendingRestoreFileName, setPendingRestoreFileName] = useState<string>('');

  // Toast System
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: ToastNotification = { id, message, type };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        setIsDataLoading(true);

        try {
          // Fetch or initialize this user's profile under users/{uid}
          const { profile, plan, onboardingCompleted } = await getOrCreateTeacherProfile(user.uid, {
            name: user.displayName || user.email?.split('@')[0] || 'Teacher',
            email: user.email || '',
          });
          setTeacher(profile);
          setCurrentPlan(plan);

          // Load this teacher's isolated subcollections
          const data = await loadUserAppData(user.uid);
          setClasses(data.classes);
          setStudents(data.students);
          setFees(data.fees);
          setAttendanceRecords(data.attendance);

          // Check first-time setup / onboarding status
          if (onboardingCompleted) {
            setIsOnboardingActive(false);
          } else {
            // Determine step dynamically based on teacher's real data
            if (data.classes.length === 0) {
              setOnboardingStep(1);
              setIsOnboardingActive(true);
              setCurrentTab('classes');
            } else if (data.students.length === 0) {
              setOnboardingStep(2);
              setIsOnboardingActive(true);
              setCurrentTab('students');
            } else if (data.attendance.length === 0) {
              setOnboardingStep(3);
              setIsOnboardingActive(true);
              setCurrentTab('attendance');
            } else {
              // Attendance already exists, take to Step 4 on Dashboard
              setOnboardingStep(4);
              setIsOnboardingActive(true);
              setCurrentTab('dashboard');
            }
          }
        } catch (error: any) {
          console.error('Error loading Firestore data for user:', error);
          addToast(
            'Unable to sync data with cloud database: ' + (error?.message || 'Permission denied'),
            'error'
          );
        } finally {
          setIsDataLoading(false);
          setIsAuthLoading(false);
        }
      } else {
        // User is not authenticated: reset all user data to empty state
        setCurrentUser(null);
        setTeacher(EMPTY_TEACHER);
        setClasses([]);
        setStudents([]);
        setFees([]);
        setAttendanceRecords([]);
        setCurrentPlan('free');
        setIsOnboardingActive(false);
        setOnboardingStep(1);
        setIsDataLoading(false);
        setIsAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Logout Handler: signs out from Firebase Auth and clears memory
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setTeacher(EMPTY_TEACHER);
      setClasses([]);
      setStudents([]);
      setFees([]);
      setAttendanceRecords([]);
      setCurrentPlan('free');
      setIsOnboardingActive(false);
      setOnboardingStep(1);
      setIsLogoutOpen(false);
      setCurrentTab('dashboard');
      addToast('Logged out successfully.', 'info');
    } catch (error: any) {
      console.error('Firebase sign-out error:', error);
      addToast('Error signing out. Please try again.', 'error');
    }
  };

  // Subscription Plan Change Handler
  const handleSetPlan = async (plan: SubscriptionPlan) => {
    setCurrentPlan(plan);
    if (currentUser) {
      try {
        await saveTeacherPlan(currentUser.uid, plan);
      } catch (err: any) {
        console.error('Failed to update subscription plan in Firestore:', err);
      }
    }
    if (plan === 'pro') {
      addToast('Pro Plan activated for prototype testing.');
    } else {
      addToast('Switched to Free Plan (up to 2 classes).', 'info');
    }
  };

  // Skip Onboarding Handler
  const handleSkipOnboarding = async () => {
    setIsOnboardingActive(false);
    if (currentUser) {
      try {
        await saveTeacherOnboardingStatus(currentUser.uid, true);
      } catch (err: any) {
        console.error('Failed to save onboarding skip in Firestore:', err);
      }
    }
    addToast('Setup skipped. You can explore ClassMate anytime.', 'info');
  };

  // Finish Onboarding Handler
  const handleFinishOnboarding = async () => {
    setIsOnboardingActive(false);
    if (currentUser) {
      try {
        await saveTeacherOnboardingStatus(currentUser.uid, true);
      } catch (err: any) {
        console.error('Failed to save onboarding completion in Firestore:', err);
      }
    }
    addToast("🎉 You're all set! ClassMate setup complete.", 'success');
  };

  // Onboarding Action Button Handler
  const handleOnboardingAction = () => {
    if (onboardingStep === 1) {
      setCurrentTab('classes');
      setIsCreateClassOpen(true);
    } else if (onboardingStep === 2) {
      setCurrentTab('students');
      setIsAddStudentOpen(true);
    } else if (onboardingStep === 3) {
      setCurrentTab('attendance');
    } else if (onboardingStep === 4) {
      handleFinishOnboarding();
    }
  };

  // Add Student Handler
  const handleAddStudent = async (
    newStudentData: Omit<Student, 'id' | 'avatarColor' | 'attendancePresent' | 'attendanceAbsent' | 'joinedDate'>
  ) => {
    if (!currentUser) {
      addToast('Please login to add a student.', 'error');
      return;
    }

    const newId = `stu-${Date.now()}`;
    const colors = ['bg-blue-600', 'bg-emerald-600', 'bg-purple-600', 'bg-amber-600', 'bg-rose-600', 'bg-teal-600'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newStudent: Student = {
      ...newStudentData,
      id: newId,
      avatarColor: randomColor,
      attendancePresent: 1,
      attendanceAbsent: 0,
      joinedDate: new Date().toISOString().split('T')[0],
    };

    // Auto-generate initial fee record for current month
    const newFeeRecord: FeePayment = {
      id: `fee-${Date.now()}`,
      studentId: newId,
      classId: newStudentData.classId,
      month: 'October 2026',
      amount: newStudentData.monthlyFee,
      status: 'unpaid',
    };

    // Optimistic UI updates
    setStudents((prev) => [newStudent, ...prev]);
    setFees((prev) => [newFeeRecord, ...prev]);

    try {
      await saveStudentDoc(currentUser.uid, newStudent, newFeeRecord);
      addToast('Student added successfully.');

      // STEP 2: Onboarding auto-advance to Step 3
      if (isOnboardingActive && onboardingStep === 2) {
        setOnboardingStep(3);
        setCurrentTab('attendance');
      }
    } catch (error: any) {
      console.error('Failed to save student to Firestore:', error);
      // Revert optimistic updates on failure
      setStudents((prev) => prev.filter((s) => s.id !== newId));
      setFees((prev) => prev.filter((f) => f.id !== newFeeRecord.id));
      addToast('Failed to save student to database. Please check connection.', 'error');
    }
  };

  // Update Student Handler
  const handleUpdateStudent = async (updatedStudent: Student) => {
    if (!currentUser) return;
    const prevStudents = [...students];

    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
    if (selectedStudentForProfile?.id === updatedStudent.id) {
      setSelectedStudentForProfile(updatedStudent);
    }

    try {
      await saveStudentDoc(currentUser.uid, updatedStudent);
      addToast('Student updated successfully.');
    } catch (error: any) {
      console.error('Failed to update student in Firestore:', error);
      setStudents(prevStudents);
      addToast('Failed to update student in database.', 'error');
    }
  };

  // Create Class Handler with Free Plan Limit Check
  const handleCreateClass = async (newClassData: Omit<TuitionClass, 'id'>) => {
    if (!currentUser) {
      addToast('Please login to create a class.', 'error');
      return;
    }

    if (currentPlan === 'free' && classes.length >= 2) {
      setIsUpgradeModalOpen(true);
      return;
    }

    const newClass: TuitionClass = {
      ...newClassData,
      id: `cls-${Date.now()}`,
    };

    setClasses((prev) => [...prev, newClass]);

    try {
      await saveClassDoc(currentUser.uid, newClass);
      addToast('Class created successfully.');

      // STEP 1: Onboarding auto-advance to Step 2
      if (isOnboardingActive && onboardingStep === 1) {
        setOnboardingStep(2);
        setCurrentTab('students');
      }
    } catch (error: any) {
      console.error('Failed to save class to Firestore:', error);
      setClasses((prev) => prev.filter((c) => c.id !== newClass.id));
      addToast('Failed to save class to database.', 'error');
    }
  };

  // Delete Class Confirmed Handler
  const handleConfirmDeleteClass = async (classId: string) => {
    if (!currentUser) return;

    const prevClasses = [...classes];
    const prevStudents = [...students];
    const prevAttendance = [...attendanceRecords];
    const prevFees = [...fees];

    // IDs of related records to delete from Firestore
    const studentIdsToDelete = students.filter((s) => s.classId === classId).map((s) => s.id);
    const feeIdsToDelete = fees.filter((f) => f.classId === classId).map((f) => f.id);
    const attendanceIdsToDelete = attendanceRecords.filter((a) => a.classId === classId).map((a) => a.id);

    // Optimistically update UI
    setClasses((prev) => prev.filter((c) => c.id !== classId));
    setStudents((prev) => prev.filter((s) => s.classId !== classId));
    setAttendanceRecords((prev) => prev.filter((a) => a.classId !== classId));
    setFees((prev) => prev.filter((f) => f.classId !== classId));

    if (selectedClassIdForDetail === classId) {
      setSelectedClassIdForDetail(null);
    }
    setClassToDelete(null);

    try {
      await deleteClassAndRelatedDocs(
        currentUser.uid,
        classId,
        studentIdsToDelete,
        feeIdsToDelete,
        attendanceIdsToDelete
      );
      addToast('Class deleted successfully.');
    } catch (error: any) {
      console.error('Failed to delete class and children in Firestore:', error);
      // Revert state on failure
      setClasses(prevClasses);
      setStudents(prevStudents);
      setAttendanceRecords(prevAttendance);
      setFees(prevFees);
      addToast('Failed to delete class from database.', 'error');
    }
  };

  // Attendance Save Handler
  const handleSaveAttendance = async (record: AttendanceRecord) => {
    if (!currentUser) return;

    const prevAttendance = [...attendanceRecords];
    const prevStudents = [...students];

    // Update attendance state
    setAttendanceRecords((prev) => {
      const filtered = prev.filter((r) => !(r.classId === record.classId && r.date === record.date));
      return [...filtered, record];
    });

    const studentCountersToUpdate: { id: string; attendancePresent: number; attendanceAbsent: number }[] = [];

    // Update student counters
    const nextStudents = students.map((student) => {
      if (record.records[student.id]) {
        const status = record.records[student.id];
        const updated = {
          ...student,
          attendancePresent: status === 'present' ? student.attendancePresent + 1 : student.attendancePresent,
          attendanceAbsent: status === 'absent' ? student.attendanceAbsent + 1 : student.attendanceAbsent,
        };
        studentCountersToUpdate.push({
          id: updated.id,
          attendancePresent: updated.attendancePresent,
          attendanceAbsent: updated.attendanceAbsent,
        });
        return updated;
      }
      return student;
    });

    setStudents(nextStudents);

    try {
      await saveAttendanceAndCounters(currentUser.uid, record, studentCountersToUpdate);
      addToast('Attendance saved successfully.');

      // STEP 3: Onboarding auto-advance to Step 4
      if (isOnboardingActive && onboardingStep === 3) {
        setOnboardingStep(4);
        setCurrentTab('dashboard');
      }
    } catch (error: any) {
      console.error('Failed to save attendance in Firestore:', error);
      setAttendanceRecords(prevAttendance);
      setStudents(prevStudents);
      addToast('Failed to save attendance to database.', 'error');
    }
  };

  // Fee Collection Handlers
  const handleMarkFeeAsPaid = async (feeId: string) => {
    if (!currentUser) return;
    const targetFee = fees.find((f) => f.id === feeId);
    if (!targetFee) return;

    const receiptNumber = `REC-${Math.floor(1000 + Math.random() * 9000)}`;
    const updatedFee: FeePayment = {
      ...targetFee,
      status: 'paid',
      paidDate: new Date().toISOString().split('T')[0],
      receiptNumber,
    };

    setFees((prev) => prev.map((f) => (f.id === feeId ? updatedFee : f)));

    try {
      await saveFeeDoc(currentUser.uid, updatedFee);
      addToast('Payment marked as received.');
    } catch (error: any) {
      console.error('Failed to update fee in Firestore:', error);
      setFees((prev) => prev.map((f) => (f.id === feeId ? targetFee : f)));
      addToast('Failed to update payment status in database.', 'error');
    }
  };

  const handleMarkFeeAsUnpaid = async (feeId: string) => {
    if (!currentUser) return;
    const targetFee = fees.find((f) => f.id === feeId);
    if (!targetFee) return;

    const updatedFee: FeePayment = {
      ...targetFee,
      status: 'unpaid',
      paidDate: undefined,
      receiptNumber: undefined,
    };

    setFees((prev) => prev.map((f) => (f.id === feeId ? updatedFee : f)));

    try {
      await saveFeeDoc(currentUser.uid, updatedFee);
      addToast('Payment marked as unpaid.', 'info');
    } catch (error: any) {
      console.error('Failed to update fee in Firestore:', error);
      setFees((prev) => prev.map((f) => (f.id === feeId ? targetFee : f)));
      addToast('Failed to update payment status in database.', 'error');
    }
  };

  // Teacher Profile Update Handler
  const handleUpdateTeacher = async (updatedProfile: TeacherProfile) => {
    if (!currentUser) return;
    const prevTeacher = { ...teacher };
    setTeacher(updatedProfile);

    try {
      await saveTeacherProfile(currentUser.uid, updatedProfile);
      addToast('Settings saved successfully.');
    } catch (error: any) {
      console.error('Failed to update teacher profile in Firestore:', error);
      setTeacher(prevTeacher);
      addToast('Failed to save settings to database.', 'error');
    }
  };

  // Feedback Submission Handler
  const handleSendFeedback = async (feedbackData: Omit<UserFeedback, 'id' | 'createdAt'>) => {
    const newFeedback: UserFeedback = {
      ...feedbackData,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    setFeedbacks((prev) => [newFeedback, ...prev]);

    if (currentUser) {
      try {
        await saveFeedbackDoc(currentUser.uid, newFeedback);
      } catch (err: any) {
        console.warn('Could not save feedback to Firestore:', err);
      }
    }

    addToast('Thank you for your feedback!');
  };

  // Delete Account Handler
  const handleDeleteAccount = async () => {
    try {
      if (currentUser) {
        await signOut(auth);
      }
      setCurrentUser(null);
      setTeacher(EMPTY_TEACHER);
      setClasses([]);
      setStudents([]);
      setFees([]);
      setAttendanceRecords([]);
      setCurrentPlan('free');
      setIsOnboardingActive(false);
      setOnboardingStep(1);
      setIsDeleteAccountOpen(false);
      setCurrentTab('dashboard');
      addToast('Account signed out and session reset.', 'info');
    } catch (error: any) {
      console.error('Error during account reset:', error);
      addToast('Error signing out.', 'error');
    }
  };

  // Data Backup / Export Handler
  const handleDownloadBackup = () => {
    const backupData = {
      app: 'ClassMate',
      backupVersion: 1,
      exportedAt: new Date().toISOString(),
      teacher: {
        name: teacher.name,
        email: teacher.email,
        phone: teacher.phone,
        subject: teacher.subject,
        centerName: teacher.centerName,
      },
      classes,
      students,
      attendance: attendanceRecords,
      fees,
    };

    const jsonString = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const todayDate = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `classmate-backup-${todayDate}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addToast('Backup downloaded successfully.');
  };

  // Data Restore File Selection Handler
  const handleRestoreBackupFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);

        if (
          parsed &&
          parsed.app === 'ClassMate' &&
          Array.isArray(parsed.classes) &&
          Array.isArray(parsed.students)
        ) {
          setPendingRestoreData(parsed);
          setPendingRestoreFileName(file.name);
        } else {
          addToast('Invalid backup file. Please select a valid ClassMate JSON backup.', 'error');
        }
      } catch {
        addToast('Failed to parse file. Please select a valid JSON backup.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // Data Restore Confirmed Handler
  const handleConfirmRestore = async () => {
    if (!pendingRestoreData || !currentUser) return;

    const newTeacher = pendingRestoreData.teacher || teacher;
    const newClasses = Array.isArray(pendingRestoreData.classes) ? pendingRestoreData.classes : classes;
    const newStudents = Array.isArray(pendingRestoreData.students) ? pendingRestoreData.students : students;
    const newAttendance = Array.isArray(pendingRestoreData.attendance) ? pendingRestoreData.attendance : attendanceRecords;
    const newFees = Array.isArray(pendingRestoreData.fees) ? pendingRestoreData.fees : fees;

    setTeacher(newTeacher);
    setClasses(newClasses);
    setStudents(newStudents);
    setAttendanceRecords(newAttendance);
    setFees(newFees);

    try {
      await restoreCompleteUserData(currentUser.uid, {
        teacher: pendingRestoreData.teacher,
        classes: pendingRestoreData.classes,
        students: pendingRestoreData.students,
        attendance: pendingRestoreData.attendance,
        fees: pendingRestoreData.fees,
      });
      setPendingRestoreData(null);
      setPendingRestoreFileName('');
      addToast('Backup restored and synced to database.');
    } catch (error: any) {
      console.error('Failed to sync restored backup to Firestore:', error);
      addToast('Failed to sync restored backup to database.', 'error');
    }
  };

  // Navigation shortcuts
  const handleNavigateToClass = (classId: string) => {
    setSelectedClassIdForDetail(classId);
    setCurrentTab('classes');
  };

  const handleNavigateToAttendance = (classId: string) => {
    setAttendanceTargetClassId(classId);
    setCurrentTab('attendance');
  };

  // Counts for currently targeted class to delete
  const enrolledStudentsInClassToDelete = classToDelete
    ? students.filter((s) => s.classId === classToDelete.id).length
    : 0;

  const recordsInClassToDelete = classToDelete
    ? fees.filter((f) => f.classId === classToDelete.id).length +
      attendanceRecords.filter((a) => a.classId === classToDelete.id).length
    : 0;

  // STEP 18: Loading states while checking auth or loading user data
  if (isAuthLoading || (currentUser && isDataLoading)) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 ${isDarkMode ? 'dark' : ''}`}>
        <div className="flex flex-col items-center max-w-sm text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shadow-md mb-4 animate-pulse">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2 mb-2">
            <Loader2 className="w-5 h-5 animate-spin text-slate-800 dark:text-slate-200" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Loading your ClassMate data...
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Connecting to your private classroom records.
          </p>
        </div>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  // If not authenticated with Firebase, show LoginView
  if (!currentUser) {
    return (
      <div className={isDarkMode ? 'dark' : ''}>
        <LoginView
          onLoginSuccess={() => {
            // onAuthStateChanged will handle user state automatically
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex ${isDarkMode ? 'dark' : ''}`}>
      {/* Toast Notification Layer */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Reusable Modals */}
      <AddStudentModal
        isOpen={isAddStudentOpen}
        onClose={() => setIsAddStudentOpen(false)}
        classes={classes}
        onAddStudent={handleAddStudent}
      />

      <EditStudentModal
        isOpen={studentToEdit !== null}
        onClose={() => setStudentToEdit(null)}
        student={studentToEdit}
        classes={classes}
        onUpdateStudent={handleUpdateStudent}
      />

      <StudentProfileModal
        isOpen={selectedStudentForProfile !== null}
        onClose={() => setSelectedStudentForProfile(null)}
        student={selectedStudentForProfile}
        classes={classes}
        fees={fees}
        onOpenEdit={(s) => setStudentToEdit(s)}
      />

      <CreateClassModal
        isOpen={isCreateClassOpen}
        onClose={() => setIsCreateClassOpen(false)}
        onCreateClass={handleCreateClass}
      />

      <LogoutModal
        isOpen={isLogoutOpen}
        onClose={() => setIsLogoutOpen(false)}
        onConfirmLogout={handleLogout}
      />

      {/* Free Plan Limit Upgrade Modal */}
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        onViewPlans={() => {
          setIsUpgradeModalOpen(false);
          setCurrentTab('plans');
        }}
        classesCount={classes.length}
      />

      {/* Delete Class 2-Step Confirmation Modal */}
      <DeleteClassModal
        isOpen={classToDelete !== null}
        onClose={() => setClassToDelete(null)}
        targetClass={classToDelete}
        enrolledStudentsCount={enrolledStudentsInClassToDelete}
        recordsCount={recordsInClassToDelete}
        onConfirmDelete={handleConfirmDeleteClass}
      />

      {/* Restore Backup Warning Modal */}
      <RestoreBackupModal
        isOpen={pendingRestoreData !== null}
        onClose={() => {
          setPendingRestoreData(null);
          setPendingRestoreFileName('');
        }}
        fileName={pendingRestoreFileName}
        onConfirmRestore={handleConfirmRestore}
      />

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        onSubmitFeedback={handleSendFeedback}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onSubmitSuccess={() => addToast('Password updated successfully.')}
      />

      {/* Delete Account Modal */}
      <DeleteAccountModal
        isOpen={isDeleteAccountOpen}
        onClose={() => setIsDeleteAccountOpen(false)}
        onConfirmDelete={handleDeleteAccount}
      />

      {/* Left Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onNavigate={(tab) => {
          setCurrentTab(tab);
          if (tab !== 'classes') {
            setSelectedClassIdForDetail(null);
          }
        }}
        onOpenLogout={() => setIsLogoutOpen(true)}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        teacher={teacher}
        currentPlan={currentPlan}
        classesCount={classes.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Header */}
        <Header
          currentTab={currentTab}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode(!isDarkMode)}
          teacher={teacher}
        />

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto flex flex-col justify-between">
          <div>
            {/* First-Time Teacher Setup / Onboarding Guide */}
            {isOnboardingActive && (
              <OnboardingGuide
                currentStep={onboardingStep}
                onSkip={handleSkipOnboarding}
                onFinish={handleFinishOnboarding}
                onAction={handleOnboardingAction}
                currentTab={currentTab}
                onNavigate={(tab) => {
                  setCurrentTab(tab);
                  if (tab !== 'classes') setSelectedClassIdForDetail(null);
                }}
              />
            )}

            {currentTab === 'dashboard' && (
              <DashboardView
                teacher={teacher}
                students={students}
                classes={classes}
                fees={fees}
                onNavigateToClass={handleNavigateToClass}
                onOpenAddStudent={() => setIsAddStudentOpen(true)}
                onNavigateTab={(tab) => {
                  setCurrentTab(tab);
                  if (tab !== 'classes') setSelectedClassIdForDetail(null);
                }}
              />
            )}

            {currentTab === 'students' && (
              <StudentsView
                students={students}
                classes={classes}
                fees={fees}
                onSelectStudent={(student) => setSelectedStudentForProfile(student)}
                onOpenAddStudent={() => setIsAddStudentOpen(true)}
              />
            )}

            {currentTab === 'classes' && (
              <ClassesView
                classes={classes}
                students={students}
                fees={fees}
                selectedClassId={selectedClassIdForDetail}
                onSelectClassId={(id) => setSelectedClassIdForDetail(id)}
                onOpenCreateClass={() => {
                  if (currentPlan === 'free' && classes.length >= 2) {
                    setIsUpgradeModalOpen(true);
                  } else {
                    setIsCreateClassOpen(true);
                  }
                }}
                onSelectStudent={(student) => setSelectedStudentForProfile(student)}
                onNavigateToAttendance={handleNavigateToAttendance}
                currentPlan={currentPlan}
                onOpenUpgradeModal={() => setIsUpgradeModalOpen(true)}
                onOpenPlans={() => setCurrentTab('plans')}
                onRequestDeleteClass={(cls) => setClassToDelete(cls)}
              />
            )}

            {currentTab === 'attendance' && (
              <AttendanceView
                classes={classes}
                students={students}
                attendanceRecords={attendanceRecords}
                onSaveAttendance={handleSaveAttendance}
                initialClassId={attendanceTargetClassId}
              />
            )}

            {currentTab === 'fees' && (
              <FeesView
                fees={fees}
                students={students}
                classes={classes}
                onMarkFeeAsPaid={handleMarkFeeAsPaid}
                onMarkFeeAsUnpaid={handleMarkFeeAsUnpaid}
              />
            )}

            {currentTab === 'settings' && (
              <SettingsView
                teacher={teacher}
                onUpdateTeacher={handleUpdateTeacher}
                isDarkMode={isDarkMode}
                onToggleTheme={(dark) => setIsDarkMode(dark)}
                currentPlan={currentPlan}
                classesCount={classes.length}
                onNavigateTab={(tab) => setCurrentTab(tab)}
                onOpenChangePassword={() => setIsChangePasswordOpen(true)}
                onOpenDeleteAccount={() => setIsDeleteAccountOpen(true)}
                onOpenLogout={() => setIsLogoutOpen(true)}
                onOpenFeedback={() => setIsFeedbackModalOpen(true)}
                onSetPlan={handleSetPlan}
                onDownloadBackup={handleDownloadBackup}
                onRestoreBackupFile={handleRestoreBackupFile}
              />
            )}

            {currentTab === 'plans' && (
              <PlansView
                currentPlan={currentPlan}
                classesCount={classes.length}
                onSetPlan={handleSetPlan}
                onBackToDashboard={() => setCurrentTab('dashboard')}
                onShowNotice={(msg) => addToast(msg, 'info')}
              />
            )}

            {currentTab === 'privacy' && (
              <PrivacyView onBack={() => setCurrentTab('dashboard')} />
            )}

            {currentTab === 'terms' && (
              <TermsView onBack={() => setCurrentTab('dashboard')} />
            )}

            {currentTab === 'contact' && (
              <ContactView
                onBack={() => setCurrentTab('dashboard')}
                onOpenFeedback={() => setIsFeedbackModalOpen(true)}
              />
            )}
          </div>

          {/* Consistent Application Footer */}
          <Footer
            onNavigate={(tab) => setCurrentTab(tab)}
            onOpenFeedback={() => setIsFeedbackModalOpen(true)}
          />
        </main>
      </div>
    </div>
  );
}
