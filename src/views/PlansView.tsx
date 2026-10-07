import React, { useState } from 'react';
import { Check, Sparkles, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { SubscriptionPlan } from '../types';

interface PlansViewProps {
  currentPlan: SubscriptionPlan;
  classesCount: number;
  onSetPlan: (plan: SubscriptionPlan) => void;
  onBackToDashboard: () => void;
  onShowNotice: (message: string) => void;
}

export const PlansView: React.FC<PlansViewProps> = ({
  currentPlan,
  classesCount,
  onSetPlan,
  onBackToDashboard,
  onShowNotice,
}) => {
  const [showPaymentNotice, setShowPaymentNotice] = useState(false);

  const handleUpgradeClick = () => {
    setShowPaymentNotice(true);
    onShowNotice('Online payments are not connected yet. Subscription payments will be available when billing is enabled.');
  };

  const handleToggleDemoPlan = (plan: SubscriptionPlan) => {
    onSetPlan(plan);
    setShowPaymentNotice(false);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Back button */}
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

      {/* Notice Banner if Upgrade clicked */}
      {showPaymentNotice && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 flex items-start gap-3 transition-all animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm">
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              Online payments are not connected yet.
            </p>
            <p className="text-amber-800 dark:text-amber-300 text-xs">
              Subscription payments will be available when billing is enabled. To test the application's Pro features right now, use the demo switch below.
            </p>
          </div>
        </div>
      )}

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* FREE PLAN */}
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
                /month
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
                Current Plan
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleToggleDemoPlan('free')}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer text-center"
              >
                Switch to Free Plan (Demo)
              </button>
            )}
          </div>
        </div>

        {/* PRO PLAN */}
        <div className={`p-6 rounded-2xl bg-white dark:bg-slate-900 border transition-all flex flex-col justify-between relative overflow-hidden ${
          currentPlan === 'pro'
            ? 'border-slate-900 dark:border-white ring-2 ring-slate-900/10 dark:ring-white/10 shadow-md'
            : 'border-slate-200 dark:border-slate-800'
        }`}>
          {/* Subtle Pro badge */}
          <div className="absolute top-0 right-0 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
            Recommended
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
                  For growing tutors managing multiple batches.
                </p>
              </div>
              {currentPlan === 'pro' && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Active Plan
                </span>
              )}
            </div>

            <div className="mt-6 mb-6">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
                Rs. 1,500
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">
                /month
              </span>
            </div>

            {/* Feature List */}
            <ul className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-semibold text-slate-900 dark:text-slate-100">Unlimited classes</span>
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
              <li className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Future premium features</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 space-y-2">
            {currentPlan === 'pro' ? (
              <button
                type="button"
                disabled
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-not-allowed text-center"
              >
                Pro Plan Active
              </button>
            ) : (
              <button
                type="button"
                onClick={handleUpgradeClick}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer shadow-xs text-center"
              >
                Upgrade to Pro
              </button>
            )}

            {/* Prototype Demo Switcher Button for test scenarios */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => handleToggleDemoPlan(currentPlan === 'free' ? 'pro' : 'free')}
                className="w-full py-1.5 px-3 rounded-lg text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                <span>
                  {currentPlan === 'free'
                    ? 'Simulate Pro Plan (Test Scenarios 4 & 5)'
                    : 'Revert to Free Plan (Test Scenarios 1–3)'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
