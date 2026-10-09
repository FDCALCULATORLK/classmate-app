import React from 'react';
import {
  Check,
  Sparkles,
  ArrowLeft,
  MessageCircle,
  Clock,
  Shield,
  Calendar,
  AlertCircle,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { SubscriptionPlan, SubscriptionDetails } from '../types';
import { ADMIN_CONFIG, getProAccessWhatsAppUrl } from '../config/subscriptionConfig';

interface PlansViewProps {
  currentPlan: SubscriptionPlan;
  classesCount: number;
  subscriptionDetails?: SubscriptionDetails;
  teacherEmail: string;
  teacherName?: string;
  onBackToDashboard: () => void;
  onShowNotice: (message: string, type?: 'success' | 'error' | 'info') => void;
  isAdmin?: boolean;
  onNavigateToAdmin?: () => void;
}

export const PlansView: React.FC<PlansViewProps> = ({
  currentPlan,
  classesCount,
  subscriptionDetails,
  teacherEmail,
  teacherName,
  onBackToDashboard,
  onShowNotice,
  isAdmin,
  onNavigateToAdmin,
}) => {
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

  const { url: whatsAppUrl, isConfigured: isWhatsAppConfigured } = getProAccessWhatsAppUrl(
    teacherEmail,
    teacherName
  );

  const handleGetProAccessClick = () => {
    if (!isWhatsAppConfigured) {
      onShowNotice(
        'Admin Notice: Administrator WhatsApp number is not configured in src/config/subscriptionConfig.ts. Opening generic WhatsApp link.',
        'info'
      );
    }
    window.open(whatsAppUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Back button & Page Title */}
      <div>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Subscription Plans
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Choose the plan that suits your private tuition practice.
            </p>
          </div>

          {/* Current plan status pill */}
          <div className="flex items-center gap-2 p-2 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs self-start sm:self-auto">
            <span className="text-slate-500 dark:text-slate-400">Current Plan:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100 uppercase">
              {currentPlan}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              {classesCount} / {currentPlan === 'free' ? '2' : '∞'} classes used
            </span>
          </div>
        </div>
      </div>

      {/* Subscription Expiry / Status Alert Banner */}
      {isPro && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-0.5">
            <p className="font-bold text-emerald-900 dark:text-emerald-200">
              Pro Subscription Active
            </p>
            <p className="text-emerald-800 dark:text-emerald-300 text-xs">
              You currently have full unlimited class access. Your subscription will expire on{' '}
              <strong>{formattedExpiry || '30 days from activation'}</strong> ({daysRemaining} day{daysRemaining === 1 ? '' : 's'} remaining).
            </p>
          </div>
        </div>
      )}

      {isExpired && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3">
          <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-0.5">
            <p className="font-bold text-amber-900 dark:text-amber-200">
              Pro Subscription Expired on {formattedExpiry}
            </p>
            <p className="text-amber-800 dark:text-amber-300 text-xs">
              Your account has reverted to the Free Plan (maximum 2 classes). To renew unlimited access for another 30 days, contact the administrator below.
            </p>
          </div>
        </div>
      )}

      {/* Admin Quick Jump Link */}
      {isAdmin && onNavigateToAdmin && (
        <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-blue-900 dark:text-blue-200 font-semibold">
              Administrator Shortcut: Open the Admin Portal to activate or renew subscriptions.
            </span>
          </div>
          <button
            type="button"
            onClick={onNavigateToAdmin}
            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer shrink-0"
          >
            Open Admin Portal
          </button>
        </div>
      )}

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* FREE PLAN CARD */}
        <div className={`p-6 rounded-2xl bg-white dark:bg-slate-900 border transition-all flex flex-col justify-between ${
          currentPlan === 'free'
            ? 'border-slate-900 dark:border-white ring-1 ring-slate-900/10 dark:ring-white/10 shadow-sm'
            : 'border-slate-200 dark:border-slate-800'
        }`}>
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  FREE
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Essential tools for starting private tutors.
                </p>
              </div>
              {currentPlan === 'free' && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Active Plan
                </span>
              )}
            </div>

            <div className="mt-6 mb-6">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                Rs. 0
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                /forever
              </span>
            </div>

            {/* Feature List */}
            <ul className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-semibold text-slate-900 dark:text-slate-100">Up to 2 classes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Student management</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Attendance tracking</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Fee tracking</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Dashboard overview</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
            {currentPlan === 'free' ? (
              <button
                type="button"
                disabled
                className="w-full py-2.5 px-4 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 text-xs font-semibold cursor-not-allowed text-center"
              >
                Current Active Plan
              </button>
            ) : (
              <div className="text-center text-xs text-slate-500 py-2">
                Included as base tier
              </div>
            )}
          </div>
        </div>

        {/* PRO PLAN CARD */}
        <div className={`p-6 rounded-2xl bg-white dark:bg-slate-900 border transition-all flex flex-col justify-between relative overflow-hidden ${
          currentPlan === 'pro'
            ? 'border-emerald-600 dark:border-emerald-500 ring-2 ring-emerald-600/10 dark:ring-emerald-500/20 shadow-md'
            : 'border-slate-200 dark:border-slate-800'
        }`}>
          {/* Subtle Pro badge */}
          <div className="absolute top-0 right-0 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
            Unlimited
          </div>

          <div>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    PRO
                  </h3>
                  <Sparkles className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  For growing teachers managing multiple batches.
                </p>
              </div>
              {currentPlan === 'pro' && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Active ({daysRemaining}d left)
                </span>
              )}
            </div>

            <div className="mt-6 mb-6">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                Rs. {ADMIN_CONFIG.PRO_PRICE_LKR.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                / {ADMIN_CONFIG.PRO_DURATION_DAYS} days
              </span>
              <p className="text-[11px] text-slate-400 mt-1">
                Manual payment · Verified by Administrator · No automatic renewal
              </p>
            </div>

            {/* Feature List */}
            <ul className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-semibold text-slate-900 dark:text-slate-100">Unlimited classes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Unlimited students per class</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Attendance tracking &amp; roll calls</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Monthly student fee ledger</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Financial metrics &amp; dashboard overview</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Priority support from administrator</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-3">
            {/* WhatsApp "Get Pro Access" Action Button */}
            <button
              type="button"
              onClick={handleGetProAccessClick}
              className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-md flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isPro ? 'Renew Pro Access (WhatsApp)' : 'Get Pro Access'}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </button>

            {/* Process explanation */}
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
              <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                <span>How Pro activation works:</span>
              </p>
              <ol className="list-decimal list-inside space-y-0.5 text-slate-500 dark:text-slate-400 pl-1">
                <li>Click <strong>Get Pro Access</strong> to open WhatsApp.</li>
                <li>Message the administrator with your email (<strong>{teacherEmail}</strong>).</li>
                <li>Transfer LKR {ADMIN_CONFIG.PRO_PRICE_LKR.toLocaleString()} manually.</li>
                <li>The administrator confirms your payment and activates Pro for 30 days.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
