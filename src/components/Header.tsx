import React from 'react';
import { Menu, Sun, Moon, Shield } from 'lucide-react';
import { NavigationTab, TeacherProfile } from '../types';
import { ADMIN_CONFIG } from '../config/subscriptionConfig';

interface HeaderProps {
  currentTab: NavigationTab;
  onOpenMobileSidebar: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  teacher: TeacherProfile;
  currentUserEmail?: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onOpenMobileSidebar,
  isDarkMode,
  onToggleTheme,
  teacher,
  currentUserEmail,
}) => {
  const isAdmin =
    currentUserEmail === ADMIN_CONFIG.ADMIN_EMAIL || teacher.email === ADMIN_CONFIG.ADMIN_EMAIL;

  const titles: Record<NavigationTab, { title: string; subtitle: string }> = {
    dashboard: { title: 'Dashboard', subtitle: 'Overview of your classes and payments' },
    students: { title: 'Students', subtitle: 'Manage your students and their information' },
    classes: { title: 'My Classes', subtitle: 'Manage your tuition classes' },
    attendance: { title: 'Attendance', subtitle: 'Track and log student attendance records' },
    fees: { title: 'Fees', subtitle: 'Track monthly student fee collection' },
    settings: { title: 'Settings', subtitle: 'Manage your teacher profile and preferences' },
    plans: { title: 'Subscription Plans', subtitle: 'Upgrade or manage your ClassMate tier' },
    admin: { title: 'Administrator Portal', subtitle: 'Manage teacher Pro subscriptions & payment verification' },
    privacy: { title: 'Privacy Policy', subtitle: 'How your tuition data is processed' },
    terms: { title: 'Terms of Service', subtitle: 'Rules and terms of using ClassMate' },
    contact: { title: 'Help & Support', subtitle: 'Get in touch with the ClassMate team' },
  };

  const { title } = titles[currentTab] || { title: 'ClassMate', subtitle: '' };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      {/* Left: Mobile hamburger & Context breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          aria-label="Open sidebar menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">
            ClassMate /
          </span>
          <h1 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>{title}</span>
            {currentTab === 'admin' && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                ADMIN ACCESS
              </span>
            )}
          </h1>
        </div>
      </div>

      {/* Right: Actions, Theme switch & Teacher chip */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
        </button>

        {/* Teacher profile badge */}
        <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-slate-200 dark:border-slate-800">
          <div className="w-7 h-7 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center justify-center font-bold text-xs">
            {teacher.name ? teacher.name.charAt(0) : 'T'}
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              {teacher.name || 'Teacher'}
            </span>
            {isAdmin && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                <Shield className="w-2.5 h-2.5" />
                <span>Admin</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
