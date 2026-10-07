import React from 'react';
import { Modal } from './Modal';
import { Student, TuitionClass, FeePayment } from '../types';
import { formatLKR } from '../data/mockData';
import { User, Phone, BookOpen, CalendarCheck, CheckCircle2, XCircle, Edit3 } from 'lucide-react';

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  classes: TuitionClass[];
  fees: FeePayment[];
  onOpenEdit: (student: Student) => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  isOpen,
  onClose,
  student,
  classes,
  fees,
  onOpenEdit,
}) => {
  if (!student) return null;

  const tuitionClass = classes.find((c) => c.id === student.classId);
  const totalClasses = student.attendancePresent + student.attendanceAbsent;
  const attendanceRate = totalClasses > 0 ? Math.round((student.attendancePresent / totalClasses) * 100) : 100;

  // Student's fee history
  const studentFees = fees.filter((f) => f.studentId === student.id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={student.name}
      description="Student Profile & Performance Record"
      maxWidth="lg"
    >
      <div className="space-y-5">
        {/* Header summary badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-bold text-base shadow-xs">
              {student.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                  {student.name}
                </h3>
                {student.studentId && (
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                    ID: {student.studentId}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enrolled in {tuitionClass?.name || 'Class'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenEdit(student);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer shadow-xs"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Student</span>
          </button>
        </div>

        {/* Contact & Enrollment Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Student Details
            </div>
            {student.studentId && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Student ID:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
                  {student.studentId}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Student Phone:
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                {student.phone || 'Not provided'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" /> Class Schedule:
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {tuitionClass ? `${tuitionClass.day} • ${tuitionClass.time.split(' - ')[0]}` : 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Monthly Fee:</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatLKR(student.monthlyFee)}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Parent / Guardian
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Parent Name:
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {student.parentName || 'Not provided'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> Parent Phone:
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                {student.parentPhone || 'Not provided'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Joined Since:</span>
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {student.joinedDate}
              </span>
            </div>
          </div>
        </div>

        {/* Attendance Summary */}
        <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Attendance Record
              </span>
            </div>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {attendanceRate}%
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mb-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${attendanceRate}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              Present: <strong className="text-slate-900 dark:text-slate-200 tabular-nums">{student.attendancePresent}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
              Absent: <strong className="text-slate-900 dark:text-slate-200 tabular-nums">{student.attendanceAbsent}</strong>
            </span>
            <span>
              Total Held: <strong className="text-slate-900 dark:text-slate-200 tabular-nums">{totalClasses}</strong>
            </span>
          </div>
        </div>

        {/* Payment History Section */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Payment History
          </h4>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            {studentFees.length === 0 ? (
              <div className="p-3 text-xs text-slate-400 text-center">
                No payment records logged yet.
              </div>
            ) : (
              studentFees.map((fee) => (
                <div
                  key={fee.id}
                  className="p-3 flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {fee.status === 'paid' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    )}
                    <div>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {fee.month}
                      </span>
                      {fee.receiptNumber && (
                        <span className="text-[11px] text-slate-400 ml-2">
                          #{fee.receiptNumber}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {formatLKR(fee.amount)}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        fee.status === 'paid'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {fee.status === 'paid' ? 'Paid' : 'Unpaid'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Close Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
