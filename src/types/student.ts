export type SubjectKey = 'python' | 'mathematics' | 'english' | 'physics' | 'chemistry';

export interface SubjectDefinition {
  key: SubjectKey;
  label: string;
  code: string;
  maxMarks: number;
}

export const SUBJECTS: SubjectDefinition[] = [
  { key: 'python', label: 'Python Programming', code: 'CS101', maxMarks: 100 },
  { key: 'mathematics', label: 'Mathematics', code: 'MA102', maxMarks: 100 },
  { key: 'english', label: 'English', code: 'EN103', maxMarks: 100 },
  { key: 'physics', label: 'Physics', code: 'PH104', maxMarks: 100 },
  { key: 'chemistry', label: 'Chemistry', code: 'CH105', maxMarks: 100 },
];

export const PASS_MARK_PER_SUBJECT = 35;
export const TOTAL_MAX_MARKS = 500;

export type GradeCategory = 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
export type PassStatus = 'PASS' | 'FAIL';

export type StudentMarks = Record<SubjectKey, number>;

export interface SubjectBreakdown {
  key: SubjectKey;
  name: string;
  code: string;
  marks: number;
  max_marks: number;
  grade: GradeCategory;
  status: PassStatus;
  remark: string;
}

export interface StudentRecord {
  id: number;
  name: string;
  register_number: string;
  department: string;
  academic_year: string;
  semester: string;
  marks: StudentMarks;
  total_marks: number;
  average_marks: number;
  percentage: number;
  grade: GradeCategory;
  status: PassStatus;
  failed_subjects: string[];
  subject_breakdown: SubjectBreakdown[];
  performance_summary: string;
  is_sample: boolean;
  created_at: string;
}

export interface GradeDistributionItem {
  grade: GradeCategory;
  count: number;
}

export interface SubjectAverageItem {
  key: SubjectKey;
  subject: string;
  code: string;
  average: number;
  highest: number;
  lowest: number;
  pass_rate: number;
}

export interface StudentComparisonItem {
  name: string;
  register_number: string;
  percentage: number;
  grade: GradeCategory;
  status: PassStatus;
}

export interface ClassAnalytics {
  total_students: number;
  class_average: number;
  passed_count: number;
  failed_count: number;
  pass_percentage: number;
  fail_percentage: number;
  highest_student: StudentRecord | null;
  lowest_student: StudentRecord | null;
  grade_distribution: GradeDistributionItem[];
  subject_averages: SubjectAverageItem[];
  student_comparison: StudentComparisonItem[];
}

export interface AppSettings {
  institution_name: string;
  academic_term: string;
}

export interface GeneratedPdfInfo {
  filename: string;
  size_bytes: number;
  modified_at: string;
}

export interface DashboardStateResponse {
  ok: boolean;
  students: StudentRecord[];
  analytics: ClassAnalytics;
  settings: AppSettings;
  reports: GeneratedPdfInfo[];
}

export interface PythonValidationErrors {
  detail_errors?: Partial<Record<'name' | 'register_number' | 'department' | 'academic_year' | 'semester', string>>;
  mark_errors?: Partial<Record<SubjectKey, string>>;
}

export type PageView =
  | 'overview'
  | 'add-student'
  | 'records'
  | 'grade-analysis'
  | 'analytics'
  | 'reports'
  | 'settings'
  | 'student-details';
