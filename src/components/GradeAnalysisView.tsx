import React, { useState } from 'react';
import { Calculator, CheckCircle2, XCircle } from 'lucide-react';
import {
  PASS_MARK_PER_SUBJECT,
  SUBJECTS,
  StudentRecord,
  SubjectKey,
  TOTAL_MAX_MARKS,
} from '../types/student';
import { simulateGradeAnalysis } from '../utils/api';

interface GradeAnalysisViewProps {
  students: StudentRecord[];
  onViewDetails: (studentId: number) => void;
}

const GRADING_BANDS = [
  { range: '90 – 100', grade: 'A+', meaning: 'Outstanding Distinction' },
  { range: '80 – 89', grade: 'A', meaning: 'First Class with Distinction' },
  { range: '70 – 79', grade: 'B', meaning: 'First Class' },
  { range: '60 – 69', grade: 'C', meaning: 'Second Class' },
  { range: '50 – 59', grade: 'D', meaning: 'Pass Class' },
  { range: 'Below 50', grade: 'F', meaning: 'Fail (or < 35 in any subject)' },
];

export const GradeAnalysisView: React.FC<GradeAnalysisViewProps> = ({
  students,
  onViewDetails,
}) => {
  const [testMarks, setTestMarks] = useState<Record<SubjectKey, string>>({
    python: '86',
    mathematics: '78',
    english: '82',
    physics: '75',
    chemistry: '80',
  });
  const [previewResult, setPreviewResult] = useState<Omit<
    StudentRecord,
    'id' | 'is_sample' | 'created_at'
  > | null>(null);
  const [markErrors, setMarkErrors] = useState<Partial<Record<SubjectKey, string>>>({});
  const [loading, setLoading] = useState(false);

  const handleRunPythonAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMarkErrors({});
    try {
      const res = await simulateGradeAnalysis({
        name: 'Simulated Candidate',
        marks: testMarks,
      });
      if (!res.ok) {
        setMarkErrors(res.errors?.mark_errors ?? {});
        setPreviewResult(null);
      } else if (res.analysis) {
        setPreviewResult(res.analysis);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
          Grade Analysis
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Test Python grade calculation rules interactively and inspect subject-level pass/fail
          diagnostics across registered students.
        </p>
      </div>

      {/* Top Row: Interactive Python Grade Analyzer + Grading System Reference */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
          <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
            Interactive Python Grade Calculator
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Submits marks directly to <span className="font-mono">grade_analyzer.py</span> without
            saving to SQLite.
          </p>

          <form onSubmit={handleRunPythonAnalysis} className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SUBJECTS.map((subj) => (
                <div key={subj.key}>
                  <label
                    htmlFor={`sim-${subj.key}`}
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    {subj.label}
                  </label>
                  <input
                    id={`sim-${subj.key}`}
                    type="number"
                    min={0}
                    max={100}
                    value={testMarks[subj.key]}
                    onChange={(e) => setTestMarks({ ...testMarks, [subj.key]: e.target.value })}
                    className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none"
                  />
                  {markErrors[subj.key] && (
                    <p className="mt-1 text-xs text-[#DC2626] dark:text-red-400">
                      {markErrors[subj.key]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md bg-[#172554] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-950 disabled:opacity-60 dark:bg-[#6366F1] dark:hover:bg-indigo-500"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              {loading ? 'Running Python...' : 'Calculate in Python'}
            </button>
          </form>

          {previewResult && (
            <div className="mt-5 rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total Marks</p>
                  <p className="mt-0.5 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                    {previewResult.total_marks} / {TOTAL_MAX_MARKS}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Average</p>
                  <p className="mt-0.5 font-mono text-lg font-semibold text-slate-900 dark:text-white tabular-nums">
                    {previewResult.average_marks.toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Overall Grade</p>
                  <p className="mt-0.5 text-lg font-semibold text-slate-900 dark:text-white">
                    {previewResult.grade}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Result Status</p>
                  <p
                    className={`mt-0.5 text-lg font-semibold ${
                      previewResult.status === 'PASS'
                        ? 'text-[#16A34A] dark:text-emerald-400'
                        : 'text-[#DC2626] dark:text-red-400'
                    }`}
                  >
                    {previewResult.status}
                  </p>
                </div>
              </div>
              <p className="mt-3 border-t border-slate-200 pt-2.5 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-300">
                {previewResult.performance_summary}
              </p>
            </div>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
              Grading Scale & Pass Criteria
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Minimum {PASS_MARK_PER_SUBJECT} marks required in every subject
            </p>
          </div>

          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                <th className="px-5 py-2.5">Percentage</th>
                <th className="px-4 py-2.5">Grade</th>
                <th className="px-5 py-2.5">Standing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {GRADING_BANDS.map((b) => (
                <tr key={b.grade}>
                  <td className="px-5 py-2.5 font-mono text-xs text-slate-700 dark:text-slate-300">
                    {b.range}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">
                    {b.grade}
                  </td>
                  <td className="px-5 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                    {b.meaning}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      {/* Subject-by-Subject Cohort Matrix */}
      <section className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
            Cohort Subject Marks Matrix
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Scores below {PASS_MARK_PER_SUBJECT} are flagged in red and trigger an overall FAIL
          </p>
        </div>

        {students.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No student records available to analyze.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <th className="px-5 py-3">Student</th>
                  <th className="px-3 py-3 text-right">Python</th>
                  <th className="px-3 py-3 text-right">Math</th>
                  <th className="px-3 py-3 text-right">English</th>
                  <th className="px-3 py-3 text-right">Physics</th>
                  <th className="px-3 py-3 text-right">Chemistry</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-center">Grade</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {students.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => onViewDetails(s.id)}
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {s.name}{' '}
                      <span className="ml-1 font-mono text-xs font-normal text-slate-400">
                        ({s.register_number})
                      </span>
                    </td>
                    {SUBJECTS.map((subj) => {
                      const val = s.marks[subj.key];
                      const failed = val < PASS_MARK_PER_SUBJECT;
                      return (
                        <td
                          key={subj.key}
                          className={`px-3 py-3 text-right font-mono tabular-nums ${
                            failed
                              ? 'font-semibold text-[#DC2626] dark:text-red-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {val}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {s.total_marks}
                    </td>
                    <td className="px-4 py-3 text-center font-semibold text-slate-900 dark:text-white">
                      {s.grade}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {s.status === 'PASS' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          PASS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] dark:text-red-400">
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          FAIL
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
