import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Edit3,
  Printer,
  XCircle,
} from 'lucide-react';
import {
  AppSettings,
  PASS_MARK_PER_SUBJECT,
  StudentRecord,
  TOTAL_MAX_MARKS,
} from '../types/student';
import { downloadStudentReportPdf } from '../utils/api';

interface StudentReportViewProps {
  student: StudentRecord | null;
  settings: AppSettings;
  onBackToDashboard: () => void;
  onEditStudent?: (student: StudentRecord) => void;
  onPdfDownloaded?: (filename: string) => void;
  onPdfError?: (message: string) => void;
}

function getProgressBarClass(marks: number): string {
  if (marks < PASS_MARK_PER_SUBJECT) return 'bg-[#DC2626]';
  if (marks >= 80) return 'bg-[#172554] dark:bg-[#6366F1]';
  if (marks >= 60) return 'bg-[#6366F1]';
  return 'bg-amber-600';
}

export const StudentReportView: React.FC<StudentReportViewProps> = ({
  student,
  settings,
  onBackToDashboard,
  onEditStudent,
  onPdfDownloaded,
  onPdfError,
}) => {
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  if (!student) {
    return (
      <div className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Student report unavailable
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          The selected student record could not be found in the SQLite database.
        </p>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#172554] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-950 dark:bg-[#6366F1]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Dashboard
        </button>
      </div>
    );
  }

  const handleDownloadPDF = async () => {
    setDownloadingPdf(true);
    setPdfError(null);
    try {
      const filename = await downloadStudentReportPdf(student.id, student.name);
      if (onPdfDownloaded) {
        onPdfDownloaded(filename);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to download the PDF report.';
      setPdfError(message);
      if (onPdfError) {
        onPdfError(message);
      }
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Toolbar */}
      <div className="no-print flex flex-col gap-3 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
            Individual Student Performance Report
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Python-evaluated mark sheet stored in SQLite
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            Back to Dashboard
          </button>

          {onEditStudent && (
            <button
              type="button"
              onClick={() => onEditStudent(student)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              <Edit3 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Edit Marks
            </button>
          )}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            Print Report
          </button>

          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={downloadingPdf}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#172554] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-950 disabled:opacity-60 dark:bg-[#6366F1] dark:hover:bg-indigo-500 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            {downloadingPdf ? 'Generating PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {pdfError && (
        <div
          role="alert"
          className="no-print flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{pdfError}</span>
        </div>
      )}

      {/* Printable Report Sheet */}
      <article className="print-only-container rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {/* Navy Banner */}
        <div className="rounded-t-lg border-b border-slate-200 bg-[#172554] px-6 py-5 text-white print:rounded-none dark:border-slate-800">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-300">{settings.institution_name}</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-white">
                Academic Performance Report
              </h2>
            </div>
            <div className="text-left text-xs text-slate-300 sm:text-right">
              <p>{settings.academic_term}</p>
              <p className="mt-0.5 font-mono">
                Recorded:{' '}
                {new Date(student.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Student Information */}
        <div className="grid grid-cols-1 gap-4 border-b border-slate-200 bg-slate-50/70 px-6 py-5 dark:border-slate-800 dark:bg-slate-800/40 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Student Name</p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {student.name}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Register Number
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
              {student.register_number}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Department</p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
              {student.department}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Academic Year</p>
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">
              {student.academic_year}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Semester</p>
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{student.semester}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Overall Evaluation
            </p>
            <div className="mt-1 flex items-center gap-2">
              {student.status === 'PASS' ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16A34A] dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  PASS
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DC2626] dark:text-red-400">
                  <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  FAIL
                </span>
              )}
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                Grade {student.grade}
              </span>
            </div>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-2 divide-y divide-slate-200 border-b border-slate-200 dark:divide-slate-800 dark:border-slate-800 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="px-6 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Marks</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {student.total_marks}{' '}
              <span className="text-sm font-normal text-slate-500">/ {TOTAL_MAX_MARKS}</span>
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Average Marks</p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {student.average_marks.toFixed(2)}{' '}
              <span className="text-sm font-normal text-slate-500">/ 100</span>
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Average Percentage
            </p>
            <p className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
              {student.percentage.toFixed(2)}%
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Overall Grade</p>
            <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">
              {student.grade}
            </p>
          </div>
        </div>

        {/* Subject-Wise Marks & Progress Bars */}
        <div className="p-6 print-break-inside-avoid">
          <h3 className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
            Subject-Wise Marks Breakdown
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Passing threshold: {PASS_MARK_PER_SUBJECT} marks per subject
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3 text-right">Marks</th>
                  <th className="w-48 px-4 py-3">Subject Progress</th>
                  <th className="px-4 py-3 text-center">Grade</th>
                  <th className="px-4 py-3">Performance</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {student.subject_breakdown.map((subj) => (
                  <tr key={subj.key}>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {subj.code}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                      {subj.name}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {subj.marks} / {subj.max_marks}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="h-2 w-full overflow-hidden rounded-sm bg-slate-100 dark:bg-slate-800"
                          role="progressbar"
                          aria-valuenow={subj.marks}
                          aria-valuemin={0}
                          aria-valuemax={subj.max_marks}
                        >
                          <div
                            className={`h-full ${getProgressBarClass(subj.marks)}`}
                            style={{ width: `${Math.min(100, Math.max(0, subj.marks))}%` }}
                          />
                        </div>
                        <span className="w-9 text-right font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {subj.marks}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center font-semibold text-slate-900 dark:text-white">
                      {subj.grade}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                      {subj.remark}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {subj.status === 'PASS' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          PASS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626] dark:text-red-400">
                          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          FAIL
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Python-Generated Performance Summary */}
        <div className="rounded-b-lg border-t border-slate-200 bg-slate-50 px-6 py-4 print:rounded-none dark:border-slate-800 dark:bg-slate-800/40">
          <p className="text-xs font-semibold text-[#172554] dark:text-indigo-300">
            Performance Summary
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            {student.performance_summary}
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Grading System: 90–100 (A+) · 80–89 (A) · 70–79 (B) · 60–69 (C) · 50–59 (D) · Below
            50 or any subject &lt; {PASS_MARK_PER_SUBJECT} (F / FAIL)
          </p>
        </div>
      </article>
    </div>
  );
};
