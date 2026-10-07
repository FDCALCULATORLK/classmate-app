import React, { useState } from 'react';
import {
  GraduationCap,
  Users,
  Clock,
  CircleDollarSign,
  Plus,
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  MapPin,
  ExternalLink,
  MoreVertical,
  Trash2,
  BookOpen,
} from 'lucide-react';
import { TuitionClass, Student, FeePayment, SubscriptionPlan } from '../types';
import { formatLKR } from '../data/mockData';

interface ClassesViewProps {
  classes: TuitionClass[];
  students: Student[];
  fees: FeePayment[];
  selectedClassId: string | null;
  onSelectClassId: (id: string | null) => void;
  onOpenCreateClass: () => void;
  onSelectStudent: (student: Student) => void;
  onNavigateToAttendance: (classId: string) => void;
  currentPlan: SubscriptionPlan;
  onOpenUpgradeModal: () => void;
  onOpenPlans: () => void;
  onRequestDeleteClass: (targetClass: TuitionClass) => void;
}

export const ClassesView: React.FC<ClassesViewProps> = ({
  classes,
  students,
  fees,
  selectedClassId,
  onSelectClassId,
  onOpenCreateClass,
  onSelectStudent,
  onNavigateToAttendance,
  currentPlan,
  onOpenUpgradeModal,
  onOpenPlans,
  onRequestDeleteClass,
}) => {
  const [activeDetailTab, setActiveDetailTab] = useState<'students' | 'attendance' | 'fees'>('students');
  const [openMenuClassId, setOpenMenuClassId] = useState<string | null>(null);

  const handleCreateClassClick = () => {
    if (currentPlan === 'free' && classes.length >= 2) {
      onOpenUpgradeModal();
    } else {
      onOpenCreateClass();
    }
  };

  // If a class is selected, show the Class Details view
  const activeClass = classes.find((c) => c.id === selectedClassId);

  if (activeClass) {
    const classStudents = students.filter((s) => s.classId === activeClass.id);
    const currentMonth = 'October 2026';
    const classFees = fees.filter((f) => f.classId === activeClass.id && f.month === currentMonth);
    const paidFeesCount = classFees.filter((f) => f.status === 'paid').length;
    const unpaidFeesCount = classFees.filter((f) => f.status === 'unpaid').length;
    const totalCollected = classFees.filter((f) => f.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);

    return (
      <div className="space-y-6">
        {/* Back navigation & Title */}
        <div>
          <button
            type="button"
            onClick={() => onSelectClassId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Classes</span>
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-900 dark:text-white">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                    {activeClass.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <span>{activeClass.subject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeClass.grade}</span>
                    {activeClass.roomOrLocation && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {activeClass.roomOrLocation}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-4 border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-800 pt-3 sm:pt-0 sm:pl-6 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Enrolled</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {classStudents.length} Students
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Schedule</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {activeClass.day} {activeClass.time.split(' - ')[0]}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Fee / Month</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {formatLKR(activeClass.monthlyFee)}
                </span>
              </div>

              <div className="pl-2 border-l border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onRequestDeleteClass(activeClass)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Class</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="border-b border-slate-200 dark:border-slate-800">
          <nav className="flex space-x-6 text-xs sm:text-sm font-medium">
            <button
              onClick={() => setActiveDetailTab('students')}
              className={`pb-3 border-b-2 transition-colors cursor-pointer ${
                activeDetailTab === 'students'
                  ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Students ({classStudents.length})
            </button>
            <button
              onClick={() => setActiveDetailTab('attendance')}
              className={`pb-3 border-b-2 transition-colors cursor-pointer ${
                activeDetailTab === 'attendance'
                  ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Attendance Records
            </button>
            <button
              onClick={() => setActiveDetailTab('fees')}
              className={`pb-3 border-b-2 transition-colors cursor-pointer ${
                activeDetailTab === 'fees'
                  ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Fee Status ({currentMonth})
            </button>
          </nav>
        </div>

        {/* Tab 1: Students Enrolled */}
        {activeDetailTab === 'students' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Roster for {activeClass.name}</span>
              <span>{classStudents.length} Students</span>
            </div>

            {classStudents.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  No students currently enrolled in this class.
                </p>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {classStudents.map((student) => (
                    <div
                      key={student.id}
                      onClick={() => onSelectStudent(student)}
                      className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                          {student.name.split(' ').map((n) => n[0]).join('')}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                              {student.name}
                            </h4>
                            {student.studentId && (
                              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                ID: {student.studentId}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400">
                            {student.parentName ? `Parent: ${student.parentName}` : ''}
                            {student.parentPhone ? ` (${student.parentPhone})` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                          {formatLKR(student.monthlyFee)}
                        </span>
                        <ExternalLink className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Attendance Overview */}
        {activeDetailTab === 'attendance' && (
          <div className="p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Class Attendance
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Daily roll call and presence logs for {activeClass.name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigateToAttendance(activeClass.id)}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer shadow-xs"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Take Attendance for this Class</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-400 block">Class Average</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">94%</span>
              </div>
              <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40">
                <span className="text-xs text-emerald-700 dark:text-emerald-400 block">Typical Present</span>
                <span className="text-2xl font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                  {Math.max(1, classStudents.length - 1)} Students
                </span>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-400 block">Total Sessions</span>
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">24 Held</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Fees Breakdown */}
        {activeDetailTab === 'fees' && (
          <div className="p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Fee Collection Status ({currentMonth})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Payments received from enrolled students
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900">
                <span className="text-xs text-emerald-700 dark:text-emerald-400 block">Collected</span>
                <span className="text-xl font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                  {formatLKR(totalCollected)}
                </span>
                <span className="text-[11px] text-emerald-600 block mt-1">
                  {paidFeesCount} students paid
                </span>
              </div>

              <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900">
                <span className="text-xs text-rose-700 dark:text-rose-400 block">Outstanding</span>
                <span className="text-xl font-bold text-rose-800 dark:text-rose-300 tabular-nums">
                  {formatLKR(unpaidFeesCount * activeClass.monthlyFee)}
                </span>
                <span className="text-[11px] text-rose-600 block mt-1">
                  {unpaidFeesCount} pending payments
                </span>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-400 block">Total Expected</span>
                <span className="text-xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                  {formatLKR(classStudents.length * activeClass.monthlyFee)}
                </span>
                <span className="text-[11px] text-slate-400 block mt-1">
                  Rate: {classStudents.length > 0 ? Math.round((paidFeesCount / classStudents.length) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Otherwise, show the grid of all classes
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            My Classes
          </h2>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            <span>Manage your tuition classes.</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {currentPlan === 'free' ? (
                <>
                  Free Plan: <strong className="text-slate-900 dark:text-white tabular-nums">{classes.length} / 2</strong> used
                  {classes.length >= 2 && (
                    <button
                      type="button"
                      onClick={onOpenPlans}
                      className="ml-2 text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                    >
                      Upgrade
                    </button>
                  )}
                </>
              ) : (
                <>
                  Pro Plan: <strong className="text-slate-900 dark:text-white tabular-nums">{classes.length}</strong> classes (Unlimited)
                </>
              )}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCreateClassClick}
          className="flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create Class</span>
        </button>
      </div>

      {/* Grid of Class Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {classes.map((cls) => {
          const studentCount = students.filter((s) => s.classId === cls.id).length;

          return (
            <div
              key={cls.id}
              className="p-5 sm:p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Header line */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {cls.subject} · {cls.grade}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {cls.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      <span className="tabular-nums">{studentCount} Students</span>
                    </div>

                    {/* Three-dot options menu */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuClassId(openMenuClassId === cls.id ? null : cls.id);
                        }}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        aria-label="Class options"
                        title="Class options"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {openMenuClassId === cls.id && (
                        <>
                          <div
                            className="fixed inset-0 z-10"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuClassId(null);
                            }}
                          />
                          <div
                            className="absolute right-0 top-full mt-1 w-36 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-20 animate-in fade-in zoom-in-95 duration-100"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuClassId(null);
                                onSelectClassId(cls.id);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-left font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60 flex items-center gap-2 cursor-pointer"
                            >
                              <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                              <span>Open Class</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuClassId(null);
                                onRequestDeleteClass(cls);
                              }}
                              className="w-full px-3 py-1.5 text-xs text-left font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 cursor-pointer border-t border-slate-100 dark:border-slate-700/60"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                              <span>Delete Class</span>
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Details list */}
                <div className="mt-5 space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      <strong className="text-slate-800 dark:text-slate-200 font-semibold">{cls.day}</strong>{' '}
                      at {cls.time}
                    </span>
                  </div>

                  {cls.roomOrLocation && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{cls.roomOrLocation}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <CircleDollarSign className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      Monthly Fee:{' '}
                      <strong className="text-slate-900 dark:text-slate-100 font-bold tabular-nums">
                        {formatLKR(cls.monthlyFee)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Weekly Batch Schedule
                </span>
                <button
                  type="button"
                  onClick={() => onSelectClassId(cls.id)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer shadow-xs"
                >
                  Open Class
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
