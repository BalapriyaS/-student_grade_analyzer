# Student Grade Analyzer — Academic Performance Management System

A full-stack academic performance management system built with **Python**, **SQLite**, **Chart.js**, and **PDF generation** (ReportLab / native Python PDF engine).

## Core Python Architecture

- `grade_analyzer.py`: Implements student detail validation, marks validation (`0–100`), total/average/percentage calculation, grading (`A+` to `F`), pass/fail evaluation (`>= 35` in every subject), performance feedback generation, and cohort analytics using Python functions, loops, conditionals, lists, and dictionaries.
- `database.py`: Manages permanent **SQLite** storage (`students.db`) across restarts, including sample seed data, CRUD operations, and institutional settings.
- `pdf_report.py`: Generates downloadable PDF mark sheets in `reports/` using **ReportLab** (with a built-in pure-Python PDF 1.4 fallback when ReportLab is not installed).
- `app.py`: Standalone **Flask** web server routing Jinja2 templates (`templates/`), static assets (`static/`), and PDF downloads.
- `python_bridge.py`: JSON CLI bridge invoked by `server.ts` so the live preview executes all calculations, SQLite queries, and PDF exports directly in Python 3.

## Running Standalone Flask Locally

```bash
cd student-grade-analyzer
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000` in your browser.
