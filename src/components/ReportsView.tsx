import React, { useEffect, useState } from 'react';
import { Download, FileText, Printer, UserPlus } from 'lucide-react';
import { AppSettings, GeneratedPdfInfo, PageView, StudentRecord } from '../types/student';
import { downloadArchivedReportPdf } from '../utils/api';
import { StudentReportView } from './StudentReportView';

interface ReportsViewProps {
  students: StudentRecord[];
  reports: GeneratedPdfInfo[];
  settings: AppSettings;
  onNavigate: (page: PageView) => void;
  onRefreshState: () => Promise<void>;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  students,
  reports,
  settings,
  onNavigate,
  onRefreshState,
  onNotify,
}) => {
  const [selectedId, setSelectedId] = useState<number>(students[0]?.id ?? 0);

  useEffect(() => {
    if (students.length === 0) {
      setSelectedId(0);
    } else if (!students.some((s) => s.id === selectedId)) {
      setSelectedId(students[0].id);
    }
  }, [students, selectedId]);

  const selectedStudent = students.find((s) => s.id === selectedId) ?? null;

  const handleArchiveDownload = async (filename: string) => {
    try {
      await downloadArchivedReportPdf(filename);
      onNotify('success', `Downloaded ${filename}.`);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to download PDF report.');
    }
  };

  if (students.length === 0) {
    return (
      <div className="space-y-6">
        <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
          <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
            Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Generate, print, and download PDF performance reports via Python.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-medium text-slate-900 dark:text-slate-100">
            No student records available for reporting
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Register students first to generate printable reports and downloadable PDFs.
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
      <div className="no-print border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
          Report Management
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Generate individual student reports, download Python-rendered PDFs, print statements, and
          browse previously generated reports.
        </p>
      </div>

      {/* Student Selector */}
      <div className="no-print flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <label
            htmlFor="report-student-picker"
            className="text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            Select Student Result:
          </label>
          <select
            id="report-student-picker"
            value={selectedId}
            onChange={(e) => setSelectedId(Number(e.target.value))}
            className="w-full max-w-lg rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.register_number} — {s.name} ({s.percentage.toFixed(1)}% · Grade {s.grade} ·{' '}
                {s.status})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0"
        >
          <Printer className="h-3.5 w-3.5" aria-hidden="true" />
          Print Selected Report
        </button>
      </div>

      {/* Embedded Report Preview */}
      {selectedStudent && (
        <StudentReportView
          student={selectedStudent}
          settings={settings}
          onBackToDashboard={() => onNavigate('overview')}
          onPdfDownloaded={(filename) => {
            onNotify('success', `Generated and downloaded ${filename}.`);
            void onRefreshState();
          }}
          onPdfError={(message) => {
            onNotify('error', message);
          }}
        />
      )}

      {/* Previously Generated PDF Archive in reports/ */}
      <section className="no-print rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
            Generated PDF Reports Archive
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Files stored inside the server <span className="font-mono">reports/</span> directory
          </p>
        </div>

        {reports.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No PDF files have been generated yet. Click &ldquo;Download PDF&rdquo; above to create
            and save your first report.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {reports.map((file) => (
              <div
                key={file.filename}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="h-4 w-4 shrink-0 text-[#6366F1]" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                      {file.filename}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {(file.size_bytes / 1024).toFixed(1)} KB ·{' '}
                      {new Date(file.modified_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleArchiveDownload(file.filename)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
