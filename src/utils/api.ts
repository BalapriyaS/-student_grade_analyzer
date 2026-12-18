import {
  AppSettings,
  DashboardStateResponse,
  PythonValidationErrors,
  StudentRecord,
  SubjectKey,
} from '../types/student';

export interface StudentFormPayload {
  name: string;
  register_number: string;
  department: string;
  academic_year: string;
  semester: string;
  marks: Record<SubjectKey, string | number>;
}

export interface MutationResult {
  ok: boolean;
  student?: StudentRecord;
  errors?: PythonValidationErrors;
  error?: string;
}

export async function fetchDashboardState(): Promise<DashboardStateResponse> {
  const res = await fetch('/api/state');
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Failed to load data from Python SQLite backend.');
  }
  return data as DashboardStateResponse;
}

export async function submitNewStudent(payload: StudentFormPayload): Promise<MutationResult> {
  const res = await fetch('/api/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as MutationResult;
}

export async function submitUpdateStudent(
  id: number,
  payload: StudentFormPayload
): Promise<MutationResult> {
  const res = await fetch(`/api/students/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as MutationResult;
}

export async function deleteStudentById(id: number): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`/api/students/${id}`, { method: 'DELETE' });
  return (await res.json()) as { ok: boolean; error?: string };
}

export async function simulateGradeAnalysis(payload: {
  name?: string;
  marks: Record<SubjectKey, string | number>;
}): Promise<{
  ok: boolean;
  analysis?: Omit<StudentRecord, 'id' | 'is_sample' | 'created_at'>;
  errors?: PythonValidationErrors;
  error?: string;
}> {
  const res = await fetch('/api/analyze-preview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return await res.json();
}

export async function clearSampleRecords(): Promise<{ ok: boolean; removed?: number }> {
  const res = await fetch('/api/samples/clear', { method: 'POST' });
  return await res.json();
}

export async function loadSampleRecords(): Promise<{ ok: boolean; added?: number }> {
  const res = await fetch('/api/samples/load', { method: 'POST' });
  return await res.json();
}

export async function clearAllRecords(): Promise<{ ok: boolean; removed?: number }> {
  const res = await fetch('/api/students/clear-all', { method: 'POST' });
  return await res.json();
}

export async function saveAppSettings(
  settings: AppSettings
): Promise<{ ok: boolean; settings?: AppSettings }> {
  const res = await fetch('/api/settings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  return await res.json();
}

function parseFilenameFromDisposition(headerValue: string | null, fallback: string): string {
  if (!headerValue) return fallback;
  const utfMatch = headerValue.match(/filename\*=UTF-8''([^;]+)/i);
  if (utfMatch && utfMatch[1]) {
    try {
      return decodeURIComponent(utfMatch[1].trim());
    } catch {
      // fall through
    }
  }
  const asciiMatch = headerValue.match(/filename="?([^";]+)"?/i);
  if (asciiMatch && asciiMatch[1]) {
    return asciiMatch[1].trim();
  }
  return fallback;
}

async function downloadPdfFromEndpoint(url: string, fallbackFilename: string): Promise<string> {
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/pdf' },
  });

  const contentType = response.headers.get('Content-Type') || '';

  if (!response.ok) {
    let errorMessage = `Failed to generate PDF (HTTP ${response.status}).`;
    if (contentType.includes('application/json')) {
      try {
        const errJson = (await response.json()) as { error?: string };
        if (errJson.error) errorMessage = errJson.error;
      } catch {
        // ignore JSON parse errors
      }
    }
    throw new Error(errorMessage);
  }

  if (!contentType.toLowerCase().includes('application/pdf')) {
    throw new Error('Server returned an invalid response instead of a PDF document.');
  }

  const blob = await response.blob();
  if (blob.size === 0) {
    throw new Error('Generated PDF file is empty.');
  }

  const signature = await blob.slice(0, 5).text();
  if (signature !== '%PDF-') {
    throw new Error('Downloaded data is not a valid PDF document.');
  }

  const filename = parseFilenameFromDisposition(
    response.headers.get('Content-Disposition'),
    fallbackFilename
  );

  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  }

  return filename;
}

export async function downloadStudentReportPdf(
  studentId: number,
  studentName: string
): Promise<string> {
  const safeName =
    studentName
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'Student';
  return downloadPdfFromEndpoint(
    `/api/students/${studentId}/pdf`,
    `Student_Report_${safeName}.pdf`
  );
}

export async function downloadArchivedReportPdf(filename: string): Promise<string> {
  return downloadPdfFromEndpoint(
    `/api/reports/file/${encodeURIComponent(filename)}`,
    filename
  );
}
