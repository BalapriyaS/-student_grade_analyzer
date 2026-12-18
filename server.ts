import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const PYTHON_DIR = path.resolve(process.cwd(), 'student-grade-analyzer');
const PYTHON_BRIDGE = path.join(PYTHON_DIR, 'python_bridge.py');
const REPORTS_DIR = path.join(PYTHON_DIR, 'reports');

function runPythonBridge<T = Record<string, unknown>>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  return new Promise((resolve, reject) => {
    const proc = spawn('python3', [PYTHON_BRIDGE, action], {
      cwd: PYTHON_DIR,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString('utf8');
    });

    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
    });

    proc.on('error', (err) => {
      reject(new Error(`Failed to execute Python backend: ${err.message}`));
    });

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(stderr || `Python process exited with code ${code}`));
        return;
      }
      try {
        const parsed = JSON.parse(stdout.trim()) as T;
        resolve(parsed);
      } catch (err) {
        reject(new Error(`Invalid JSON from Python bridge: ${(err as Error).message}`));
      }
    });

    proc.stdin.write(JSON.stringify(payload));
    proc.stdin.end();
  });
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health & state endpoint powered by Python + SQLite
  app.get('/api/state', async (_req: Request, res: Response) => {
    try {
      const data = await runPythonBridge('dashboard_state');
      res.json(data);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // Register and analyze a new student in Python + SQLite
  app.post('/api/students', async (req: Request, res: Response) => {
    try {
      const result = await runPythonBridge<{ ok: boolean; errors?: unknown }>('add_student', req.body);
      if (!result.ok) {
        res.status(400).json(result);
        return;
      }
      res.status(201).json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // Update and re-analyze an existing student in Python + SQLite
  app.put('/api/students/:id', async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ ok: false, error: 'Invalid student ID.' });
        return;
      }
      const result = await runPythonBridge<{ ok: boolean }>('update_student', {
        ...req.body,
        id,
      });
      if (!result.ok) {
        res.status(400).json(result);
        return;
      }
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // Delete student from SQLite
  app.delete('/api/students/:id', async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ ok: false, error: 'Invalid student ID.' });
        return;
      }
      const result = await runPythonBridge<{ ok: boolean }>('delete_student', { id });
      if (!result.ok) {
        res.status(404).json({ ok: false, error: 'Student not found.' });
        return;
      }
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // Live Python Grade Analysis simulator (without saving to DB)
  app.post('/api/analyze-preview', async (req: Request, res: Response) => {
    try {
      const result = await runPythonBridge<{ ok: boolean }>('simulate_grade', req.body);
      if (!result.ok) {
        res.status(400).json(result);
        return;
      }
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // Generate & stream binary PDF report via Python
  app.get('/api/students/:id/pdf', async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ ok: false, error: 'Invalid student ID.' });
        return;
      }
      const result = await runPythonBridge<{
        ok: boolean;
        pdf_path?: string;
        filename?: string;
        error?: string;
      }>('generate_pdf', { id });

      if (!result.ok || !result.pdf_path || !fs.existsSync(result.pdf_path)) {
        res.status(404).json({ ok: false, error: result.error || 'Could not generate PDF.' });
        return;
      }

      const pdfBuffer = await fs.promises.readFile(result.pdf_path);
      if (pdfBuffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
        res.status(500).json({ ok: false, error: 'Generated file is not a valid PDF document.' });
        return;
      }

      const safeName = path.basename(result.filename || 'Student_Report.pdf');
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // Download previously generated PDF file from reports/ safely
  app.get('/api/reports/file/:filename', async (req: Request, res: Response) => {
    try {
      const filename = path.basename(req.params.filename);
      if (!filename.toLowerCase().endsWith('.pdf')) {
        res.status(400).json({ ok: false, error: 'Invalid PDF filename.' });
        return;
      }
      const fullPath = path.join(REPORTS_DIR, filename);
      if (!fs.existsSync(fullPath)) {
        res.status(404).json({ ok: false, error: 'Report file not found.' });
        return;
      }
      const pdfBuffer = await fs.promises.readFile(fullPath);
      if (pdfBuffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
        res.status(500).json({ ok: false, error: 'Stored file is not a valid PDF document.' });
        return;
      }
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', String(pdfBuffer.length));
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).send(pdfBuffer);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // Sample & data management actions
  app.post('/api/samples/clear', async (_req: Request, res: Response) => {
    try {
      const result = await runPythonBridge('clear_samples');
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.post('/api/samples/load', async (_req: Request, res: Response) => {
    try {
      const result = await runPythonBridge('load_samples');
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.post('/api/students/clear-all', async (_req: Request, res: Response) => {
    try {
      const result = await runPythonBridge('clear_all');
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.post('/api/settings', async (req: Request, res: Response) => {
    try {
      const result = await runPythonBridge('save_settings', req.body);
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  // Vite dev middleware or production static serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Student Grade Analyzer server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
