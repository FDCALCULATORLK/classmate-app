import React from 'react';
import { ArrowLeft, Mail, HelpCircle, MessageSquare } from 'lucide-react';

interface ContactViewProps {
  onBack: () => void;
  onOpenFeedback: () => void;
}

export const ContactView: React.FC<ContactViewProps> = ({ onBack, onOpenFeedback }) => {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header & Back Button */}
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Need help?
            </h2>
            <p className="text-xs text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Contact the ClassMate support team.
            </p>
          </div>
        </div>
      </div>

      {/* Main Support Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Email Support Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Email Support
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Reach out to us directly for general questions, bug reports, or feature requests.
              </p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                Official Support Address
              </span>
              <a
                href="mailto:support@classmate.example"
                className="font-mono text-sm text-blue-600 dark:text-blue-400 hover:underline block font-semibold"
              >
                support@classmate.example
              </a>
              <span className="text-[11px] text-amber-600 dark:text-amber-400 block font-medium pt-1">
                (PLACEHOLDER — replace before commercial launch)
              </span>
            </div>
          </div>

          <div className="pt-2">
            <a
              href="mailto:support@classmate.example?subject=ClassMate%20Support%20Inquiry"
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-xs"
            >
              <Mail className="w-4 h-4" />
              <span>Compose Email</span>
            </a>
          </div>
        </div>

        {/* In-App Feedback Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                Product Feedback
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Have an idea for a feature or found something confusing? Leave a quick rating and message.
              </p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400">
              Your feedback directly shapes new features for Sri Lankan tuition teachers.
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenFeedback}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Submit In-App Feedback</span>
            </button>
          </div>
        </div>
      </div>

      {/* Helpful FAQ / Note */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
          Support Notice
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Please note that during the Version 1 prototype stage, no automated ticketing system is active. All communications are addressed by the ClassMate team through the designated placeholder email above.
        </p>
      </div>
    </div>
  );
};
