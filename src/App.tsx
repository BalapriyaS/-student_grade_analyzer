import { useCallback, useEffect, useState } from 'react';
import { Menu, Moon, Plus, Sun } from 'lucide-react';
import { AddStudentView } from './components/AddStudentView';
import { AnalyticsView } from './components/AnalyticsView';
import { DashboardView } from './components/DashboardView';
import { GradeAnalysisView } from './components/GradeAnalysisView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { StudentRecordsView } from './components/StudentRecordsView';
import { StudentReportView } from './components/StudentReportView';
import { NotificationItem, ToastBanner } from './components/ToastBanner';
import {
  AppSettings,
  ClassAnalytics,
  GeneratedPdfInfo,
  PageView,
  StudentRecord,
} from './types/student';
import {
  StudentFormPayload,
  clearAllRecords,
  clearSampleRecords,
  deleteStudentById,
  fetchDashboardState,
  loadSampleRecords,
  saveAppSettings,
  submitNewStudent,
  submitUpdateStudent,
} from './utils/api';

const PAGE_LABELS: Record<PageView, string> = {
  overview: 'Overview',
  'add-student': 'Add Student',
  records: 'Student Records',
  'grade-analysis': 'Grade Analysis',
  analytics: 'Performance Analytics',
  reports: 'Reports',
  settings: 'Settings',
  'student-details': 'Student Performance Report',
};

const EMPTY_ANALYTICS: ClassAnalytics = {
  total_students: 0,
  class_average: 0,
  passed_count: 0,
  failed_count: 0,
  pass_percentage: 0,
  fail_percentage: 0,
  highest_student: null,
  lowest_student: null,
  grade_distribution: [
    { grade: 'A+', count: 0 },
    { grade: 'A', count: 0 },
    { grade: 'B', count: 0 },
    { grade: 'C', count: 0 },
    { grade: 'D', count: 0 },
    { grade: 'F', count: 0 },
  ],
  subject_averages: [],
  student_comparison: [],
};

