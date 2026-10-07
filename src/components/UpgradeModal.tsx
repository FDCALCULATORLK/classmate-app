import React from 'react';
import { Modal } from './Modal';
import { Sparkles, ArrowRight } from 'lucide-react';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onViewPlans: () => void;
  classesCount: number;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  onViewPlans,
  classesCount,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="You've reached your Free Plan limit."
      description="Your Free Plan allows up to 2 classes."
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Plan Usage Pill */}
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 rounded-lg border border-amber-200 dark:border-amber-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
                Current Plan: <span className="uppercase font-bold">Free</span>
              </p>
              <p className="text-[11px] text-amber-700 dark:text-amber-400">
                Classes: {classesCount} / 2 used
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-200/60 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
            Limit Reached
          </span>
        </div>

        {/* Informative text */}
        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed">
          <p>
            Upgrade to Pro to create more classes and manage unlimited tuition batches.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">
            With Pro, you can organize as many student groups and subject schedules as your teaching practice requires.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Maybe Later
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onViewPlans();
            }}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer shadow-xs"
          >
            <span>View Plans</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </Modal>
  );
};
