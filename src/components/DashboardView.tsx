import React, { useMemo } from 'react';
import { ChartConfiguration } from 'chart.js/auto';
import { ArrowRight, CheckCircle2, Eye, Plus, XCircle } from 'lucide-react';
import {
  ClassAnalytics,
  PageView,
  StudentRecord,
  TOTAL_MAX_MARKS,
} from '../types/student';
import { ChartCanvas } from './ChartCanvas';

interface DashboardViewProps {
  students: StudentRecord[];
  analytics: ClassAnalytics;
  darkMode: boolean;
  onNavigate: (page: PageView) => void;
  onViewDetails: (studentId: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  students,
  analytics,
  darkMode,
  onNavigate,
  onViewDetails,
}) => {
  const recentStudents = students.slice(0, 6);
  const textColor = darkMode ? '#CBD5E1' : '#475569';
  const gridColor = darkMode ? 'rgba(148, 163, 184, 0.14)' : '#E2E8F0';

  const gradeDoughnutConfig = useMemo<ChartConfiguration<'doughnut'>>(
    () => ({
      type: 'doughnut',
      data: {
        labels: analytics.grade_distribution.map((g) => `Grade ${g.grade}`),
        datasets: [
          {
            data: analytics.grade_distribution.map((g) => g.count),
            backgroundColor: ['#172554', '#3730A3', '#6366F1', '#64748B', '#D97706', '#DC2626'],
            borderColor: darkMode ? '#0F172A' : '#FFFFFF',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              boxWidth: 12,
              padding: 12,
              font: { size: 11, family: 'Inter, sans-serif' },
            },
          },
        },
      },
    }),
    [analytics.grade_distribution, darkMode, textColor]
  );

  const subjectBarConfig = useMemo<ChartConfiguration<'bar'>>(
    () => ({
      type: 'bar',
      data: {
        labels: analytics.subject_averages.map((s) =>
          s.subject === 'Python Programming' ? 'Python' : s.subject
        ),
        datasets: [
          {
            label: 'Class Average',
            data: analytics.subject_averages.map((s) => s.average),
            backgroundColor: '#6366F1',
            borderRadius: 4,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            grid: { color: gridColor },
            ticks: { color: textColor, font: { size: 11 } },
          },
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 11 } },
          },
        },
      },
    }),
    [analytics.subject_averages, gridColor, textColor]
  );

  const passFailConfig = useMemo<ChartConfiguration<'doughnut'>>(
    () => ({
      type: 'doughnut',
      data: {
        labels: ['Passed', 'Failed'],
        datasets: [
          {
            data: [analytics.passed_count, analytics.failed_count],
            backgroundColor: ['#16A34A', '#DC2626'],
            borderColor: darkMode ? '#0F172A' : '#FFFFFF',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              boxWidth: 12,
              padding: 12,
              font: { size: 11, family: 'Inter, sans-serif' },
            },
          },
        },
      },
    }),
    [analytics.passed_count, analytics.failed_count, darkMode, textColor]
  );

  return (
    <div className="space-y-6">
      {/* Welcome Heading */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
            Academic Performance Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Monitor student results and understand academic performance.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('records')}
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            Student Records
          </button>
          <button
            type="button"
            onClick={() => onNavigate('add-student')}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#172554] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-950 dark:bg-[#6366F1] dark:hover:bg-indigo-500 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Add Student
          </button>
        </div>
      </div>

      {/* Four Statistical Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Students</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#1E293B] dark:text-white tabular-nums">
            {analytics.total_students}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Stored in SQLite database
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Class Average</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#1E293B] dark:text-white tabular-nums">
            {analytics.total_students > 0 ? `${analytics.class_average.toFixed(1)}%` : '0.0%'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Calculated via Python analyzer
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Students Passed</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#16A34A] dark:text-emerald-400 tabular-nums">
            {analytics.passed_count}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analytics.total_students > 0
              ? `${analytics.pass_percentage.toFixed(1)}% pass rate`
              : 'No records yet'}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Students Failed</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#DC2626] dark:text-red-400 tabular-nums">
            {analytics.failed_count}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analytics.total_students > 0
              ? `${analytics.fail_percentage.toFixed(1)}% below criteria`
              : 'No records yet'}
          </p>
        </div>
      </div>

      {/* Three Dashboard Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
              Grade Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Students per grade category (A+ to F)
            </p>
          </div>
          {analytics.total_students === 0 ? (
            <div className="flex h-56 items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              No student data available.
            </div>
          ) : (
            <ChartCanvas
              config={gradeDoughnutConfig}
              className="h-56 w-full"
              ariaLabel="Grade distribution doughnut chart"
            />
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
              Subject Performance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Average class marks per subject (out of 100)
            </p>
          </div>
          {analytics.total_students === 0 ? (
            <div className="flex h-56 items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              No student data available.
            </div>
          ) : (
            <ChartCanvas
              config={subjectBarConfig}
              className="h-56 w-full"
              ariaLabel="Subject performance bar chart"
            />
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
              Pass vs Fail Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Minimum 35 marks required in every subject
            </p>
          </div>
          {analytics.total_students === 0 ? (
            <div className="flex h-56 items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              No student data available.
            </div>
          ) : (
            <ChartCanvas
              config={passFailConfig}
              className="h-56 w-full"
              ariaLabel="Pass versus fail distribution chart"
            />
          )}
        </section>
      </div>

      {/* Recent Student Activity & Student Performance Table */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 xl:col-span-9">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
                Student Performance Summary
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Recent evaluated student entries from SQLite
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('records')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6366F1] hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 whitespace-nowrap shrink-0"
            >
              View all records
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentStudents.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                No student records found
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Register a student and enter subject marks to begin analyzing academic performance.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('add-student')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#172554] px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-950 dark:bg-[#6366F1]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add First Student
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                    <th className="px-5 py-3">Student Name</th>
                    <th className="px-4 py-3">Register Number</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3 text-right">Total Marks</th>
                    <th className="px-4 py-3 text-right">Average</th>
                    <th className="px-4 py-3 text-center">Grade</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">View Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {recentStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {student.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {student.register_number}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {student.department}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-800 dark:text-slate-200 whitespace-nowrap tabular-nums">
                        {student.total_marks} / {TOTAL_MAX_MARKS}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-800 dark:text-slate-200 whitespace-nowrap tabular-nums">
                        {student.average_marks.toFixed(1)}%
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-900 dark:text-white whitespace-nowrap tabular-nums">
                        {student.grade}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {student.status === 'PASS' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A] dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            PASS
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] dark:text-red-400">
                            <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            FAIL
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewDetails(student.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#6366F1] hover:text-[#6366F1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-400 dark:hover:text-indigo-300 whitespace-nowrap shrink-0"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Student Activity Feed */}
        <section className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 xl:col-span-3">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
              Recent Student Activity
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Latest Python evaluations
            </p>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {recentStudents.length === 0 ? (
              <div className="p-5 text-xs text-slate-500 dark:text-slate-400">
                No recent evaluations recorded.
              </div>
            ) : (
              recentStudents.slice(0, 5).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onViewDetails(s.id)}
                  className="block w-full px-5 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {s.name}
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        s.status === 'PASS'
                          ? 'text-[#16A34A] dark:text-emerald-400'
                          : 'text-[#DC2626] dark:text-red-400'
                      }`}
                    >
                      {s.grade} · {s.status}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="font-mono">{s.register_number}</span> · {s.percentage.toFixed(1)}%
                    avg
                  </p>
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
