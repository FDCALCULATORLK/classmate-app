import React from 'react';
import {
  Users,
  GraduationCap,
  CalendarCheck,
  CircleDollarSign,
  ArrowRight,
  TrendingUp,
  Clock,
  UserPlus,
  CheckCircle,
} from 'lucide-react';
import { Student, TuitionClass, FeePayment, TeacherProfile } from '../types';
import { formatLKR } from '../data/mockData';

interface DashboardViewProps {
  teacher: TeacherProfile;
  students: Student[];
  classes: TuitionClass[];
  fees: FeePayment[];
  onNavigateToClass: (classId: string) => void;
  onOpenAddStudent: () => void;
  onNavigateTab: (tab: 'students' | 'classes' | 'attendance' | 'fees') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  teacher,
  students,
  classes,
  fees,
  onNavigateToClass,
  onOpenAddStudent,
  onNavigateTab,
}) => {
  // Current month (October 2026) fee calculation
  const currentMonth = 'October 2026';
  const currentMonthFees = fees.filter((f) => f.month === currentMonth);

  const collectedFees = currentMonthFees
    .filter((f) => f.status === 'paid')
    .reduce((sum, f) => sum + f.amount, 0);

  const outstandingFees = currentMonthFees
    .filter((f) => f.status === 'unpaid')
    .reduce((sum, f) => sum + f.amount, 0);

  const totalExpected = collectedFees + outstandingFees;
  const collectionPercentage = totalExpected > 0 ? Math.round((collectedFees / totalExpected) * 100) : 0;

  // Average attendance rate across all students
  const totalPresents = students.reduce((sum, s) => sum + s.attendancePresent, 0);
  const totalAbsents = students.reduce((sum, s) => sum + s.attendanceAbsent, 0);
  const totalClassesRecorded = totalPresents + totalAbsents;
  const overallAttendance =
    totalClassesRecorded > 0 ? Math.round((totalPresents / totalClassesRecorded) * 100) : 92;

  // Today's classes (Monday mock classes or schedule)
  // Give Grade 10 & Grade 11 as today's schedule
  const todayClasses = classes.slice(0, 2);

  return (
    <div className="space-y-6">
      {/* Top Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
            Good morning, {teacher.name.split(' ')[0]} <span role="img" aria-label="wave">👋</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Here's what's happening with your classes today.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAddStudent}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('attendance')}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Take Attendance</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Students */}
        <div
          onClick={() => onNavigateTab('students')}
          className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Students
            </span>
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {students.length}
            </span>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <span>Across {classes.length} active classes</span>
            </p>
          </div>
        </div>

        {/* Classes */}
        <div
          onClick={() => onNavigateTab('classes')}
          className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Classes
            </span>
            <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {classes.length}
            </span>
            <p className="text-[11px] text-slate-400 mt-1">
              Active weekly batches
            </p>
          </div>
        </div>

        {/* Attendance */}
        <div
          onClick={() => onNavigateTab('attendance')}
          className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Attendance
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {overallAttendance}%
            </span>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1 font-medium">
              <TrendingUp className="w-3 h-3" /> Average student turnout
            </p>
          </div>
        </div>

        {/* Outstanding Fees */}
        <div
          onClick={() => onNavigateTab('fees')}
          className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Outstanding Fees
            </span>
            <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
              <CircleDollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl sm:text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              {formatLKR(outstandingFees)}
            </span>
            <p className="text-[11px] text-slate-400 mt-1">
              Due for {currentMonth.split(' ')[0]}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split: Fees This Month & Today's Classes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fees This Month Box (1 column) */}
        <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Fees This Month
                </h3>
                <span className="text-xs text-slate-400">{currentMonth}</span>
              </div>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {collectionPercentage}%
              </span>
            </div>

            {/* Progress bar */}
            <div className="mt-4">
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${collectionPercentage}%` }}
                />
              </div>
            </div>

            {/* Collected vs Outstanding Breakdown */}
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Collected</p>
                    <p className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {formatLKR(collectedFees)}
                    </p>
                  </div>
                </div>
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Outstanding</p>
                    <p className="text-base font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                      {formatLKR(outstandingFees)}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-rose-500">
                  {currentMonthFees.filter((f) => f.status === 'unpaid').length} Pending
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={() => onNavigateTab('fees')}
              className="w-full py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Manage Fee Collection</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Today's Classes (2 columns) */}
        <div className="lg:col-span-2 p-5 sm:p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Today's Classes
              </h3>
              <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Scheduled for today
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {todayClasses.map((cls) => {
                const enrolled = students.filter((s) => s.classId === cls.id).length;
                return (
                  <div
                    key={cls.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                        <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm sm:text-base">
                          {cls.name}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>{cls.time.split(' - ')[0]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{enrolled} enrolled students</span>
                        {cls.roomOrLocation && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{cls.roomOrLocation}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => onNavigateToClass(cls.id)}
                        className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                      >
                        View Class
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Showing next scheduled classes for the day
            </span>
            <button
              onClick={() => onNavigateTab('classes')}
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>View All Classes ({classes.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
