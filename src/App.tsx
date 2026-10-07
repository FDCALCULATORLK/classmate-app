/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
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
import {
  INITIAL_TEACHER,
  INITIAL_CLASSES,
  INITIAL_STUDENTS,
  INITIAL_FEES,
  INITIAL_ATTENDANCE,
} from './data/mockData';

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

export default function App() {
  // Authentication prototype state (starts at login or demo)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('classmate_logged_in') === 'true';
  });

  // Navigation State
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [selectedClassIdForDetail, setSelectedClassIdForDetail] = useState<string | null>(null);
  const [attendanceTargetClassId, setAttendanceTargetClassId] = useState<string | undefined>(undefined);

  // Subscription Plan State (Free by default, max 2 classes)
  const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan>(() => {
    const saved = localStorage.getItem('classmate_subscription_plan');
    return saved === 'pro' ? 'pro' : 'free';
  });

  // Mobile drawer state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Theme State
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

  // Core Data States
  const [teacher, setTeacher] = useState<TeacherProfile>(() => {
    const saved = localStorage.getItem('classmate_teacher');
    return saved ? JSON.parse(saved) : INITIAL_TEACHER;
  });

  const [classes, setClasses] = useState<TuitionClass[]>(() => {
    const saved = localStorage.getItem('classmate_classes');
    return saved ? JSON.parse(saved) : INITIAL_CLASSES;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('classmate_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });

  const [fees, setFees] = useState<FeePayment[]>(() => {
    const saved = localStorage.getItem('classmate_fees');
    return saved ? JSON.parse(saved) : INITIAL_FEES;
  });

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('classmate_attendance');
    return saved ? JSON.parse(saved) : INITIAL_ATTENDANCE;
  });

  // Feedback State
  const [, setFeedbacks] = useState<UserFeedback[]>(() => {
    const saved = localStorage.getItem('classmate_feedbacks');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist core state changes to localStorage
  useEffect(() => {
    localStorage.setItem('classmate_teacher', JSON.stringify(teacher));
  }, [teacher]);

  useEffect(() => {
    localStorage.setItem('classmate_classes', JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem('classmate_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('classmate_fees', JSON.stringify(fees));
  }, [fees]);

  useEffect(() => {
    localStorage.setItem('classmate_attendance', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  useEffect(() => {
    localStorage.setItem('classmate_subscription_plan', currentPlan);
  }, [currentPlan]);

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

  // Login & Logout Handlers
  const handleLogin = () => {
    setIsLoggedIn(true);
    localStorage.setItem('classmate_logged_in', 'true');
    addToast('Welcome back, Kasun Perera!');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.setItem('classmate_logged_in', 'false');
    setIsLogoutOpen(false);
    setCurrentTab('dashboard');
    addToast('Logged out successfully.', 'info');
  };

  // Subscription Plan Change Handler
  const handleSetPlan = (plan: SubscriptionPlan) => {
    setCurrentPlan(plan);
    if (plan === 'pro') {
      addToast('Pro Plan activated for prototype testing.');
    } else {
      addToast('Switched to Free Plan (up to 2 classes).', 'info');
    }
  };

  // Add Student Handler
  const handleAddStudent = (
    newStudentData: Omit<Student, 'id' | 'avatarColor' | 'attendancePresent' | 'attendanceAbsent' | 'joinedDate'>
  ) => {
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

    setStudents((prev) => [newStudent, ...prev]);

    // Auto-generate initial fee record for October 2026
    const newFeeRecord: FeePayment = {
      id: `fee-${Date.now()}`,
      studentId: newId,
      classId: newStudentData.classId,
      month: 'October 2026',
      amount: newStudentData.monthlyFee,
      status: 'unpaid',
    };
    setFees((prev) => [newFeeRecord, ...prev]);

    addToast('Student added successfully.');
  };

  // Update Student Handler
  const handleUpdateStudent = (updatedStudent: Student) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
    if (selectedStudentForProfile?.id === updatedStudent.id) {
      setSelectedStudentForProfile(updatedStudent);
    }
    addToast('Student updated successfully.');
  };

  // Create Class Handler with Free Plan Limit Check
  const handleCreateClass = (newClassData: Omit<TuitionClass, 'id'>) => {
    if (currentPlan === 'free' && classes.length >= 2) {
      setIsUpgradeModalOpen(true);
      return;
    }

    const newClass: TuitionClass = {
      ...newClassData,
      id: `cls-${Date.now()}`,
    };
    setClasses((prev) => [...prev, newClass]);
    addToast('Class created successfully.');
  };

  // Delete Class Confirmed Handler
  const handleConfirmDeleteClass = (classId: string) => {
    // Remove the class
    setClasses((prev) => prev.filter((c) => c.id !== classId));

    // Remove only students belonging to this class; other classes' students remain 100% safe
    setStudents((prev) => prev.filter((s) => s.classId !== classId));

    // Remove only attendance and fee records belonging to this class
    setAttendanceRecords((prev) => prev.filter((a) => a.classId !== classId));
    setFees((prev) => prev.filter((f) => f.classId !== classId));

    // If detail view was open on this class, navigate back to classes list
    if (selectedClassIdForDetail === classId) {
      setSelectedClassIdForDetail(null);
    }

    setClassToDelete(null);
    addToast('Class deleted successfully.');
  };

  // Attendance Save Handler
  const handleSaveAttendance = (record: AttendanceRecord) => {
    setAttendanceRecords((prev) => {
      const filtered = prev.filter((r) => !(r.classId === record.classId && r.date === record.date));
      return [...filtered, record];
    });

    setStudents((prev) =>
      prev.map((student) => {
        if (record.records[student.id]) {
          const status = record.records[student.id];
          return {
            ...student,
            attendancePresent: status === 'present' ? student.attendancePresent + 1 : student.attendancePresent,
            attendanceAbsent: status === 'absent' ? student.attendanceAbsent + 1 : student.attendanceAbsent,
          };
        }
        return student;
      })
    );

    addToast('Attendance saved successfully.');
  };

  // Fee Collection Handlers
  const handleMarkFeeAsPaid = (feeId: string) => {
    setFees((prev) =>
      prev.map((f) => {
        if (f.id === feeId) {
          const receiptNumber = `REC-${Math.floor(1000 + Math.random() * 9000)}`;
          return {
            ...f,
            status: 'paid',
            paidDate: new Date().toISOString().split('T')[0],
            receiptNumber,
          };
        }
        return f;
      })
    );
    addToast('Payment marked as received.');
  };

  const handleMarkFeeAsUnpaid = (feeId: string) => {
    setFees((prev) =>
      prev.map((f) => {
        if (f.id === feeId) {
          return {
            ...f,
            status: 'unpaid',
            paidDate: undefined,
            receiptNumber: undefined,
          };
        }
        return f;
      })
    );
    addToast('Payment marked as unpaid.', 'info');
  };

  // Teacher Profile Update Handler
  const handleUpdateTeacher = (updatedProfile: TeacherProfile) => {
    setTeacher(updatedProfile);
    addToast('Settings saved successfully.');
  };

  // Feedback Submission Handler
  const handleSendFeedback = (feedbackData: Omit<UserFeedback, 'id' | 'createdAt'>) => {
    const newFeedback: UserFeedback = {
      ...feedbackData,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    setFeedbacks((prev) => {
      const updated = [newFeedback, ...prev];
      localStorage.setItem('classmate_feedbacks', JSON.stringify(updated));
      return updated;
    });

    addToast('Thank you for your feedback!');
  };

  // Delete Account Handler (Simulated Prototype Action)
  const handleDeleteAccount = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('classmate_logged_in');
    setIsDeleteAccountOpen(false);
    setCurrentTab('dashboard');
    addToast('Account deletion simulated. Session reset.', 'info');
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
  const handleConfirmRestore = () => {
    if (pendingRestoreData) {
      if (pendingRestoreData.teacher) setTeacher(pendingRestoreData.teacher);
      if (Array.isArray(pendingRestoreData.classes)) setClasses(pendingRestoreData.classes);
      if (Array.isArray(pendingRestoreData.students)) setStudents(pendingRestoreData.students);
      if (Array.isArray(pendingRestoreData.attendance)) setAttendanceRecords(pendingRestoreData.attendance);
      if (Array.isArray(pendingRestoreData.fees)) setFees(pendingRestoreData.fees);

      setPendingRestoreData(null);
      setPendingRestoreFileName('');
      addToast('Backup restored successfully.');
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

  // If not logged in, show prototype login screen
  if (!isLoggedIn) {
    return (
      <div className={isDarkMode ? 'dark' : ''}>
        <LoginView onLoginSuccess={handleLogin} />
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
