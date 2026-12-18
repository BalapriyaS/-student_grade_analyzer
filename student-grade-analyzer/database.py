"""
database.py
SQLite persistence layer for Student Grade Analyzer.
Stores student records, subject marks, calculated grades, and application settings permanently.
"""

import os
import sqlite3
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from grade_analyzer import analyze_student_performance

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "students.db")


def get_connection() -> sqlite3.Connection:
    """Create a SQLite connection with Row factory enabled."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Initialize SQLite tables and seed sample demonstration records on first run."""
    with get_connection() as conn:
        cursor = conn.cursor()

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS students (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                register_number TEXT NOT NULL UNIQUE,
                department TEXT NOT NULL,
                academic_year TEXT NOT NULL,
                semester TEXT NOT NULL,
                python_marks REAL NOT NULL,
                mathematics_marks REAL NOT NULL,
                english_marks REAL NOT NULL,
                physics_marks REAL NOT NULL,
                chemistry_marks REAL NOT NULL,
                total_marks REAL NOT NULL,
                average_marks REAL NOT NULL,
                percentage REAL NOT NULL,
                grade TEXT NOT NULL,
                status TEXT NOT NULL,
                is_sample INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            )
            """
        )

        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS app_meta (
                meta_key TEXT PRIMARY KEY,
                meta_value TEXT NOT NULL
            )
            """
        )

        cursor.execute(
            "INSERT OR IGNORE INTO app_meta (meta_key, meta_value) VALUES (?, ?)",
            ("institution_name", "Department of Computer Science & Engineering"),
        )
        cursor.execute(
            "INSERT OR IGNORE INTO app_meta (meta_key, meta_value) VALUES (?, ?)",
            ("academic_term", "Academic Year 2026–2027"),
        )

        # Seed sample records only once on initial setup
        cursor.execute("SELECT meta_value FROM app_meta WHERE meta_key = ?", ("seeded_initial",))
        seeded = cursor.fetchone()
        if seeded is None:
            _insert_sample_records(conn)
            cursor.execute(
                "INSERT INTO app_meta (meta_key, meta_value) VALUES (?, ?)",
                ("seeded_initial", "1"),
            )
        else:
            # Ensure existing sample rows reflect updated short Tamil first names in-place
            for seed in _sample_seed_payloads():
                cursor.execute(
                    "UPDATE students SET name = ? WHERE register_number = ? AND is_sample = 1 AND name != ?",
                    (seed["name"], seed["register_number"], seed["name"]),
                )

        conn.commit()


def _sample_seed_payloads() -> List[Dict[str, Any]]:
    """Return realistic sample student records processed through Python grade analyzer."""
    return [
        {
            "name": "Priya",
            "register_number": "24CS101",
            "department": "Computer Science",
            "academic_year": "2nd Year",
            "semester": "Semester 3",
            "marks": {"python": 94, "mathematics": 91, "english": 89, "physics": 92, "chemistry": 90},
        },
        {
            "name": "Kavin",
            "register_number": "24CS102",
            "department": "Computer Science",
            "academic_year": "2nd Year",
            "semester": "Semester 3",
            "marks": {"python": 88, "mathematics": 82, "english": 79, "physics": 84, "chemistry": 81},
        },
        {
            "name": "Nila",
            "register_number": "24EC204",
            "department": "Electronics & Communication",
            "academic_year": "2nd Year",
            "semester": "Semester 4",
            "marks": {"python": 76, "mathematics": 74, "english": 82, "physics": 71, "chemistry": 69},
        },
        {
            "name": "Arjun",
            "register_number": "24IT118",
            "department": "Information Technology",
            "academic_year": "1st Year",
            "semester": "Semester 2",
            "marks": {"python": 65, "mathematics": 58, "english": 69, "physics": 61, "chemistry": 64},
        },
        {
            "name": "Divya",
            "register_number": "24DS042",
            "department": "Data Science",
            "academic_year": "1st Year",
            "semester": "Semester 2",
            "marks": {"python": 56, "mathematics": 52, "english": 61, "physics": 49, "chemistry": 54},
        },
        {
            "name": "Surya",
            "register_number": "24CS115",
            "department": "Computer Science",
            "academic_year": "2nd Year",
            "semester": "Semester 3",
            "marks": {"python": 78, "mathematics": 28, "english": 72, "physics": 64, "chemistry": 61},
        },
        {
            "name": "Keerthi",
            "register_number": "24ME089",
            "department": "Mechanical Engineering",
            "academic_year": "1st Year",
            "semester": "Semester 1",
            "marks": {"python": 44, "mathematics": 39, "english": 52, "physics": 31, "chemistry": 42},
        },
        {
            "name": "Hari",
            "register_number": "24CS129",
            "department": "Computer Science",
            "academic_year": "2nd Year",
            "semester": "Semester 3",
            "marks": {"python": 91, "mathematics": 87, "english": 84, "physics": 88, "chemistry": 86},
        },
    ]


