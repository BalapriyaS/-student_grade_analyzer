import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  GradeCategory,
  PageView,
  PassStatus,
  StudentRecord,
  TOTAL_MAX_MARKS,
} from '../types/student';
import { ConfirmModal } from './ConfirmModal';

interface StudentRecordsViewProps {
  students: StudentRecord[];
  onViewDetails: (studentId: number) => void;
  onEditStudent: (student: StudentRecord) => void;
  onDeleteStudent: (studentId: number) => Promise<void>;
  onClearSampleRecords: () => Promise<void>;
  onNavigate: (page: PageView) => void;
}

const GRADE_OPTIONS: ('ALL' | GradeCategory)[] = ['ALL', 'A+', 'A', 'B', 'C', 'D', 'F'];
const PAGE_SIZE = 6;

export const StudentRecordsView: React.FC<StudentRecordsViewProps> = ({
  students,
  onViewDetails,
  onEditStudent,
  onDeleteStudent,
  onClearSampleRecords,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [gradeFilter, setGradeFilter] = useState<'ALL' | GradeCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PassStatus>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const [studentToDelete, setStudentToDelete] = useState<StudentRecord | null>(null);
  const [confirmClearSamples, setConfirmClearSamples] = useState(false);

  const hasSampleRecords = students.some((s) => s.is_sample);

  const departments = useMemo(() => {
    const unique = Array.from(new Set(students.map((s) => s.department))).sort();
    return ['ALL', ...unique];
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.register_number.toLowerCase().includes(q);
      const matchesDept = departmentFilter === 'ALL' || s.department === departmentFilter;
      const matchesGrade = gradeFilter === 'ALL' || s.grade === gradeFilter;
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      return matchesQuery && matchesDept && matchesGrade && matchesStatus;
    });
  }, [students, searchQuery, departmentFilter, gradeFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedStudents = filteredStudents.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const resetFilters = () => {
    setSearchQuery('');
    setDepartmentFilter('ALL');
    setGradeFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1E293B] dark:text-slate-100">
            Student Records
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Search, filter, edit, or delete student academic records stored in SQLite.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasSampleRecords && (
            <button
              type="button"
              onClick={() => setConfirmClearSamples(true)}
              className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Remove Sample Records
            </button>
          )}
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

      {/* Search & Filters */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by student name or register number..."
              aria-label="Search by student name or register number"
              className="block w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by department"
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'ALL' ? 'All Departments' : d}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by grade"
              value={gradeFilter}
              onChange={(e) => {
                setGradeFilter(e.target.value as 'ALL' | GradeCategory);
                setCurrentPage(1);
              }}
              className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 focus:border-[#6366F1] focus:outline-none"
            >
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g === 'ALL' ? 'All Grades' : `Grade ${g}`}
                </option>
              ))}
            </select>
          </div>

          <div
            className="flex items-center gap-1 rounded-md bg-slate-100 p-1 dark:bg-slate-800 lg:col-span-2"
            role="group"
            aria-label="Filter by pass or fail status"
          >
            {(['ALL', 'PASS', 'FAIL'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter(status);
                  setCurrentPage(1);
                }}
                className={`flex-1 rounded px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {status === 'ALL' ? 'All' : status}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="tabular-nums">
            Showing {paginatedStudents.length} of {filteredStudents.length} matching record(s) (
            {students.length} total)
          </span>
          {(searchQuery ||
            departmentFilter !== 'ALL' ||
            gradeFilter !== 'ALL' ||
            statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-[#6366F1] hover:text-indigo-800 dark:text-indigo-400"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Data Table */}
      <section className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {students.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-medium text-slate-900 dark:text-slate-100">
              No student records in database
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Add a new student record to populate the SQLite database.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('add-student')}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-[#172554] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-950 dark:bg-[#6366F1]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Student
            </button>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No matching records found
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Adjust your search text or filter selections.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 text-xs font-medium text-[#6366F1] hover:underline dark:text-indigo-400"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                    <th className="px-5 py-3">Student Name</th>
                    <th className="px-4 py-3">Register No.</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Year / Sem</th>
                    <th className="px-4 py-3 text-right">Total Marks</th>
                    <th className="px-4 py-3 text-right">Average</th>
                    <th className="px-4 py-3 text-center">Grade</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {paginatedStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-5 py-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        <span>{student.name}</span>
                        {student.is_sample && (
                          <span className="ml-2 text-xs font-normal text-slate-400">· Sample</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap tabular-nums">
                        {student.register_number}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {student.department}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {student.academic_year} · {student.semester}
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
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewDetails(student.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#6366F1] hover:text-[#6366F1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditStudent(student)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap shrink-0"
                            aria-label={`Edit ${student.name}`}
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setStudentToDelete(student)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-[#DC2626] hover:border-red-300 hover:bg-red-50 dark:border-slate-700 dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-950/50 whitespace-nowrap shrink-0"
                            aria-label={`Delete ${student.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
              <span className="tabular-nums">
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <ConfirmModal
        isOpen={Boolean(studentToDelete)}
        title="Delete Student Record"
        message={
          studentToDelete
            ? `Permanently delete ${studentToDelete.name} (${studentToDelete.register_number}) from the SQLite database?`
            : ''
        }
        confirmLabel="Delete Student"
        onCancel={() => setStudentToDelete(null)}
        onConfirm={async () => {
          if (studentToDelete) {
            await onDeleteStudent(studentToDelete.id);
            setStudentToDelete(null);
          }
        }}
      />

      <ConfirmModal
        isOpen={confirmClearSamples}
        title="Remove Sample Student Records"
        message="This removes all preloaded sample demonstration students from SQLite while keeping records you added or edited."
        confirmLabel="Remove Samples"
        onCancel={() => setConfirmClearSamples(false)}
        onConfirm={async () => {
          await onClearSampleRecords();
          setConfirmClearSamples(false);
        }}
      />
    </div>
  );
};
