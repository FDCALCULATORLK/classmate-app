import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Check,
  X,
  Save,
  CheckCheck,
  XCircle,
} from 'lucide-react';
import { TuitionClass, Student, AttendanceRecord } from '../types';

interface AttendanceViewProps {
  classes: TuitionClass[];
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  onSaveAttendance: (record: AttendanceRecord) => void;
  initialClassId?: string;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  classes,
  students,
  attendanceRecords,
  onSaveAttendance,
  initialClassId,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(
    initialClassId || classes[0]?.id || ''
  );

  useEffect(() => {
    if (initialClassId && classes.some((c) => c.id === initialClassId)) {
      setSelectedClassId(initialClassId);
    } else if (classes.length > 0 && !classes.some((c) => c.id === selectedClassId)) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, initialClassId, selectedClassId]);

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Student attendance status mapping for current class & date
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'present' | 'absent'>>({});

  // Filter students belonging to this class
  const classStudents = students.filter((s) => s.classId === selectedClassId);

  // Initialize or load existing records when class or date changes
  useEffect(() => {
    const existing = attendanceRecords.find(
      (r) => r.classId === selectedClassId && r.date === selectedDate
    );

    const initialMap: Record<string, 'present' | 'absent'> = {};
    classStudents.forEach((student) => {
      if (existing && existing.records[student.id]) {
        initialMap[student.id] = existing.records[student.id];
      } else {
        // Default to present for beginner convenience
        initialMap[student.id] = 'present';
      }
    });

    setAttendanceMap(initialMap);
  }, [selectedClassId, selectedDate, students]);

  // Handle toggling individual student
  const handleToggle = (studentId: string, status: 'present' | 'absent') => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  // Helper: Mark all present
  const handleMarkAllPresent = () => {
    const updated: Record<string, 'present' | 'absent'> = {};
    classStudents.forEach((s) => {
      updated[s.id] = 'present';
    });
    setAttendanceMap(updated);
  };

  // Helper: Mark all absent
  const handleMarkAllAbsent = () => {
    const updated: Record<string, 'present' | 'absent'> = {};
    classStudents.forEach((s) => {
      updated[s.id] = 'absent';
    });
    setAttendanceMap(updated);
  };

  // Calculation of present & absent counts
  const presentCount = Object.values(attendanceMap).filter((status) => status === 'present').length;
  const absentCount = classStudents.length - presentCount;
  const attendancePercentage =
    classStudents.length > 0 ? Math.round((presentCount / classStudents.length) * 100) : 0;

  // Handle Save
  const handleSave = () => {
    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      date: selectedDate,
      classId: selectedClassId,
      records: attendanceMap,
    };
    onSaveAttendance(newRecord);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Attendance
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Record and log student roll calls for your tuition sessions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>Save Attendance</span>
        </button>
      </div>

      {/* Class & Date Selector Card */}
      <div className="p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Select Class */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Select Class
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.day})
                </option>
              ))}
            </select>
          </div>

          {/* Select Date */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-white"
            />
          </div>

          {/* Batch Actions */}
          <div className="sm:col-span-2 lg:col-span-1 flex flex-col justify-end">
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Quick Actions
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleMarkAllPresent}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900 transition-colors cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark All Present</span>
              </button>
              <button
                type="button"
                onClick={handleMarkAllAbsent}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Mark All Absent</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <span className="text-xs text-slate-400 block font-medium">Present</span>
          <span className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {presentCount}
          </span>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <span className="text-xs text-slate-400 block font-medium">Absent</span>
          <span className="text-xl sm:text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
            {absentCount}
          </span>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-center">
          <span className="text-xs text-slate-400 block font-medium">Attendance Rate</span>
          <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {attendancePercentage}%
          </span>
        </div>
      </div>

      {/* Students Attendance List */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Student Roll Call ({classStudents.length} Students)
          </h3>
          <span className="text-xs text-slate-400">
            Date: {selectedDate}
          </span>
        </div>

        {classStudents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              No students enrolled in this class yet.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {classStudents.map((student, index) => {
              const status = attendanceMap[student.id] || 'present';
              const isPresent = status === 'present';

              return (
                <div
                  key={student.id}
                  className="p-3.5 sm:p-4 flex items-center justify-between hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 w-5 tabular-nums">
                      {index + 1}.
                    </span>
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs shrink-0">
                      {student.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                        {student.name}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Parent: {student.parentName}
                      </p>
                    </div>
                  </div>

                  {/* Toggle Controls */}
                  <div className="flex items-center gap-1 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggle(student.id, 'present')}
                      className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                        isPresent
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                      aria-pressed={isPresent}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Present</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggle(student.id, 'absent')}
                      className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                        !isPresent
                          ? 'bg-rose-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                      aria-pressed={!isPresent}
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Absent</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Save Action */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Make sure to click save to record today's attendance.
          </span>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Save Attendance</span>
          </button>
        </div>
      </div>
    </div>
  );
};
