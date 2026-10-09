import React, { useState, useEffect } from 'react';
import { TeacherProfile, SubscriptionPlan, SubscriptionDetails, NavigationTab } from '../types';
import {
  Sun,
  Moon,
  Check,
  User,
  Mail,
  Phone,
  BookOpen,
  Building,
  KeyRound,
  LogOut,
  Trash2,
  Sparkles,
  ArrowRight,
  MessageSquare,
  Shield,
  FileText,
  HelpCircle,
  Download,
  Upload,
  AlertTriangle,
  Clock,
  Calendar,
} from 'lucide-react';
import { ADMIN_CONFIG } from '../config/subscriptionConfig';

interface SettingsViewProps {
  teacher: TeacherProfile;
  onUpdateTeacher: (updated: TeacherProfile) => void;
  isDarkMode: boolean;
  onToggleTheme: (isDark: boolean) => void;
  currentPlan: SubscriptionPlan;
  subscriptionDetails?: SubscriptionDetails;
  classesCount: number;
  onNavigateTab: (tab: NavigationTab) => void;
  onOpenChangePassword: () => void;
  onOpenDeleteAccount: () => void;
  onOpenLogout: () => void;
  onOpenFeedback: () => void;
  onDownloadBackup: () => void;
  onRestoreBackupFile: (file: File) => void;
  isAdmin?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  teacher,
  onUpdateTeacher,
  isDarkMode,
  onToggleTheme,
  currentPlan,
  subscriptionDetails,
  classesCount,
  onNavigateTab,
  onOpenChangePassword,
  onOpenDeleteAccount,
  onOpenLogout,
  onOpenFeedback,
  onDownloadBackup,
  onRestoreBackupFile,
  isAdmin,
}) => {
  const [name, setName] = useState(teacher.name);
  const [email, setEmail] = useState(teacher.email);
  const [phone, setPhone] = useState(teacher.phone);
  const [subject, setSubject] = useState(teacher.subject);
  const [centerName, setCenterName] = useState(teacher.centerName);

  useEffect(() => {
    setName(teacher.name);
    setEmail(teacher.email);
    setPhone(teacher.phone);
    setSubject(teacher.subject);
    setCenterName(teacher.centerName);
  }, [teacher]);

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTeacher({
      name: name.trim() || teacher.name,
      email: email.trim() || teacher.email,
      phone: phone.trim() || teacher.phone,
      subject: subject.trim() || teacher.subject,
      centerName: centerName.trim() || teacher.centerName,
    });
  };

  const isPro = currentPlan === 'pro';
  const isExpired = subscriptionDetails?.isExpired ?? false;
  const daysRemaining = subscriptionDetails?.daysRemaining ?? 0;
  const expiresAt = subscriptionDetails?.expiresAt;

  const formattedExpiry = expiresAt
    ? new Date(expiresAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Settings
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Manage your teacher profile, subscription, and application preferences.
        </p>
      </div>

      {/* Subscription & Plan Section */}
      <div className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Subscription &amp; Plan
              </h3>
              {isPro ? (
                <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <Sparkles className="w-3 h-3" /> PRO ACTIVE ({daysRemaining}d left)
                </span>
              ) : isExpired ? (
                <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  <Clock className="w-3 h-3" /> PRO EXPIRED
                </span>
              ) : null}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Review your tuition class limit and plan details.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigateTab('admin')}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-600 text-white transition-colors cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Portal</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigateTab('plans')}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
            >
              <span>{isPro ? 'Manage Subscription' : 'Upgrade to Pro'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Current Plan
            </span>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 uppercase">
              {currentPlan === 'free' ? 'Free Plan' : 'Pro Plan'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentPlan === 'free'
                ? 'Rs. 0 / forever'
                : `Rs. ${ADMIN_CONFIG.PRO_PRICE_LKR.toLocaleString()} / ${ADMIN_CONFIG.PRO_DURATION_DAYS} days`}
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Class Quota
            </span>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {classesCount} / {currentPlan === 'free' ? `${ADMIN_CONFIG.FREE_CLASS_LIMIT}` : '∞'} used
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {currentPlan === 'free'
                ? classesCount >= ADMIN_CONFIG.FREE_CLASS_LIMIT
                  ? 'Limit reached — Upgrade for unlimited batches'
                  : `${ADMIN_CONFIG.FREE_CLASS_LIMIT - classesCount} slot remaining`
                : 'Unlimited tuition classes enabled'}
            </p>
          </div>
        </div>

        {/* Subscription details / Expiry status footer */}
        <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
          {isPro ? (
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              <span>
                Subscription expires on <strong>{formattedExpiry}</strong> ({daysRemaining} days left).
              </span>
            </div>
          ) : isExpired ? (
            <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>
                Previous Pro subscription expired on <strong>{formattedExpiry}</strong>.
              </span>
            </div>
          ) : (
            <span className="text-slate-500">
              Up to 2 classes on Free. Manual payment verified by administrator.
            </span>
          )}

          <button
            type="button"
            onClick={() => onNavigateTab('plans')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            {isPro ? 'View Subscription Details' : 'Get Pro Access'}
          </button>
        </div>
      </div>

      {/* Appearance Section */}
      <div className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Appearance
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Select your preferred display theme for the ClassMate dashboard.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-md pt-1">
          {/* Light Mode Option */}
          <button
            type="button"
            onClick={() => onToggleTheme(false)}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-28 ${
              !isDarkMode
                ? 'border-slate-900 dark:border-white ring-2 ring-slate-900/10 bg-slate-50/80 shadow-xs'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <Sun className="w-5 h-5 text-amber-500" />
              {!isDarkMode && (
                <div className="w-4 h-4 rounded-full bg-slate-900 text-white flex items-center justify-center">
                  <Check className="w-2.5 h-2.5" />
                </div>
              )}
            </div>
            <div>
              <span className="font-semibold text-xs sm:text-sm text-slate-900 block">Light</span>
              <span className="text-[11px] text-slate-500">Clean white & soft slate</span>
            </div>
          </button>

          {/* Dark Mode Option */}
          <button
            type="button"
            onClick={() => onToggleTheme(true)}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-28 ${
              isDarkMode
                ? 'border-white dark:border-slate-200 ring-2 ring-white/10 bg-slate-800 shadow-xs'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <Moon className="w-5 h-5 text-blue-400" />
              {isDarkMode && (
                <div className="w-4 h-4 rounded-full bg-white text-slate-900 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5" />
                </div>
              )}
            </div>
            <div>
              <span className="font-semibold text-xs sm:text-sm text-slate-100 block">Dark</span>
              <span className="text-[11px] text-slate-400">Night mode friendly</span>
            </div>
          </button>
        </div>
      </div>

      {/* Teacher Profile Section */}
      <div className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Profile Information
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Your name and tuition details shown on dashboards and student receipts.
          </p>
        </div>

        <form onSubmit={handleSubmitProfile} className="space-y-4 pt-2">
          {/* Teacher Name */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              Teacher Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kasun Perera"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
            />
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teacher@classmate.lk"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+94 77 123 4567"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
              />
            </div>
          </div>

          {/* Subjects & Education Center */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                Specialization / Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Mathematics & Science"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                Tuition Center / Location
              </label>
              <input
                type="text"
                value={centerName}
                onChange={(e) => setCenterName(e.target.value)}
                placeholder="e.g. Nugegoda Higher Education Centre"
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
              />
            </div>
          </div>

          {/* Save Profile Button */}
          <div className="pt-3 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>

      {/* Backup & Data Section */}
      <div className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Download className="w-4 h-4 text-slate-500" /> Backup &amp; Data
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Keep a copy of your ClassMate data on your computer.
          </p>
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Download a copy of your ClassMate data for your own records.
          </p>
          <div className="flex items-start gap-2 p-2.5 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 text-[11px] text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>Data Privacy:</strong> Your backup file may contain student names, contact information, attendance and fee information. Keep the file somewhere safe.
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onDownloadBackup}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Backup</span>
          </button>

          <label className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Restore Backup</span>
            <input
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onRestoreBackupFile(file);
                  e.target.value = '';
                }
              }}
            />
          </label>
        </div>
      </div>

      {/* Account & Data Controls Section */}
      <div className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Account &amp; Data Controls
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your credentials, session status, or request account data removal.
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 pt-1">
          {/* Change Password */}
          <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-slate-500" /> Change Password
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Update your login credentials for ClassMate.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenChangePassword}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer self-start sm:self-auto"
            >
              Change Password
            </button>
          </div>

          {/* Sign Out */}
          <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <LogOut className="w-4 h-4 text-slate-500" /> Sign Out
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                End your current session on this device.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenLogout}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer self-start sm:self-auto"
            >
              Sign Out
            </button>
          </div>

          {/* Delete Account */}
          <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <Trash2 className="w-4 h-4" /> Delete Account
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Permanently delete your account and all associated classes, students, and attendance.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDeleteAccount}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900 transition-colors cursor-pointer self-start sm:self-auto"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Help, Feedback & Policies shortcuts */}
      <div className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
            Feedback &amp; Legal
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Share feedback or review service policies.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenFeedback}
            className="p-3 text-left rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer flex items-center gap-2.5"
          >
            <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block">Feedback</span>
              <span className="text-[11px] text-slate-400">Share your thoughts</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('privacy')}
            className="p-3 text-left rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer flex items-center gap-2.5"
          >
            <Shield className="w-4 h-4 text-slate-500 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block">Privacy Policy</span>
              <span className="text-[11px] text-slate-400">Data usage guidelines</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('terms')}
            className="p-3 text-left rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer flex items-center gap-2.5"
          >
            <FileText className="w-4 h-4 text-slate-500 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block">Terms of Service</span>
              <span className="text-[11px] text-slate-400">Product agreement</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('contact')}
            className="p-3 text-left rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer flex items-center gap-2.5"
          >
            <HelpCircle className="w-4 h-4 text-blue-500 shrink-0" />
            <div>
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block">Support</span>
              <span className="text-[11px] text-slate-400">Contact team</span>
            </div>
          </button>
        </div>
      </div>

      {/* App Information Note */}
      <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <strong className="text-slate-700 dark:text-slate-300">ClassMate</strong>
          <p className="mt-0.5">Simple class management for private tuition teachers.</p>
        </div>
        <span className="text-[11px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
          v1.0.0
        </span>
      </div>
    </div>
  );
};
