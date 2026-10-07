import React from 'react';
import {
  Check,
  ArrowRight,
  Sparkles,
  BookOpen,
  UserPlus,
  CalendarCheck,
  LayoutDashboard,
  CheckCircle2,
} from 'lucide-react';
import { NavigationTab } from '../types';

interface OnboardingGuideProps {
  currentStep: 1 | 2 | 3 | 4;
  onSkip: () => void;
  onFinish: () => void;
  onAction: () => void;
  currentTab: NavigationTab;
  onNavigate: (tab: NavigationTab) => void;
}

export const OnboardingGuide: React.FC<OnboardingGuideProps> = ({
  currentStep,
  onSkip,
  onFinish,
  onAction,
  currentTab,
  onNavigate,
}) => {
  const stepsConfig = [
    {
      step: 1,
      label: 'Class',
      title: 'Create your first class',
      subtitle: "Let's start by creating the class you teach.",
      tab: 'classes' as NavigationTab,
      actionText: 'Create Class',
      icon: BookOpen,
    },
    {
      step: 2,
      label: 'Student',
      title: 'Add your first student',
      subtitle: 'Great! Now add a student to your class.',
      tab: 'students' as NavigationTab,
      actionText: 'Add Student',
      icon: UserPlus,
    },
    {
      step: 3,
      label: 'Attendance',
      title: 'Record attendance',
      subtitle: "Now let's record attendance for your student.",
      tab: 'attendance' as NavigationTab,
      actionText: currentTab === 'attendance' ? 'Mark & Save Below' : 'Go to Attendance',
      icon: CalendarCheck,
    },
    {
      step: 4,
      label: 'Dashboard',
      title: 'Review your dashboard',
      subtitle: "You're almost done! Let's see your ClassMate information in one place.",
      tab: 'dashboard' as NavigationTab,
      actionText: 'Complete Setup',
      icon: LayoutDashboard,
    },
  ];

  const activeConfig = stepsConfig[currentStep - 1];

  return (
    <div className="mb-6 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all">
      {/* Header Row: Step badge, titles & skip option */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Step {currentStep} of 4</span>
          </span>

          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            {currentStep === 4 ? "🎉 You're all set!" : activeConfig.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="self-start sm:self-auto text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer font-medium hover:underline"
        >
          Skip setup
        </button>
      </div>

      {/* Description & Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800/80">
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          {currentStep === 4
            ? 'Your ClassMate setup is complete. You can now manage your classes, students and attendance from your dashboard.'
            : activeConfig.subtitle}
        </p>

        <div className="flex items-center gap-2 shrink-0">
          {currentStep === 4 ? (
            <button
              type="button"
              onClick={onFinish}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Finish Setup</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onAction}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <activeConfig.icon className="w-3.5 h-3.5" />
              <span>{activeConfig.actionText}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Tracker Bar */}
      <div className="pt-3.5">
        <div className="flex items-center justify-between gap-1 sm:gap-2">
          {stepsConfig.map((item, idx) => {
            const isCompleted = item.step < currentStep;
            const isCurrent = item.step === currentStep;

            return (
              <React.Fragment key={item.step}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className={`flex items-center gap-1.5 py-1 px-2 sm:px-2.5 rounded-lg text-xs transition-colors cursor-pointer text-left ${
                    isCurrent
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold shadow-xs'
                      : isCompleted
                      ? 'text-emerald-700 dark:text-emerald-400 font-medium hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                  title={`Navigate to ${item.label}`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                      isCurrent
                        ? 'bg-white text-slate-900 dark:bg-slate-900 dark:text-white font-bold'
                        : isCompleted
                        ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'border border-slate-300 dark:border-slate-700 text-slate-400'
                    }`}
                  >
                    {isCompleted ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : item.step}
                  </span>
                  <span className="hidden xs:inline sm:inline truncate">{item.label}</span>
                </button>

                {idx < stepsConfig.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-1 rounded-full transition-colors ${
                      idx + 1 < currentStep
                        ? 'bg-emerald-500 dark:bg-emerald-500'
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
