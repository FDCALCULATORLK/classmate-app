import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { AlertTriangle, Trash2, ArrowRight } from 'lucide-react';
import { TuitionClass } from '../types';

interface DeleteClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetClass: TuitionClass | null;
  enrolledStudentsCount: number;
  recordsCount: number;
  onConfirmDelete: (classId: string) => void;
}

export const DeleteClassModal: React.FC<DeleteClassModalProps> = ({
  isOpen,
  onClose,
  targetClass,
  enrolledStudentsCount,
  recordsCount,
  onConfirmDelete,
}) => {
  // Step 1: Warning (if class has students/records), Step 2: Final Confirmation
  const hasAssociatedData = enrolledStudentsCount > 0 || recordsCount > 0;
  const [step, setStep] = useState<1 | 2>(1);

  // Reset step whenever modal opens for a new target
  useEffect(() => {
    if (isOpen) {
      setStep(hasAssociatedData ? 1 : 2);
    }
  }, [isOpen, hasAssociatedData, targetClass?.id]);

  if (!targetClass) return null;

  const handleProceed = () => {
    setStep(2);
  };

  const handleFinalDelete = () => {
    onConfirmDelete(targetClass.id);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={step === 1 ? 'Class Contains Active Records' : 'Delete this class?'}
      maxWidth="md"
    >
      <div className="space-y-4">
        {step === 1 ? (
          // Step 1: Warning about associated students/records
          <>
            <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-200">
                  Associated Records Detected
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
                  This class contains <strong className="font-bold">{enrolledStudentsCount} students</strong> and associated attendance/fee records. Deleting the class may remove its associated records.
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg text-xs text-slate-600 dark:text-slate-400 space-y-1.5 border border-slate-100 dark:border-slate-800">
              <div className="flex justify-between">
                <span>Class Name:</span>
                <strong className="text-slate-900 dark:text-slate-200">{targetClass.name}</strong>
              </div>
              <div className="flex justify-between">
                <span>Enrolled Students:</span>
                <span className="font-medium text-slate-900 dark:text-slate-200 tabular-nums">{enrolledStudentsCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Attendance &amp; Fee Logs:</span>
                <span className="font-medium text-slate-900 dark:text-slate-200 tabular-nums">{recordsCount} records</span>
              </div>
              <div className="pt-1 border-t border-slate-200 dark:border-slate-700 text-[11px] text-slate-500">
                Notice: Students and records belonging to other classes will not be affected.
              </div>
            </div>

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
                onClick={handleProceed}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer shadow-xs"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </>
        ) : (
          // Step 2: Final Destructive Confirmation
          <>
            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60">
              <Trash2 className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-semibold text-rose-900 dark:text-rose-200">
                  Confirm Deletion of &quot;{targetClass.name}&quot;
                </p>
                <p className="text-xs text-rose-700 dark:text-rose-300 leading-relaxed">
                  This will remove the class from your ClassMate account. This action cannot be undone.
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Once deleted, your active class count will be updated immediately. If you are on the Free Plan, this will free up a class quota slot.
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
                onClick={handleFinalDelete}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Class</span>
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
