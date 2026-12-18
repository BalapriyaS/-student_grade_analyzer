# Student Grade Analyzer
### Academic Performance Management & Automated Grade Analysis System

Student Grade Analyzer is a full-stack web application designed to simplify student academic record management, automate grade calculations, and provide meaningful insights into academic performance.

The application combines a modern React-based user interface with a Python Flask backend to manage student records, analyze subject-wise marks, calculate academic grades, determine pass/fail status, and generate downloadable PDF performance reports.

It provides an integrated platform for student information management, automated academic evaluation, and performance visualization.

---

## 1. Project Overview

Managing student academic records manually involves repetitive calculations, grade classification, record maintenance, and report preparation.

Student Grade Analyzer addresses these challenges by automating the academic evaluation process through a centralized web application.

Users can register students, enter subject-wise marks, calculate total and average scores, determine grades, monitor individual and class performance, and generate structured academic reports.

The application combines frontend development, Python programming, database management, and report generation to make academic performance tracking more efficient.

## 2. Problem Statement

Traditional academic evaluation methods often depend on spreadsheets and manual calculations. These approaches can result in calculation errors, inconsistent grading, inefficient student record management, and difficulties in analyzing academic performance.

A centralized academic management solution is needed to automate calculations, maintain structured student records, ensure consistent grade classification, and provide accessible academic performance insights.

## 3. Project Objectives

- Automate student marks calculation and grade assignment.
- Simplify student registration and academic record management.
- Evaluate subject-wise academic performance.
- Determine pass/fail status automatically.
- Generate individual student performance reports.
- Visualize overall class performance through analytics.
- Reduce manual calculation errors.
- Apply Python programming fundamentals to a practical application.

## 4. Key Features

### Dashboard & Overview
- Centralized academic performance dashboard.
- Total student statistics.
- Overall class average.
- Passed and failed student statistics.
- Recent student records.
- Grade distribution visualization.
- Subject-wise performance charts.

### Student Management
- Student registration and academic details.
- Subject-wise marks entry.
- Unique student register numbers.
- Search by student name or register number.
- Filter records by grade and result status.
- Edit student information and marks.
- Delete student records.

### Automated Grade Analysis
- Automatic total marks calculation.
- Average and percentage calculation.
- Subject-wise performance evaluation.
- Automatic grade assignment.
- Pass/fail status determination.
- Marks validation.

### Performance Analytics
- Overall class performance analysis.
- Highest and lowest student performance.
- Grade distribution analysis.
- Subject-wise performance comparison.
- Pass/fail percentage visualization.

### Student Performance Reports
- Individual student performance reports.
- Subject-wise marks breakdown.
- Total and average marks summary.
- Overall grade and result status.
- Downloadable PDF reports.
- Printable academic summaries.

## 5. Grading System

The application uses the following grading criteria:

| Average Percentage | Grade |
|:---:|:---:|
| 90–100 | A+ |
| 80–89 | A |
| 70–79 | B |
| 60–69 | C |
| 50–59 | D |
| Below 50 | F |

**Pass/Fail Criteria:**

A student must score at least 35 marks in every subject to achieve PASS status.

If a student scores below 35 in any subject, the overall result is classified as FAIL.

## 6. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Frontend Build Tool | Vite |
| Backend | Python, Flask |
| Database | SQLite |
| PDF Generation | ReportLab |
| Frontend Runtime | Bun |
| Version Control | Git, GitHub |
| Development Environment | Visual Studio Code |

## 7. System Architecture

```text
              STUDENT GRADE ANALYZER
                         |
                 REACT FRONTEND
                         |
                  TYPESCRIPT
                         |
                   FLASK API
                         |
                  PYTHON BACKEND
                         |
                GRADE ANALYZER
                         |
               STUDENT DATA PROCESSING
                         |
                   SQLITE DB
                         |
                PERFORMANCE ANALYSIS
                         |
                  PDF GENERATION
                         |
                 STUDENT REPORTS
```

## 8. Python Concepts Implemented

The project demonstrates fundamental Python programming concepts through practical implementation.

| Python Concept | Application |
|---|---|
| Variables | Storing student information and marks |
| Data Types | Handling names, numbers and percentages |
| Conditional Statements | Grade and pass/fail determination |
| Loops | Processing subject-wise marks |
| Functions | Organizing calculation operations |
| Lists | Managing subject marks |
| Dictionaries | Organizing student information |

## 9. Project Structure

```text
student_grade_analyzer/
│
├── src/
│   ├── components/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── student-grade-analyzer/
│   ├── templates/
│   ├── static/
│   ├── reports/
│   │
│   ├── app.py
│   ├── database.py
│   ├── grade_analyzer.py
│   ├── pdf_report.py
│   ├── python_bridge.py
│   ├── requirements.txt
│   ├── students.db
│   └── README.md
│
├── index.html
├── server.ts
├── package.json
├── bun.lock
├── tsconfig.json
├── vite.config.ts
├── metadata.json
├── .env.example
└── .gitignore
```

## 10. Installation & Setup

### Prerequisites

- Python 3.x
- Node.js
- Bun
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/BalapriyaS/student-grade-analyzer.git
```

### Step 2: Navigate to the Project

```bash
cd student-grade-analyzer
```

### Step 3: Install Frontend Dependencies

```bash
bun install
```

### Step 4: Set Up the Python Backend

Navigate to the backend directory:

```bash
cd student-grade-analyzer
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```bash
venv\Scripts\activate
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

### Step 5: Start the Python Backend

```bash
python app.py
```

### Step 6: Start the Frontend

Open another terminal in the main project directory:

```bash
bun run dev
```

Open the local development URL displayed in the terminal.

**Note:** The frontend and backend must be configured to communicate through the appropriate API or Python bridge.

## 11. Application Workflow

1. Access the academic performance dashboard.
2. Register student information.
3. Enter subject-wise marks.
4. Validate the entered marks.
5. Calculate total and average scores.
6. Determine the overall grade.
7. Evaluate pass/fail status.
8. Store student academic records.
9. Display individual and class performance analytics.
10. Generate downloadable PDF reports.

## 12. Testing & Validation

The application should be tested using the following scenarios:

- Student registration with valid information.
- Marks validation between 0 and 100.
- Accurate total and average calculations.
- Correct grade classification.
- Pass/fail evaluation.
- Duplicate register number validation.
- Student searching and filtering.
- Editing and deleting student records.
- Dashboard statistics synchronization.
- PDF report generation.
- Database persistence after restarting the application.

## 13. Future Enhancements

- Semester-wise academic performance tracking.
- Student login and personalized dashboards.
- Excel report generation.
- Advanced academic performance comparison.
- Automated academic improvement recommendations.
- Integration with institutional student information systems.
- Cloud-based database integration.
