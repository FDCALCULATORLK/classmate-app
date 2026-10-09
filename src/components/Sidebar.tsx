import React from 'react';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarCheck,
  CircleDollarSign,
  Settings,
  LogOut,
  X,
  BookOpen,
  Shield,
  CreditCard,
} from 'lucide-react';
import { NavigationTab, TeacherProfile, SubscriptionPlan, SubscriptionDetails } from '../types';
import { ADMIN_CONFIG } from '../config/subscriptionConfig';

interface SidebarProps {
  currentTab: NavigationTab;
  onNavigate: (tab: NavigationTab) => void;
  onOpenLogout: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  teacher: TeacherProfile;
  currentPlan: SubscriptionPlan;
  subscriptionDetails?: SubscriptionDetails;
  classesCount: number;
  currentUserEmail?: string | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onNavigate,
  onOpenLogout,
  isOpenMobile,
  onCloseMobile,
  teacher,
  currentPlan,
  subscriptionDetails,
  classesCount,
  currentUserEmail,
}) => {
  const isAdmin =
    currentUserEmail === ADMIN_CONFIG.ADMIN_EMAIL || teacher.email === ADMIN_CONFIG.ADMIN_EMAIL;

  const navItems: { id: NavigationTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'students', label: 'Students', icon: <Users className="w-4 h-4" /> },
    { id: 'classes', label: 'Classes', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'attendance', label: 'Attendance', icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'fees', label: 'Fees', icon: <CircleDollarSign className="w-4 h-4" /> },
    { id: 'plans', label: 'Subscription', icon: <CreditCard className="w-4 h-4" /> },
  ];

  if (isAdmin) {
    navItems.push({
      id: 'admin',
      label: 'Admin Portal',
      icon: <Shield className="w-4 h-4 text-amber-500" />,
    });
  }

  const handleItemClick = (tab: NavigationTab) => {
    onNavigate(tab);
    onCloseMobile();
  };

  const isPro = currentPlan === 'pro';
  const daysRemaining = subscriptionDetails?.daysRemaining ?? 0;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-bold text-base shadow-xs">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold tracking-tight text-slate-900 dark:text-slate-100 text-lg block leading-none">
                  CLASSMATE
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-wide uppercase mt-0.5 block">
                  Tuition Manager
                </span>
              </div>
            </div>

            {/* Mobile close button */}
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              const isSpecialAdminItem = item.id === 'admin';

              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? isSpecialAdminItem
                        ? 'bg-amber-500 text-white font-semibold shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-xs'
                      : isSpecialAdminItem
                      ? 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={isActive ? (isSpecialAdminItem ? 'text-white' : 'text-slate-900 dark:text-white') : ''}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {isSpecialAdminItem && !isActive && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                      SECURE
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Plan Status, Settings & Logout */}
        <div>
          {/* Plan Info Card */}
          <div className="mx-3 mb-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Plan:{' '}
                <span className={`uppercase font-bold ${isPro ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                  {currentPlan}
                </span>
                {isPro && (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 ml-1 font-semibold">
                    ({daysRemaining}d)
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => handleItemClick('plans')}
                className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                {currentPlan === 'free' ? 'Upgrade' : 'Details'}
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              Classes: {classesCount} / {currentPlan === 'free' ? `${ADMIN_CONFIG.FREE_CLASS_LIMIT}` : '∞'} used
            </p>
          </div>

          <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
            <button
              onClick={() => handleItemClick('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                currentTab === 'settings'
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Settings className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>Settings</span>
            </button>

            <button
              onClick={onOpenLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>

            {/* Teacher Profile Footer Snippet */}
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/70 px-2 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-semibold text-xs shrink-0">
                {(teacher.name || 'T')
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate leading-tight">
                    {teacher.name || 'Teacher'}
                  </p>
                  {isAdmin && (
                    <span className="text-[9px] font-bold px-1 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 uppercase">
                      Admin
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {teacher.email}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
