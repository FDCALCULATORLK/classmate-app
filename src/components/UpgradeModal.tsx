import React from 'react';
import { Modal } from './Modal';
import { Sparkles, ArrowRight, MessageCircle, ExternalLink } from 'lucide-react';
import { ADMIN_CONFIG, getProAccessWhatsAppUrl } from '../config/subscriptionConfig';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onViewPlans: () => void;
  classesCount: number;
  teacherEmail?: string;
  teacherName?: string;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  onViewPlans,
  classesCount,
  teacherEmail,
  teacherName,
}) => {
  const { url: whatsAppUrl } = getProAccessWhatsAppUrl(teacherEmail || '', teacherName);

  const handleOpenWhatsApp = () => {
    window.open(whatsAppUrl, '_blank', 'noopener,noreferrer');
  };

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
                Classes: {classesCount} / {ADMIN_CONFIG.FREE_CLASS_LIMIT} used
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
            Upgrade to Pro for <strong className="text-slate-900 dark:text-slate-100">LKR {ADMIN_CONFIG.PRO_PRICE_LKR.toLocaleString()} for {ADMIN_CONFIG.PRO_DURATION_DAYS} days</strong> to create unlimited classes and tuition batches.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-500">
            Payment is manual and activated directly by the administrator upon verification.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-center"
          >
            Maybe Later
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onViewPlans();
            }}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <span>View Plans</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleOpenWhatsApp}
            className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer shadow-xs"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Get Pro Access</span>
            <ExternalLink className="w-3 h-3 opacity-80" />
          </button>
        </div>
      </div>
    </Modal>
  );
};