def _insert_sample_records(conn: sqlite3.Connection) -> int:
    """Insert sample student records while skipping duplicate register numbers."""
    cursor = conn.cursor()
    inserted = 0
    for index, seed in enumerate(_sample_seed_payloads()):
        cursor.execute(
            "SELECT id FROM students WHERE register_number = ?",
            (seed["register_number"],),
        )
        if cursor.fetchone() is not None:
            continue

        analyzed = analyze_student_performance(seed)
        timestamp = f"2026-12-{10 + index:02d}T10:00:00+00:00"
        _execute_student_insert(cursor, analyzed, is_sample=True, created_at=timestamp)
        inserted += 1
    return inserted


def _execute_student_insert(
    cursor: sqlite3.Cursor,
    analyzed: Dict[str, Any],
    is_sample: bool = False,
    created_at: Optional[str] = None,
) -> int:
    """Helper to insert an analyzed student record into SQLite."""
    marks = analyzed["marks"]
    timestamp = created_at or datetime.now(timezone.utc).isoformat()
    cursor.execute(
        """
        INSERT INTO students (
            name, register_number, department, academic_year, semester,
            python_marks, mathematics_marks, english_marks, physics_marks, chemistry_marks,
            total_marks, average_marks, percentage, grade, status, is_sample, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            analyzed["name"],
            analyzed["register_number"],
            analyzed["department"],
            analyzed["academic_year"],
            analyzed["semester"],
            marks["python"],
            marks["mathematics"],
            marks["english"],
            marks["physics"],
            marks["chemistry"],
            analyzed["total_marks"],
            analyzed["average_marks"],
            analyzed["percentage"],
            analyzed["grade"],
            analyzed["status"],
            1 if is_sample else 0,
            timestamp,
        ),
    )
    return int(cursor.lastrowid)


def _format_num(val: float) -> float | int:
    num = float(val)
    return int(num) if num.is_integer() else round(num, 2)


def _row_to_student_dict(row: sqlite3.Row) -> Dict[str, Any]:
    """Convert a SQLite row into a fully enriched student dictionary via Python grade analyzer."""
    marks = {
        "python": _format_num(row["python_marks"]),
        "mathematics": _format_num(row["mathematics_marks"]),
        "english": _format_num(row["english_marks"]),
        "physics": _format_num(row["physics_marks"]),
        "chemistry": _format_num(row["chemistry_marks"]),
    }

    analyzed = analyze_student_performance(
        {
            "name": row["name"],
            "register_number": row["register_number"],
            "department": row["department"],
            "academic_year": row["academic_year"],
            "semester": row["semester"],
            "marks": marks,
        }
    )

    analyzed["id"] = int(row["id"])
    analyzed["is_sample"] = bool(row["is_sample"])
    analyzed["created_at"] = row["created_at"]
    return analyzed


def get_all_students() -> List[Dict[str, Any]]:
    """Fetch all students ordered by most recently created."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM students ORDER BY id DESC")
        rows = cursor.fetchall()
        return [_row_to_student_dict(row) for row in rows]


