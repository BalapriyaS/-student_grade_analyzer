import React, { useMemo } from 'react';
import { ChartConfiguration } from 'chart.js/auto';
import { Award, TrendingDown, UserPlus } from 'lucide-react';
import { ClassAnalytics, PageView, TOTAL_MAX_MARKS } from '../types/student';
import { ChartCanvas } from './ChartCanvas';

interface AnalyticsViewProps {
  analytics: ClassAnalytics;
  darkMode: boolean;
  onNavigate: (page: PageView) => void;
  onViewDetails: (studentId: number) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  analytics,
  darkMode,
  onNavigate,
  onViewDetails,
}) => {
  const textColor = darkMode ? '#CBD5E1' : '#475569';
  const gridColor = darkMode ? 'rgba(148, 163, 184, 0.14)' : '#E2E8F0';

  const gradeConfig = useMemo<ChartConfiguration<'bar'>>(
    () => ({
      type: 'bar',
      data: {
        labels: analytics.grade_distribution.map((g) => `Grade ${g.grade}`),
        datasets: [
          {
            label: 'Students',
            data: analytics.grade_distribution.map((g) => g.count),
            backgroundColor: ['#172554', '#3730A3', '#6366F1', '#64748B', '#D97706', '#DC2626'],
            borderRadius: 4,
            maxBarThickness: 40,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: { stepSize: 1, color: textColor },
          },
          x: {
            grid: { display: false },
            ticks: { color: textColor },
          },
        },
      },
    }),
    [analytics.grade_distribution, gridColor, textColor]
  );

  const subjectConfig = useMemo<ChartConfiguration<'bar'>>(
    () => ({
      type: 'bar',
      data: {
        labels: analytics.subject_averages.map((s) =>
          s.subject === 'Python Programming' ? 'Python' : s.subject
        ),
        datasets: [
          {
            label: 'Average Marks',
            data: analytics.subject_averages.map((s) => s.average),
            backgroundColor: '#172554',
            borderRadius: 4,
            maxBarThickness: 26,
          },
          {
            label: 'Highest Marks',
            data: analytics.subject_averages.map((s) => s.highest),
            backgroundColor: '#6366F1',
            borderRadius: 4,
            maxBarThickness: 26,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, boxWidth: 12, font: { size: 11 } },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            grid: { color: gridColor },
            ticks: { color: textColor },
          },
          x: {
            grid: { display: false },
            ticks: { color: textColor },
          },
        },
      },
    }),
    [analytics.subject_averages, gridColor, textColor]
  );

  const comparisonConfig = useMemo<ChartConfiguration<'bar'>>(
    () => ({
      type: 'bar',
      data: {
        labels: analytics.student_comparison.map((s) => s.name.split(' ')[0]),
        datasets: [
          {
            label: 'Average %',
            data: analytics.student_comparison.map((s) => s.percentage),
            backgroundColor: analytics.student_comparison.map((s) =>
              s.status === 'PASS' ? '#6366F1' : '#DC2626'
            ),
            borderRadius: 4,
            maxBarThickness: 28,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            grid: { color: gridColor },
            ticks: { color: textColor },
          },
          x: {
            grid: { display: false },
            ticks: { color: textColor },
          },
        },
      },
    }),
    [analytics.student_comparison, gridColor, textColor]
  );

  const passFailConfig = useMemo<ChartConfiguration<'doughnut'>>(
    () => ({
      type: 'doughnut',
      data: {
        labels: [
          `Passed (${analytics.pass_percentage}%)`,
          `Failed (${analytics.fail_percentage}%)`,
        ],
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
            labels: { color: textColor, boxWidth: 12, font: { size: 11 } },
          },
        },
      },
    }),
    [
      analytics.fail_percentage,
      analytics.failed_count,
      analytics.pass_percentage,
      analytics.passed_count,
      darkMode,
      textColor,
    ]
  );

  if (analytics.total_students === 0) {
    return (
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
          <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
            Performance Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Real-time statistical visualizations computed in Python from SQLite.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-medium text-slate-900 dark:text-slate-100">
            No student records available for analytics
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Register students to compute real class averages, extremes, and Chart.js visualizations.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('add-student')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#172554] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-950 dark:bg-[#6366F1]"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Add Student
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
          Performance Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Cohort metrics and visualizations derived dynamically from {analytics.total_students}{' '}
          SQLite student records.
        </p>
      </div>

      {/* 5 Summary Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Overall Class Average
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#1E293B] dark:text-white tabular-nums">
            {analytics.class_average.toFixed(2)}%
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Passed Students
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#16A34A] dark:text-emerald-400 tabular-nums">
            {analytics.passed_count}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Failed Students
          </p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#DC2626] dark:text-red-400 tabular-nums">
            {analytics.failed_count}
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pass Percentage</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#16A34A] dark:text-emerald-400 tabular-nums">
            {analytics.pass_percentage.toFixed(1)}%
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Fail Percentage</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#DC2626] dark:text-red-400 tabular-nums">
            {analytics.fail_percentage.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Highest & Lowest Scoring Student */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {analytics.highest_student && (
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#6366F1] dark:text-indigo-400">
                  <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Highest-Scoring Student
                </div>
                <h2 className="mt-1.5 text-lg font-semibold text-[#1E293B] dark:text-white">
                  {analytics.highest_student.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono">{analytics.highest_student.register_number}</span> ·{' '}
                  {analytics.highest_student.department}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-2xl font-semibold text-[#1E293B] dark:text-white tabular-nums">
                  {analytics.highest_student.percentage.toFixed(1)}%
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {analytics.highest_student.total_marks} / {TOTAL_MAX_MARKS} · Grade{' '}
                  {analytics.highest_student.grade}
                </p>
              </div>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onViewDetails(analytics.highest_student!.id)}
                className="text-xs font-medium text-[#6366F1] hover:underline dark:text-indigo-400"
              >
                View detailed report →
              </button>
            </div>
          </div>
        )}

        {analytics.lowest_student && (
          <div className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                  <TrendingDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Lowest-Scoring Student
                </div>
                <h2 className="mt-1.5 text-lg font-semibold text-[#1E293B] dark:text-white">
                  {analytics.lowest_student.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono">{analytics.lowest_student.register_number}</span> ·{' '}
                  {analytics.lowest_student.department}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-2xl font-semibold text-[#1E293B] dark:text-white tabular-nums">
                  {analytics.lowest_student.percentage.toFixed(1)}%
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {analytics.lowest_student.total_marks} / {TOTAL_MAX_MARKS} · Grade{' '}
                  {analytics.lowest_student.grade}
                </p>
              </div>
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onViewDetails(analytics.lowest_student!.id)}
                className="text-xs font-medium text-[#6366F1] hover:underline dark:text-indigo-400"
              >
                View detailed report →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4 Chart.js Visualizations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3">
            <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
              1. Grade Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Count of students across grade bands
            </p>
          </div>
          <ChartCanvas
            config={gradeConfig}
            className="h-64 w-full"
            ariaLabel="Grade distribution bar chart"
          />
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3">
            <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
              2. Subject-Wise Average Marks
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mean and peak marks per subject
            </p>
          </div>
          <ChartCanvas
            config={subjectConfig}
            className="h-64 w-full"
            ariaLabel="Subject-wise average marks bar chart"
          />
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3">
            <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
              3. Student Performance Comparison
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Top 12 students ranked by percentage (red indicates FAIL)
            </p>
          </div>
          <ChartCanvas
            config={comparisonConfig}
            className="h-64 w-full"
            ariaLabel="Student performance comparison chart"
          />
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3">
            <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
              4. Pass / Fail Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Overall cohort pass versus fail ratio
            </p>
          </div>
          <ChartCanvas
            config={passFailConfig}
            className="h-64 w-full"
            ariaLabel="Pass and fail distribution doughnut chart"
          />
        </section>
      </div>
    </div>
  );
};
