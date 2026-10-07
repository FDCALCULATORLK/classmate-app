import React from 'react';
import { Modal } from './Modal';
import { AlertTriangle, Upload } from 'lucide-react';

interface RestoreBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileName: string;
  onConfirmRestore: () => void;
}

export const RestoreBackupModal: React.FC<RestoreBackupModalProps> = ({
  isOpen,
  onClose,
  fileName,
  onConfirmRestore,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Restore Backup Data?"
      maxWidth="md"
    >
      <div className="space-y-4">
        <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-200">
              Important: Overwrite Warning
            </p>
            <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
              Restoring a backup may change your current data. Make sure you have a recent backup before continuing.
            </p>
          </div>
        </div>

        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-xs space-y-1 border border-slate-200 dark:border-slate-700">
          <span className="text-slate-400 block text-[11px] font-semibold uppercase">Selected Backup File</span>
          <span className="font-mono text-slate-800 dark:text-slate-200 break-all">{fileName}</span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Your current classes, students, attendance, and fee logs will be replaced with the records saved inside this backup file.
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirmRestore();
              onClose();
            }}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer shadow-xs"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Continue &amp; Restore</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};
