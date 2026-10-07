import React, { useState, useMemo, useEffect } from 'react';
import {
  CircleDollarSign,
  Search,
  CheckCircle2,
  Clock,
  Check,
  TrendingUp,
  Receipt,
} from 'lucide-react';
import { Student, TuitionClass, FeePayment } from '../types';
import { formatLKR, AVAILABLE_MONTHS } from '../data/mockData';

interface FeesViewProps {
  fees: FeePayment[];
  students: Student[];
  classes: TuitionClass[];
  onMarkFeeAsPaid: (feeId: string) => void;
  onMarkFeeAsUnpaid: (feeId: string) => void;
}

export const FeesView: React.FC<FeesViewProps> = ({
  fees,
  students,
  classes,
  onMarkFeeAsPaid,
  onMarkFeeAsUnpaid,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('October 2026');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'unpaid'>('all');

  useEffect(() => {
    if (selectedClassId !== 'all' && !classes.some((c) => c.id === selectedClassId)) {
      setSelectedClassId('all');
    }
  }, [classes, selectedClassId]);

  // Filter fees for the active month
  const monthFees = useMemo(() => {
    return fees.filter((f) => f.month === selectedMonth);
  }, [fees, selectedMonth]);

  // Summary Metrics calculations
  const expectedTotal = useMemo(() => {
    return monthFees.reduce((acc, curr) => acc + curr.amount, 0);
  }, [monthFees]);

  const collectedTotal = useMemo(() => {
    return monthFees
      .filter((f) => f.status === 'paid')
      .reduce((acc, curr) => acc + curr.amount, 0);
  }, [monthFees]);

  const outstandingTotal = useMemo(() => {
    return monthFees
      .filter((f) => f.status === 'unpaid')
      .reduce((acc, curr) => acc + curr.amount, 0);
  }, [monthFees]);

  const collectionRate = expectedTotal > 0 ? Math.round((collectedTotal / expectedTotal) * 100) : 0;

  // Filtered rows for the table
  const filteredFees = useMemo(() => {
    return monthFees.filter((fee) => {
      const student = students.find((s) => s.id === fee.studentId);
      if (!student) return false;

      const matchesSearch =
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.phone.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesClass = selectedClassId === 'all' || student.classId === selectedClassId;

      const matchesStatus = statusFilter === 'all' || fee.status === statusFilter;

      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [monthFees, students, searchTerm, selectedClassId, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Fees
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Track your monthly student payments and dues.
          </p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Month:
          </span>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
          >
            {AVAILABLE_MONTHS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Expected */}
        <div className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
            Expected Total
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {formatLKR(expectedTotal)}
            </span>
            <span className="text-xs text-slate-400">
              {monthFees.length} students
            </span>
          </div>
        </div>

        {/* Collected */}
        <div className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
            Collected
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {formatLKR(collectedTotal)}
            </span>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> {collectionRate}%
            </span>
          </div>
        </div>

        {/* Outstanding */}
        <div className="p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
            Outstanding
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
              {formatLKR(outstandingTotal)}
            </span>
            <span className="text-xs text-rose-500 font-medium">
              {monthFees.filter((f) => f.status === 'unpaid').length} pending
            </span>
          </div>
        </div>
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
              placeholder="Search student by name or parent..."
              className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
            />
          </div>

          {/* Class Filter */}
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

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'paid' | 'unpaid')}
            className="px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
          <span>
            Showing <strong className="text-slate-800 dark:text-slate-200">{filteredFees.length}</strong> records for {selectedMonth}
          </span>
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline cursor-pointer"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      {/* Fee Table */}
      {filteredFees.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No fee records found for the selected filters.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                {filteredFees.map((fee) => {
                  const student = students.find((s) => s.id === fee.studentId);
                  const tuitionClass = classes.find((c) => c.id === fee.classId);
                  if (!student) return null;

                  const isPaid = fee.status === 'paid';

                  return (
                    <tr
                      key={fee.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Student */}
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                            {student.name.split(' ').map((n) => n[0]).join('')}
                          </div>
                          <div>
                            <span className="block font-medium">
                              {student.name}
                            </span>
                            <span className="text-[11px] text-slate-400 font-normal">
                              Parent: {student.parentName}
                            </span>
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

                      {/* Amount */}
                      <td className="py-3.5 px-4 text-right font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {formatLKR(fee.amount)}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            isPaid
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                          }`}
                        >
                          {isPaid ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Paid</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3" />
                              <span>Unpaid</span>
                            </>
                          )}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right">
                        {isPaid ? (
                          <div className="inline-flex items-center gap-2">
                            <span className="text-[11px] text-slate-400 flex items-center gap-1">
                              <Receipt className="w-3 h-3 text-emerald-500" />
                              {fee.receiptNumber || 'Recorded'}
                            </span>
                            <button
                              type="button"
                              onClick={() => onMarkFeeAsUnpaid(fee.id)}
                              className="text-[10px] text-slate-400 hover:text-rose-500 underline transition-colors cursor-pointer"
                              title="Mark back to unpaid if recorded by mistake"
                            >
                              Undo
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onMarkFeeAsPaid(fee.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Mark as Paid</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
