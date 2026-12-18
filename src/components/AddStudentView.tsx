import React, { useEffect, useState } from 'react';
import { AlertCircle, Calculator, RotateCcw, Save } from 'lucide-react';
import {
  PASS_MARK_PER_SUBJECT,
  PythonValidationErrors,
  SUBJECTS,
  StudentRecord,
  SubjectKey,
} from '../types/student';
import { StudentFormPayload } from '../utils/api';

interface AddStudentViewProps {
  editingStudent?: StudentRecord | null;
  onSubmitForm: (
    payload: StudentFormPayload,
    editingId?: number
  ) => Promise<{ ok: boolean; errors?: PythonValidationErrors; error?: string }>;
  onCancel: () => void;
}

const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Data Science',
  'Artificial Intelligence',
  'Civil Engineering',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

const EMPTY_MARKS: Record<SubjectKey, string> = {
  python: '',
  mathematics: '',
  english: '',
  physics: '',
  chemistry: '',
};

export const AddStudentView: React.FC<AddStudentViewProps> = ({
  editingStudent,
  onSubmitForm,
  onCancel,
}) => {
  const isEditing = Boolean(editingStudent);

  const [name, setName] = useState(editingStudent?.name ?? '');
  const [registerNumber, setRegisterNumber] = useState(editingStudent?.register_number ?? '');
  const [department, setDepartment] = useState(editingStudent?.department ?? DEPARTMENTS[0]);
  const [academicYear, setAcademicYear] = useState(editingStudent?.academic_year ?? YEARS[0]);
  const [semester, setSemester] = useState(editingStudent?.semester ?? SEMESTERS[0]);
  const [marks, setMarks] = useState<Record<SubjectKey, string>>(
    editingStudent
      ? {
          python: String(editingStudent.marks.python),
          mathematics: String(editingStudent.marks.mathematics),
          english: String(editingStudent.marks.english),
          physics: String(editingStudent.marks.physics),
          chemistry: String(editingStudent.marks.chemistry),
        }
      : EMPTY_MARKS
  );

  const [errors, setErrors] = useState<PythonValidationErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingStudent) {
      setName(editingStudent.name);
      setRegisterNumber(editingStudent.register_number);
      setDepartment(editingStudent.department);
      setAcademicYear(editingStudent.academic_year);
      setSemester(editingStudent.semester);
      setMarks({
        python: String(editingStudent.marks.python),
        mathematics: String(editingStudent.marks.mathematics),
        english: String(editingStudent.marks.english),
        physics: String(editingStudent.marks.physics),
        chemistry: String(editingStudent.marks.chemistry),
      });
      setErrors({});
      setGeneralError(null);
    }
  }, [editingStudent]);

  const handleReset = () => {
    setName('');
    setRegisterNumber('');
    setDepartment(DEPARTMENTS[0]);
    setAcademicYear(YEARS[0]);
    setSemester(SEMESTERS[0]);
    setMarks(EMPTY_MARKS);
    setErrors({});
    setGeneralError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setGeneralError(null);

    try {
      const result = await onSubmitForm(
        {
          name,
          register_number: registerNumber,
          department,
          academic_year: academicYear,
          semester,
          marks,
        },
        editingStudent?.id
      );

      if (!result.ok) {
        if (result.errors) setErrors(result.errors);
        if (result.error) setGeneralError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const hasErrors =
    Boolean(generalError) ||
    Boolean(errors.detail_errors && Object.keys(errors.detail_errors).length > 0) ||
    Boolean(errors.mark_errors && Object.keys(errors.mark_errors).length > 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
          {isEditing ? `Edit Student — ${editingStudent?.name}` : 'Add Student'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {isEditing
            ? 'Update student details or marks. Python will recalculate total, average, grade, and pass/fail status.'
            : 'Enter student registration details and marks (0–100). All grade calculations are executed by Python.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        {hasErrors && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-t-lg border-b border-red-200 bg-red-50 px-6 py-3.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/60 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {generalError || 'Validation failed. Please review the highlighted fields below.'}
            </span>
          </div>
        )}

        {/* Student Details Section */}
        <div className="p-6">
          <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
            Student Details
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Required fields. Duplicate register numbers are blocked by Python validation.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="full-name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Full Name
              </label>
              <input
                id="full-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Arjun Mehta"
                className={`mt-1.5 block w-full rounded-md border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                  errors.detail_errors?.name
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-700'
                    : 'border-slate-300 focus:border-[#6366F1] focus:ring-indigo-100 dark:border-slate-700 dark:focus:ring-indigo-900'
                }`}
              />
              {errors.detail_errors?.name && (
                <p className="mt-1 text-xs text-[#DC2626] dark:text-red-400">
                  {errors.detail_errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-number"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Register Number
              </label>
              <input
                id="register-number"
                type="text"
                value={registerNumber}
                onChange={(e) => setRegisterNumber(e.target.value)}
                placeholder="e.g., 24CS145"
                className={`mt-1.5 block w-full rounded-md border px-3 py-2 font-mono text-sm uppercase text-slate-900 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                  errors.detail_errors?.register_number
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-700'
                    : 'border-slate-300 focus:border-[#6366F1] focus:ring-indigo-100 dark:border-slate-700 dark:focus:ring-indigo-900'
                }`}
              />
              {errors.detail_errors?.register_number && (
                <p className="mt-1 text-xs text-[#DC2626] dark:text-red-400">
                  {errors.detail_errors.register_number}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="department"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Department
              </label>
              <select
                id="department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="academic-year"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Academic Year
                </label>
                <select
                  id="academic-year"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="semester"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Semester
                </label>
                <select
                  id="semester"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="mt-1.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none"
                >
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      {sem}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Subject Marks Section */}
        <div className="border-t border-slate-200 p-6 dark:border-slate-800">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#1E293B] dark:text-slate-100">
                Subject Marks (0–100)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Student must score at least {PASS_MARK_PER_SUBJECT} marks in every subject to pass.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Max: 500 Total
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SUBJECTS.map((subj, idx) => {
              const markErr = errors.mark_errors?.[subj.key];
              return (
                <div key={subj.key}>
                  <label
                    htmlFor={`mark-${subj.key}`}
                    className="flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    <span>
                      {idx + 1}. {subj.label}
                    </span>
                    <span className="font-mono text-xs font-normal text-slate-400">
                      {subj.code}
                    </span>
                  </label>
                  <input
                    id={`mark-${subj.key}`}
                    type="number"
                    min={0}
                    max={100}
                    step="1"
                    value={marks[subj.key]}
                    onChange={(e) => setMarks({ ...marks, [subj.key]: e.target.value })}
                    placeholder="0 – 100"
                    className={`mt-1.5 block w-full rounded-md border px-3 py-2 font-mono text-sm text-slate-900 tabular-nums placeholder:font-sans placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 focus:outline-none focus:ring-2 ${
                      markErr
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-200 dark:border-red-700'
                        : 'border-slate-300 focus:border-[#6366F1] focus:ring-indigo-100 dark:border-slate-700 dark:focus:ring-indigo-900'
                    }`}
                  />
                  {markErr && (
                    <p className="mt-1 text-xs text-[#DC2626] dark:text-red-400">{markErr}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-b-lg border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/50">
          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Form
              </button>
            )}
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-md bg-[#172554] px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-950 disabled:opacity-60 dark:bg-[#6366F1] dark:hover:bg-indigo-500 whitespace-nowrap shrink-0"
          >
            {isEditing ? (
              <>
                <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
                {submitting ? 'Updating...' : 'Save & Recalculate'}
              </>
            ) : (
              <>
                <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
                {submitting ? 'Analyzing in Python...' : 'Submit and Analyze'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
