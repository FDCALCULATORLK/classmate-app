import React, { useState, useMemo } from 'react';
import { Search, UserPlus, Phone, Filter } from 'lucide-react';
import { Student, TuitionClass, FeePayment } from '../types';
import { formatLKR } from '../data/mockData';

interface StudentsViewProps {
  students: Student[];
  classes: TuitionClass[];
  fees: FeePayment[];
  onSelectStudent: (student: Student) => void;
  onOpenAddStudent: () => void;
}

export const StudentsView: React.FC<StudentsViewProps> = ({
  students,
  classes,
  fees,
  onSelectStudent,
  onOpenAddStudent,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'paid' | 'unpaid'>('all');

  const currentMonth = 'October 2026';

  // Map to get latest month payment status
  const currentMonthStatusMap = useMemo(() => {
    const map = new Map<string, 'paid' | 'unpaid'>();
    fees
      .filter((f) => f.month === currentMonth)
      .forEach((f) => {
        map.set(f.studentId, f.status);
      });
    return map;
  }, [fees, currentMonth]);

  // Filter students based on search and filters
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (student.studentId && student.studentId.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (student.parentName && student.parentName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (student.phone && student.phone.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (student.parentPhone && student.parentPhone.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesClass = selectedClassId === 'all' || student.classId === selectedClassId;

      const paymentStatus = currentMonthStatusMap.get(student.id) || 'unpaid';
      const matchesPayment =
        paymentFilter === 'all' || paymentStatus === paymentFilter;

      return matchesSearch && matchesClass && matchesPayment;
    });
  }, [students, searchTerm, selectedClassId, paymentFilter, currentMonthStatusMap]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Students
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your students and their information.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddStudent}
          className="flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Add Student</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by student name, parent, or phone..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white transition-all"
            />
          </div>

          {/* Class Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0 hidden sm:inline" />
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
            >
              <option value="all">All Classes ({classes.length})</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Payment Filter */}
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value as 'all' | 'paid' | 'unpaid')}
              className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>
        </div>

        {/* Count indicator */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
          <span>
            Showing <strong className="text-slate-900 dark:text-slate-200">{filteredStudents.length}</strong> of{' '}
            <strong className="text-slate-900 dark:text-slate-200">{students.length}</strong> students
          </span>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer"
            >
              Clear search
            </button>
          )}
        </div>
      </div>

      {/* Student List View */}
      {filteredStudents.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No students found matching your search</p>
          <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or add a new student.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Class</th>
                    <th className="py-3 px-4">Parent Details</th>
                    <th className="py-3 px-4 text-right">Monthly Fee</th>
                    <th className="py-3 px-4 text-center">Payment Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                  {filteredStudents.map((student) => {
                    const tuitionClass = classes.find((c) => c.id === student.classId);
                    const paymentStatus = currentMonthStatusMap.get(student.id) || 'unpaid';

                    return (
                      <tr
                        key={student.id}
                        onClick={() => onSelectStudent(student)}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                      >
                        {/* Student Name */}
                        <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                              {student.name
                                .split(' ')
                                .map((n) => n[0])
                                .join('')}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="block font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                  {student.name}
                                </span>
                                {student.studentId && (
                                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                    ID: {student.studentId}
                                  </span>
                                )}
                              </div>
                              {student.phone ? (
                                <span className="text-[11px] text-slate-400 font-normal">
                                  {student.phone}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </td>

                        {/* Class */}
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                          <span className="font-medium text-xs block">
                            {tuitionClass?.name || 'Class'}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {tuitionClass?.day}
                          </span>
                        </td>

                        {/* Parent Details */}
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                          {student.parentName ? (
                            <span className="font-medium text-xs block">
                              Parent: {student.parentName}
                            </span>
                          ) : null}
                          {student.parentPhone ? (
                            <span className="text-[11px] text-slate-400 font-normal flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-400" />
                              {student.parentPhone}
                            </span>
                          ) : null}
                          {!student.parentName && !student.parentPhone && (
                            <span className="text-[11px] text-slate-400 italic">No parent info</span>
                          )}
                        </td>

                        {/* Monthly Fee */}
                        <td className="py-3.5 px-4 text-right font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                          {formatLKR(student.monthlyFee)}
                        </td>

                        {/* Payment Status */}
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              paymentStatus === 'paid'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                            }`}
                          >
                            {paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                          </span>
                        </td>

                        {/* Action */}
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectStudent(student);
                            }}
                            className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
                          >
                            Profile
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredStudents.map((student) => {
              const tuitionClass = classes.find((c) => c.id === student.classId);
              const paymentStatus = currentMonthStatusMap.get(student.id) || 'unpaid';

              return (
                <div
                  key={student.id}
                  onClick={() => onSelectStudent(student)}
                  className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                        {student.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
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
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {tuitionClass?.name || 'Class'}
                          {student.phone ? ` • ${student.phone}` : ''}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                        paymentStatus === 'paid'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                      }`}
                    >
                      {paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Parent</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {student.parentName}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block text-[11px]">Monthly Fee</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {formatLKR(student.monthlyFee)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
