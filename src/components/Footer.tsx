import React from 'react';
import { NavigationTab } from '../types';

interface FooterProps {
  onNavigate: (tab: NavigationTab) => void;
  onOpenFeedback: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenFeedback }) => {
  return (
    <footer className="mt-12 py-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left: Brand & Copyright */}
        <div className="flex items-center gap-2">
          <span className="font-bold tracking-tight text-slate-800 dark:text-slate-200">
            ClassMate
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
          <span>© 2026 ClassMate</span>
        </div>

        {/* Right: Quick Links */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 font-medium">
          <button
            type="button"
            onClick={() => onNavigate('privacy')}
            className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onNavigate('terms')}
            className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={onOpenFeedback}
            className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            Feedback
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            Contact
          </button>
        </div>
      </div>
    </footer>
  );
};
