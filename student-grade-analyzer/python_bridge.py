"""
python_bridge.py
Command-line JSON bridge invoked by server.ts so that every calculation,
validation, SQLite query, and PDF generation runs through Python 3.
"""

import json
import sys
from typing import Any, Dict

import database
import grade_analyzer
import pdf_report


def handle_command(action: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    database.init_db()

    if action == "dashboard_state":
        students = database.get_all_students()
        analytics = grade_analyzer.calculate_class_analytics(students)
        settings = database.get_settings()
        pdfs = pdf_report.list_generated_pdfs()
        return {
            "ok": True,
            "students": students,
            "analytics": analytics,
            "settings": settings,
            "reports": pdfs,
        }

    elif action == "add_student":
        existing_regs = database.get_all_register_numbers()
        ok, result = grade_analyzer.register_student(payload, existing_regs)
        if not ok:
            return {"ok": False, "errors": result}
        created = database.create_student(result, is_sample=False)
        return {"ok": True, "student": created}

    elif action == "update_student":
        student_id = int(payload["id"])
        existing_student = database.get_student_by_id(student_id)
        if not existing_student:
            return {"ok": False, "error": "Student record not found."}

        existing_regs = database.get_all_register_numbers()
        ok, result = grade_analyzer.register_student(
            payload,
            existing_regs,
            ignore_register=existing_student["register_number"],
        )
        if not ok:
            return {"ok": False, "errors": result}

        updated = database.update_student(student_id, result)
        return {"ok": True, "student": updated}

    elif action == "delete_student":
        student_id = int(payload["id"])
        deleted = database.delete_student(student_id)
        return {"ok": deleted, "deleted": deleted}

    elif action == "simulate_grade":
        parsed_marks, mark_errors = grade_analyzer.validate_marks(payload.get("marks", {}))
        if mark_errors:
            return {"ok": False, "errors": {"mark_errors": mark_errors}}
        analyzed = grade_analyzer.analyze_student_performance(
            {
                "name": payload.get("name") or "Preview Student",
                "register_number": payload.get("register_number") or "PREVIEW",
                "department": payload.get("department") or "Computer Science",
                "academic_year": payload.get("academic_year") or "1st Year",
                "semester": payload.get("semester") or "Semester 1",
                "marks": parsed_marks,
            }
        )
        return {"ok": True, "analysis": analyzed}

    elif action == "generate_pdf":
        import os

        student_id = int(payload["id"])
        student = database.get_student_by_id(student_id)
        if not student:
            return {"ok": False, "error": "Student record not found."}
        settings = database.get_settings()
        pdf_path = pdf_report.generate_student_pdf(student, settings)
        return {
            "ok": True,
            "pdf_path": pdf_path,
            "filename": os.path.basename(pdf_path),
        }

    elif action == "clear_samples":
        removed = database.clear_sample_students()
        return {"ok": True, "removed": removed}

    elif action == "load_samples":
        added = database.load_sample_students()
        return {"ok": True, "added": added}

    elif action == "clear_all":
        removed = database.clear_all_students()
        return {"ok": True, "removed": removed}

    elif action == "save_settings":
        saved = database.save_settings(
            payload.get("institution_name", ""),
            payload.get("academic_term", ""),
        )
        return {"ok": True, "settings": saved}

    return {"ok": False, "error": f"Unknown action: {action}"}


def main() -> None:
    if len(sys.argv) < 2:
        print(json.dumps({"ok": False, "error": "Missing action argument"}))
        sys.exit(1)

    action = sys.argv[1]
    raw_stdin = sys.stdin.read().strip()
    payload = json.loads(raw_stdin) if raw_stdin else {}

    response = handle_command(action, payload)
    print(json.dumps(response))


if __name__ == "__main__":
    main()
