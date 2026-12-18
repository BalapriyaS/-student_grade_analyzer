import React, { useState } from 'react';
import { Check, Database, Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import { AppSettings, StudentRecord } from '../types/student';
import { ConfirmModal } from './ConfirmModal';

interface SettingsViewProps {
  settings: AppSettings;
  students: StudentRecord[];
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSaveSettings: (settings: AppSettings) => Promise<void>;
  onLoadSamples: () => Promise<void>;
  onClearSamples: () => Promise<void>;
  onClearAll: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  students,
  darkMode,
  onToggleDarkMode,
  onSaveSettings,
  onLoadSamples,
  onClearSamples,
  onClearAll,
}) => {
  const [institutionName, setInstitutionName] = useState(settings.institution_name);
  const [academicTerm, setAcademicTerm] = useState(settings.academic_term);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    null | 'load-samples' | 'clear-samples' | 'clear-all'
  >(null);

  const sampleCount = students.filter((s) => s.is_sample).length;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({
        institution_name: institutionName,
        academic_term: academicTerm,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage theme appearance, institutional metadata in SQLite, and demonstration records.
        </p>
      </div>

      {/* Appearance (Light / Dark Mode) */}
      <section className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
            Interface Appearance
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Switch between Light Mode and Dark Mode across dashboards and charts.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
        >
          {darkMode ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              Switch to Light Mode
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-[#172554]" aria-hidden="true" />
              Switch to Dark Mode
            </>
          )}
        </button>
      </section>

      {/* Institution Settings Form */}
      <section className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
            Institution & Term Configuration
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Stored permanently in SQLite and printed on generated PDF reports.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-institution"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Institution / Department Name
              </label>
              <input
                id="settings-institution"
                type="text"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="settings-term"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Academic Term
              </label>
              <input
                id="settings-term"
                type="text"
                value={academicTerm}
                onChange={(e) => setAcademicTerm(e.target.value)}
                className="mt-1.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-[#172554] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-950 disabled:opacity-60 dark:bg-[#6366F1] dark:hover:bg-indigo-500 whitespace-nowrap shrink-0"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A] dark:text-emerald-400">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Saved to SQLite
              </span>
            )}
          </div>
        </form>
      </section>

      {/* SQLite Database & Sample Data Management */}
      <section className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
              SQLite Database & Sample Records
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Database holds <span className="font-mono font-semibold">{students.length}</span>{' '}
            record(s) ({sampleCount} sample records). Data persists across server restarts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 p-6">
          <button
            type="button"
            onClick={() => setConfirmAction('load-samples')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            Load Sample Records
          </button>

          {sampleCount > 0 && (
            <button
              type="button"
              onClick={() => setConfirmAction('clear-samples')}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-300 bg-white px-3.5 py-2 text-sm font-medium text-amber-800 hover:bg-amber-50 dark:border-amber-800 dark:bg-slate-800 dark:text-amber-300 whitespace-nowrap shrink-0"
            >
              Remove Sample Records ({sampleCount})
            </button>
          )}

          <button
            type="button"
            disabled={students.length === 0}
            onClick={() => setConfirmAction('clear-all')}
            className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-3.5 py-2 text-sm font-medium text-[#DC2626] hover:bg-red-50 disabled:opacity-40 dark:border-red-900 dark:bg-slate-800 dark:text-red-400 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Clear All Database Records
          </button>
        </div>
      </section>

      <ConfirmModal
        isOpen={confirmAction === 'load-samples'}
        title="Load Sample Student Records"
        message="Insert the demonstration student dataset into SQLite? Any matching register numbers already in the database will be skipped."
        confirmLabel="Load Samples"
        variant="primary"
        onCancel={() => setConfirmAction(null)}
        onConfirm={async () => {
          await onLoadSamples();
          setConfirmAction(null);
        }}
      />

      <ConfirmModal
        isOpen={confirmAction === 'clear-samples'}
        title="Remove Sample Records"
        message="Delete all sample demonstration records from SQLite? Any student records you added or edited will remain untouched."
        confirmLabel="Remove Samples"
        onCancel={() => setConfirmAction(null)}
        onConfirm={async () => {
          await onClearSamples();
          setConfirmAction(null);
        }}
      />

      <ConfirmModal
        isOpen={confirmAction === 'clear-all'}
        title="Clear All Database Records"
        message="Permanently delete every student record from the SQLite database? This cannot be undone."
        confirmLabel="Delete All"
        onCancel={() => setConfirmAction(null)}
        onConfirm={async () => {
          await onClearAll();
          setConfirmAction(null);
        }}
      />
    </div>
  );
};