def get_student_by_id(student_id: int) -> Optional[Dict[str, Any]]:
    """Fetch a single student record by primary key ID."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
        row = cursor.fetchone()
        return _row_to_student_dict(row) if row else None


def get_all_register_numbers() -> List[str]:
    """Fetch all existing register numbers for duplicate prevention."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT register_number FROM students")
        return [row["register_number"] for row in cursor.fetchall()]


def create_student(analyzed_data: Dict[str, Any], is_sample: bool = False) -> Dict[str, Any]:
    """Persist a validated, Python-analyzed student record into SQLite."""
    with get_connection() as conn:
        cursor = conn.cursor()
        new_id = _execute_student_insert(cursor, analyzed_data, is_sample=is_sample)
        conn.commit()
    created = get_student_by_id(new_id)
    assert created is not None
    return created


def update_student(student_id: int, analyzed_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Update an existing student record and recalculate stored columns."""
    marks = analyzed_data["marks"]
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE students
            SET name = ?,
                register_number = ?,
                department = ?,
                academic_year = ?,
                semester = ?,
                python_marks = ?,
                mathematics_marks = ?,
                english_marks = ?,
                physics_marks = ?,
                chemistry_marks = ?,
                total_marks = ?,
                average_marks = ?,
                percentage = ?,
                grade = ?,
                status = ?,
                is_sample = 0
            WHERE id = ?
            """,
            (
                analyzed_data["name"],
                analyzed_data["register_number"],
                analyzed_data["department"],
                analyzed_data["academic_year"],
                analyzed_data["semester"],
                marks["python"],
                marks["mathematics"],
                marks["english"],
                marks["physics"],
                marks["chemistry"],
                analyzed_data["total_marks"],
                analyzed_data["average_marks"],
                analyzed_data["percentage"],
                analyzed_data["grade"],
                analyzed_data["status"],
                student_id,
            ),
        )
        conn.commit()
        if cursor.rowcount == 0:
            return None
    return get_student_by_id(student_id)


def delete_student(student_id: int) -> bool:
    """Delete a student record by ID."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM students WHERE id = ?", (student_id,))
        conn.commit()
        return cursor.rowcount > 0


def clear_sample_students() -> int:
    """Delete all sample demonstration records while preserving user-added students."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM students WHERE is_sample = 1")
        conn.commit()
        return cursor.rowcount


def clear_all_students() -> int:
    """Delete all student records."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("DELETE FROM students")
        conn.commit()
        return cursor.rowcount


def load_sample_students() -> int:
    """Restore sample demonstration records without overwriting existing register numbers."""
    with get_connection() as conn:
        count = _insert_sample_records(conn)
        conn.commit()
        return count


def get_settings() -> Dict[str, str]:
    """Read persisted academic settings."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT meta_key, meta_value FROM app_meta")
        rows = {row["meta_key"]: row["meta_value"] for row in cursor.fetchall()}
        return {
            "institution_name": rows.get(
                "institution_name", "Department of Computer Science & Engineering"
            ),
            "academic_term": rows.get("academic_term", "Academic Year 2026–2027"),
        }


def save_settings(institution_name: str, academic_term: str) -> Dict[str, str]:
    """Persist academic settings in SQLite."""
    inst = institution_name.strip() or "Department of Computer Science & Engineering"
    term = academic_term.strip() or "Academic Year 2026–2027"
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT OR REPLACE INTO app_meta (meta_key, meta_value) VALUES (?, ?)",
            ("institution_name", inst),
        )
        cursor.execute(
            "INSERT OR REPLACE INTO app_meta (meta_key, meta_value) VALUES (?, ?)",
            ("academic_term", term),
        )
        conn.commit()
    return {"institution_name": inst, "academic_term": term}
