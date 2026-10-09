/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './firebase/config';
import {
  getOrCreateTeacherProfile,
  subscribeToUserProfile,
  saveTeacherProfile,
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
  SubscriptionDetails,
  UserFeedback,
} from './types';

import { ADMIN_CONFIG } from './config/subscriptionConfig';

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
import { AdminView } from './views/AdminView';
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

const INITIAL_SUBSCRIPTION: SubscriptionDetails = {
  plan: 'free',
  rawPlan: 'free',
  status: 'inactive',
  expiresAt: null,
  daysRemaining: 0,
  isExpired: false,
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

  // Subscription Plan State (Calculated server-authoritatively)
  const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan>('free');
  const [subscriptionDetails, setSubscriptionDetails] = useState<SubscriptionDetails>(INITIAL_SUBSCRIPTION);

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

  // Safe navigation handler with security guard for Admin route
  const handleNavigate = (tab: NavigationTab) => {
    if (tab === 'admin' && currentUser?.email !== ADMIN_CONFIG.ADMIN_EMAIL) {
      addToast('Access Denied: Only the system administrator can access the Admin Portal.', 'error');
      return;
    }
    setCurrentTab(tab);
    if (tab !== 'classes') {
      setSelectedClassIdForDetail(null);
    }
  };

  // Listen to Firebase Auth state changes
  useEffect(() => {
    let unsubscribeProfileListener: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubscribeProfileListener) {
        unsubscribeProfileListener();
        unsubscribeProfileListener = null;
      }

      if (user) {
        setCurrentUser(user);
        setIsDataLoading(true);

        try {
          // Fetch or initialize this user's profile under users/{uid}
          const { profile, subscriptionDetails: subDetails, onboardingCompleted } =
            await getOrCreateTeacherProfile(user.uid, {
              name: user.displayName || user.email?.split('@')[0] || 'Teacher',
              email: user.email || '',
            });

          setTeacher(profile);
          setCurrentPlan(subDetails.plan);
          setSubscriptionDetails(subDetails);

          // Subscribe to real-time changes to the user document (e.g. when Admin activates Pro in Firestore)
          unsubscribeProfileListener = subscribeToUserProfile(user.uid, ({ profile: updatedProf, subscriptionDetails: updatedSub }) => {
            setTeacher(updatedProf);
            setCurrentPlan(updatedSub.plan);
            setSubscriptionDetails(updatedSub);
          });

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
        setSubscriptionDetails(INITIAL_SUBSCRIPTION);
        setIsOnboardingActive(false);
        setOnboardingStep(1);
        setIsDataLoading(false);
        setIsAuthLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfileListener) {
        unsubscribeProfileListener();
      }
    };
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
      setSubscriptionDetails(INITIAL_SUBSCRIPTION);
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
      addToast(`Student "${newStudent.name}" enrolled successfully.`);

      if (isOnboardingActive && onboardingStep === 2) {
        setOnboardingStep(3);
        setCurrentTab('attendance');
        addToast('Great job! Step 2 complete: Student enrolled.', 'info');
      }
    } catch (err: any) {
      console.error('Failed to save student in Firestore:', err);
      addToast('Failed to save student to database: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Update Student Handler
  const handleUpdateStudent = async (updated: Student) => {
    if (!currentUser) return;
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    try {
      await saveStudentDoc(currentUser.uid, updated);
      addToast(`Student "${updated.name}" updated successfully.`);
    } catch (err: any) {
      console.error('Failed to update student in Firestore:', err);
      addToast('Failed to update student: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Create Class Handler
  const handleCreateClass = async (
    newClassData: Omit<TuitionClass, 'id'>
  ) => {
    if (!currentUser) {
      addToast('Please login to create a class.', 'error');
      return;
    }

    // Strict Free Plan Limit Check
    if (currentPlan === 'free' && classes.length >= ADMIN_CONFIG.FREE_CLASS_LIMIT) {
      setIsUpgradeModalOpen(true);
      return;
    }

    const newId = `cls-${Date.now()}`;
    const newClass: TuitionClass = {
      ...newClassData,
      id: newId,
    };

    setClasses((prev) => [newClass, ...prev]);

    try {
      await saveClassDoc(currentUser.uid, newClass);
      addToast(`Class "${newClass.name}" created.`);

      if (isOnboardingActive && onboardingStep === 1) {
        setOnboardingStep(2);
        setCurrentTab('students');
        addToast('Class created! Moving to Step 2: Add your first student.', 'info');
      }
    } catch (err: any) {
      console.error('Failed to save class in Firestore:', err);
      addToast('Failed to save class to database: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Delete Class Handler
  const handleConfirmDeleteClass = async (classId: string) => {
    if (!currentUser) return;

    const studentsToDelete = students.filter((s) => s.classId === classId).map((s) => s.id);
    const feesToDelete = fees.filter((f) => f.classId === classId).map((f) => f.id);
    const attendanceToDelete = attendanceRecords.filter((a) => a.classId === classId).map((a) => a.id);

    setClasses((prev) => prev.filter((c) => c.id !== classId));
    setStudents((prev) => prev.filter((s) => s.classId !== classId));
    setFees((prev) => prev.filter((f) => f.classId !== classId));
    setAttendanceRecords((prev) => prev.filter((a) => a.classId !== classId));
    if (selectedClassIdForDetail === classId) {
      setSelectedClassIdForDetail(null);
    }
    setClassToDelete(null);

    try {
      await deleteClassAndRelatedDocs(
        currentUser.uid,
        classId,
        studentsToDelete,
        feesToDelete,
        attendanceToDelete
      );
      addToast('Class and associated records deleted permanently.', 'info');
    } catch (err: any) {
      console.error('Failed to delete class from Firestore:', err);
      addToast('Failed to delete class: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Mark Fee Paid Handler
  const handleMarkFeeAsPaid = async (feeId: string, receiptNumber?: string) => {
    if (!currentUser) return;
    const targetFee = fees.find((f) => f.id === feeId);
    if (!targetFee) return;

    const updatedFee: FeePayment = {
      ...targetFee,
      status: 'paid',
      paidDate: new Date().toISOString().split('T')[0],
      receiptNumber: receiptNumber || `RCP-${Date.now().toString().slice(-4)}`,
    };

    setFees((prev) => prev.map((f) => (f.id === feeId ? updatedFee : f)));

    try {
      await saveFeeDoc(currentUser.uid, updatedFee);
      addToast(`Payment recorded (${updatedFee.receiptNumber}).`);
    } catch (err: any) {
      console.error('Failed to update fee in Firestore:', err);
      addToast('Failed to record fee: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Mark Fee Unpaid Handler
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
      addToast('Payment status updated to Unpaid.', 'info');
    } catch (err: any) {
      console.error('Failed to update fee in Firestore:', err);
      addToast('Failed to update fee: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Save Attendance Handler
  const handleSaveAttendance = async (record: AttendanceRecord) => {
    if (!currentUser) return;

    const updatedStudentsList = students.map((stu) => {
      const studentStatus = record.records[stu.id];
      if (!studentStatus) return stu;
      return {
        ...stu,
        attendancePresent: stu.attendancePresent + (studentStatus === 'present' ? 1 : 0),
        attendanceAbsent: stu.attendanceAbsent + (studentStatus === 'absent' ? 1 : 0),
      };
    });

    setAttendanceRecords((prev) => [record, ...prev]);
    setStudents(updatedStudentsList);

    const payloadUpdates = updatedStudentsList
      .filter((s) => record.records[s.id] !== undefined)
      .map((s) => ({
        id: s.id,
        attendancePresent: s.attendancePresent,
        attendanceAbsent: s.attendanceAbsent,
      }));

    try {
      await saveAttendanceAndCounters(currentUser.uid, record, payloadUpdates);
      addToast(`Attendance saved for ${record.date}.`);

      if (isOnboardingActive && onboardingStep === 3) {
        setOnboardingStep(4);
        setCurrentTab('dashboard');
        addToast('Roll call saved! Setup complete. Review your dashboard overview.', 'info');
      }
    } catch (err: any) {
      console.error('Failed to save attendance in Firestore:', err);
      addToast('Failed to save attendance: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Update Teacher Profile Handler
  const handleUpdateTeacher = async (updated: TeacherProfile) => {
    if (!currentUser) return;
    setTeacher(updated);
    try {
      await saveTeacherProfile(currentUser.uid, updated);
      addToast('Teacher profile saved successfully.');
    } catch (err: any) {
      console.error('Failed to save profile in Firestore:', err);
      addToast('Failed to save profile: ' + (err?.message || 'Error'), 'error');
    }
  };

  // User Feedback Submission Handler
  const handleSendFeedback = async (feedbackData: Omit<UserFeedback, 'id' | 'createdAt'>) => {
    if (!currentUser) return;
    const newFeedback: UserFeedback = {
      ...feedbackData,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    setFeedbacks((prev) => [newFeedback, ...prev]);

    try {
      await saveFeedbackDoc(currentUser.uid, newFeedback);
      addToast('Thank you! Your feedback has been received.', 'success');
      setIsFeedbackModalOpen(false);
    } catch (err: any) {
      console.error('Failed to save feedback in Firestore:', err);
      addToast('Failed to submit feedback: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Backup Download Handler
  const handleDownloadBackup = () => {
    const backupData = {
      app: 'ClassMate',
      backupVersion: 1,
      exportedAt: new Date().toISOString(),
      teacher,
      classes,
      students,
      attendance: attendanceRecords,
      fees,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ClassMate-Backup-${teacher.name.replace(/\s+/g, '_') || 'Tuition'}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast('Backup downloaded successfully.', 'success');
  };

  // Restore Backup File Selection Handler
  const handleRestoreBackupFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid JSON format.');
        }
        setPendingRestoreData(parsed);
        setPendingRestoreFileName(file.name);
      } catch (err: any) {
        console.error('Backup parsing error:', err);
        addToast('Invalid backup file. Please select a valid ClassMate JSON export.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // Confirm Restore Handler
  const handleConfirmRestore = async () => {
    if (!currentUser || !pendingRestoreData) return;

    try {
      await restoreCompleteUserData(currentUser.uid, pendingRestoreData);

      if (pendingRestoreData.teacher) setTeacher(pendingRestoreData.teacher);
      if (pendingRestoreData.classes) setClasses(pendingRestoreData.classes);
      if (pendingRestoreData.students) setStudents(pendingRestoreData.students);
      if (pendingRestoreData.attendance) setAttendanceRecords(pendingRestoreData.attendance);
      if (pendingRestoreData.fees) setFees(pendingRestoreData.fees);

      setPendingRestoreData(null);
      setPendingRestoreFileName('');
      addToast('Backup data restored successfully.', 'success');
    } catch (err: any) {
      console.error('Failed to restore backup in Firestore:', err);
      addToast('Failed to restore backup: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Delete Entire Account Handler
  const handleDeleteAccount = async () => {
    if (!currentUser) return;
    try {
      const classIds = classes.map((c) => c.id);
      const studentIds = students.map((s) => s.id);
      const feeIds = fees.map((f) => f.id);
      const attendanceIds = attendanceRecords.map((a) => a.id);

      for (const cId of classIds) {
        await deleteClassAndRelatedDocs(currentUser.uid, cId, studentIds, feeIds, attendanceIds);
      }

      await signOut(auth);
      setCurrentUser(null);
      setTeacher(EMPTY_TEACHER);
      setClasses([]);
      setStudents([]);
      setFees([]);
      setAttendanceRecords([]);
      setIsDeleteAccountOpen(false);
      setCurrentTab('dashboard');
      addToast('Your account and tuition data have been deleted.', 'info');
    } catch (err: any) {
      console.error('Error deleting account data:', err);
      addToast('Failed to delete account data: ' + (err?.message || 'Error'), 'error');
    }
  };

  // Class detail navigation helpers
  const handleNavigateToClass = (classId: string) => {
    setSelectedClassIdForDetail(classId);
    setCurrentTab('classes');
  };

  const handleNavigateToAttendance = (classId: string) => {
    setAttendanceTargetClassId(classId);
    setCurrentTab('attendance');
  };

  // Calculation for Delete Class Modal
  const enrolledStudentsInClassToDelete = classToDelete
    ? students.filter((s) => s.classId === classToDelete.id).length
    : 0;

  const recordsInClassToDelete = classToDelete
    ? fees.filter((f) => f.classId === classToDelete.id).length +
      attendanceRecords.filter((a) => a.classId === classToDelete.id).length
    : 0;

  // 1. Initial Authentication & Firestore Loading Screen
  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-bold text-lg shadow-md">
            <BookOpen className="w-5 h-5" />
          </div>
          <span className="font-bold tracking-tight text-slate-900 dark:text-slate-100 text-2xl">
            CLASSMATE
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Connecting to ClassMate cloud database...</span>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated User State: Display Login / Signup Screen
  if (!currentUser) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <LoginView onLoginSuccess={() => addToast('Welcome back to ClassMate!')} />
      </>
    );
  }

  // 3. Authenticated Application Layout
  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Global Cloud Sync Indicator */}
      {isDataLoading && (
        <div className="fixed top-3 right-3 z-50 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 text-white text-xs backdrop-blur-md shadow-lg animate-pulse">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Syncing cloud data...</span>
        </div>
      )}

      {/* Modals */}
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
        teacherEmail={teacher.email || currentUser.email || ''}
        teacherName={teacher.name}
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
        onNavigate={handleNavigate}
        onOpenLogout={() => setIsLogoutOpen(true)}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        teacher={teacher}
        currentPlan={currentPlan}
        subscriptionDetails={subscriptionDetails}
        classesCount={classes.length}
        currentUserEmail={currentUser.email}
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
          currentUserEmail={currentUser.email}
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
                onNavigate={handleNavigate}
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
                onNavigateTab={handleNavigate}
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
                  if (currentPlan === 'free' && classes.length >= ADMIN_CONFIG.FREE_CLASS_LIMIT) {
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
                subscriptionDetails={subscriptionDetails}
                classesCount={classes.length}
                onNavigateTab={handleNavigate}
                onOpenChangePassword={() => setIsChangePasswordOpen(true)}
                onOpenDeleteAccount={() => setIsDeleteAccountOpen(true)}
                onOpenLogout={() => setIsLogoutOpen(true)}
                onOpenFeedback={() => setIsFeedbackModalOpen(true)}
                onDownloadBackup={handleDownloadBackup}
                onRestoreBackupFile={handleRestoreBackupFile}
                isAdmin={currentUser.email === ADMIN_CONFIG.ADMIN_EMAIL}
              />
            )}

            {currentTab === 'plans' && (
              <PlansView
                currentPlan={currentPlan}
                classesCount={classes.length}
                subscriptionDetails={subscriptionDetails}
                teacherEmail={teacher.email || currentUser.email || ''}
                teacherName={teacher.name}
                onBackToDashboard={() => setCurrentTab('dashboard')}
                onShowNotice={(msg, type) => addToast(msg, type || 'info')}
                isAdmin={currentUser.email === ADMIN_CONFIG.ADMIN_EMAIL}
                onNavigateToAdmin={() => setCurrentTab('admin')}
              />
            )}

            {currentTab === 'admin' && (
              <AdminView
                currentUserEmail={currentUser.email}
                onBackToDashboard={() => setCurrentTab('dashboard')}
                onShowNotice={(msg, type) => addToast(msg, type || 'info')}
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
            onNavigate={handleNavigate}
            onOpenFeedback={() => setIsFeedbackModalOpen(true)}
          />
        </main>
      </div>
    </div>
  );
}