export default function App() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [analytics, setAnalytics] = useState<ClassAnalytics>(EMPTY_ANALYTICS);
  const [settings, setSettings] = useState<AppSettings>({
    institution_name: 'Department of Computer Science & Engineering',
    academic_term: 'Academic Year 2026–2027',
  });
  const [reports, setReports] = useState<GeneratedPdfInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState<PageView>('overview');
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sga_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [notification, setNotification] = useState<NotificationItem | null>(null);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setNotification({
      id: `${Date.now()}`,
      type,
      message,
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('sga_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('sga_theme', 'light');
    }
  }, [darkMode]);

  const refreshState = useCallback(async () => {
    try {
      const data = await fetchDashboardState();
      setStudents(data.students);
      setAnalytics(data.analytics);
      setSettings(data.settings);
      setReports(data.reports);
    } catch (err) {
      notify('error', (err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void refreshState();
  }, [refreshState]);

  const handleNavigate = (page: PageView) => {
    if (page !== 'add-student') {
      setEditingStudent(null);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleViewDetails = (studentId: number) => {
    setSelectedStudentId(studentId);
    setCurrentPage('student-details');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleEditStudent = (student: StudentRecord) => {
    setEditingStudent(student);
    setCurrentPage('add-student');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSubmitStudentForm = async (payload: StudentFormPayload, editingId?: number) => {
    const res = editingId
      ? await submitUpdateStudent(editingId, payload)
      : await submitNewStudent(payload);

    if (!res.ok || !res.student) {
      notify('error', res.error || 'Please check validation errors and try again.');
      return res;
    }

    await refreshState();
    setEditingStudent(null);
    setSelectedStudentId(res.student.id);
    setCurrentPage('student-details');
    notify(
      'success',
      editingId
        ? `Updated ${res.student.name}'s record and recalculated grade (${res.student.grade}).`
        : `Registered ${res.student.name}. Calculated grade: ${res.student.grade} (${res.student.status}).`
    );
    return res;
  };

  const handleDeleteStudent = async (studentId: number) => {
    const res = await deleteStudentById(studentId);
    if (!res.ok) {
      notify('error', res.error || 'Failed to delete student record.');
      return;
    }
    await refreshState();
    if (selectedStudentId === studentId) {
      setSelectedStudentId(null);
    }
    notify('success', 'Student record removed from SQLite database.');
  };

  const handleClearSamples = async () => {
    const res = await clearSampleRecords();
    await refreshState();
    notify('success', `Removed ${res.removed ?? 0} sample record(s).`);
  };

  const handleLoadSamples = async () => {
    const res = await loadSampleRecords();
    await refreshState();
    notify('success', `Loaded ${res.added ?? 0} sample record(s) into SQLite.`);
  };

  const handleClearAll = async () => {
    await clearAllRecords();
    await refreshState();
    setSelectedStudentId(null);
    notify('success', 'Cleared all student records from SQLite.');
  };

  const handleSaveSettings = async (nextSettings: AppSettings) => {
    await saveAppSettings(nextSettings);
    await refreshState();
    notify('success', 'Settings saved to SQLite database.');
  };

  const selectedStudent = students.find((s) => s.id === selectedStudentId) ?? null;

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#1E293B] dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        institutionName={settings.institution_name}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-md p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <span className="hidden whitespace-nowrap sm:inline">Student Grade Analyzer</span>
              <span className="hidden text-slate-300 dark:text-slate-700 sm:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate font-semibold text-[#1E293B] dark:text-white">
                {currentPage === 'add-student' && editingStudent
                  ? 'Edit Student'
                  : PAGE_LABELS[currentPage]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingStudent(null);
                handleNavigate('add-student');
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#172554] px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-950 dark:bg-[#6366F1] dark:hover:bg-indigo-500 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Student
            </button>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <ToastBanner notification={notification} onDismiss={() => setNotification(null)} />

            {loading ? (
              <div className="space-y-4">
                <div className="h-16 animate-pulse rounded-lg bg-slate-200/70 dark:bg-slate-800" />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-24 animate-pulse rounded-lg bg-slate-200/70 dark:bg-slate-800"
                    />
                  ))}
                </div>
                <div className="h-64 animate-pulse rounded-lg bg-slate-200/70 dark:bg-slate-800" />
              </div>
            ) : (
              <>
                {currentPage === 'overview' && (
                  <DashboardView
                    students={students}
                    analytics={analytics}
                    darkMode={darkMode}
                    onNavigate={handleNavigate}
                    onViewDetails={handleViewDetails}
                  />
                )}

                {currentPage === 'add-student' && (
                  <AddStudentView
                    editingStudent={editingStudent}
                    onSubmitForm={handleSubmitStudentForm}
                    onCancel={() => {
                      setEditingStudent(null);
                      handleNavigate(editingStudent ? 'records' : 'overview');
                    }}
                  />
                )}

                {currentPage === 'records' && (
                  <StudentRecordsView
                    students={students}
                    onViewDetails={handleViewDetails}
                    onEditStudent={handleEditStudent}
                    onDeleteStudent={handleDeleteStudent}
                    onClearSampleRecords={handleClearSamples}
                    onNavigate={handleNavigate}
                  />
                )}

                {currentPage === 'grade-analysis' && (
                  <GradeAnalysisView students={students} onViewDetails={handleViewDetails} />
                )}

                {currentPage === 'analytics' && (
                  <AnalyticsView
                    analytics={analytics}
                    darkMode={darkMode}
                    onNavigate={handleNavigate}
                    onViewDetails={handleViewDetails}
                  />
                )}

                {currentPage === 'reports' && (
                  <ReportsView
                    students={students}
                    reports={reports}
                    settings={settings}
                    onNavigate={handleNavigate}
                    onRefreshState={refreshState}
                    onNotify={notify}
                  />
                )}

                {currentPage === 'settings' && (
                  <SettingsView
                    settings={settings}
                    students={students}
                    darkMode={darkMode}
                    onToggleDarkMode={() => setDarkMode((d) => !d)}
                    onSaveSettings={handleSaveSettings}
                    onLoadSamples={handleLoadSamples}
                    onClearSamples={handleClearSamples}
                    onClearAll={handleClearAll}
                  />
                )}

                {currentPage === 'student-details' && (
                  <StudentReportView
                    student={selectedStudent}
                    settings={settings}
                    onBackToDashboard={() => handleNavigate('overview')}
                    onEditStudent={handleEditStudent}
                    onPdfDownloaded={(filename) => {
                      notify('success', `Generated and downloaded ${filename}.`);
                      void refreshState();
                    }}
                    onPdfError={(message) => {
                      notify('error', message);
                    }}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
