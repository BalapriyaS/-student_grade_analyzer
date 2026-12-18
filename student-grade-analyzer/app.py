"""
app.py
Standalone Flask web application entry point for Student Grade Analyzer.
Run locally with:
    pip install -r requirements.txt
    python app.py
"""

import os
from flask import Flask, jsonify, redirect, render_template, request, send_file, url_for

import database
import grade_analyzer
import pdf_report

app = Flask(__name__)
app.config["JSON_SORT_KEYS"] = False


@app.before_request
def ensure_db_ready() -> None:
    database.init_db()


@app.route("/")
def dashboard():
    students = database.get_all_students()
    analytics = grade_analyzer.calculate_class_analytics(students)
    settings = database.get_settings()
    return render_template(
        "dashboard.html",
        students=students,
        analytics=analytics,
        settings=settings,
        active_page="overview",
    )


@app.route("/add-student", methods=["GET", "POST"])
def add_student():
    settings = database.get_settings()
    if request.method == "POST":
        payload = {
            "name": request.form.get("name", ""),
            "register_number": request.form.get("register_number", ""),
            "department": request.form.get("department", ""),
            "academic_year": request.form.get("academic_year", ""),
            "semester": request.form.get("semester", ""),
            "marks": {
                "python": request.form.get("python", ""),
                "mathematics": request.form.get("mathematics", ""),
                "english": request.form.get("english", ""),
                "physics": request.form.get("physics", ""),
                "chemistry": request.form.get("chemistry", ""),
            },
        }
        existing_regs = database.get_all_register_numbers()
        ok, result = grade_analyzer.register_student(payload, existing_regs)
        if not ok:
            return render_template(
                "add_student.html",
                errors=result,
                form_data=payload,
                settings=settings,
                active_page="add_student",
            ), 400

        created = database.create_student(result, is_sample=False)
        return redirect(url_for("student_details", student_id=created["id"]))

    return render_template(
        "add_student.html",
        errors={},
        form_data={},
        settings=settings,
        active_page="add_student",
    )


@app.route("/records")
def student_records():
    students = database.get_all_students()
    settings = database.get_settings()
    return render_template(
        "student_records.html",
        students=students,
        settings=settings,
        active_page="records",
    )


@app.route("/students/<int:student_id>")
def student_details(student_id: int):
    student = database.get_student_by_id(student_id)
    settings = database.get_settings()
    if not student:
        return redirect(url_for("student_records"))
    return render_template(
        "student_details.html",
        student=student,
        settings=settings,
        active_page="records",
    )


@app.route("/students/<int:student_id>/delete", methods=["POST"])
def delete_student_route(student_id: int):
    database.delete_student(student_id)
    return redirect(url_for("student_records"))


@app.route("/students/<int:student_id>/pdf")
@app.route("/api/students/<int:student_id>/pdf")
def download_student_pdf(student_id: int):
    import io

    student = database.get_student_by_id(student_id)
    if not student:
        return jsonify({"ok": False, "error": "Student record not found."}), 404
    try:
        settings = database.get_settings()
        pdf_bytes, filename = pdf_report.generate_student_pdf_bytes(student, settings)
        return send_file(
            io.BytesIO(pdf_bytes),
            mimetype="application/pdf",
            as_attachment=True,
            download_name=filename,
        )
    except Exception as exc:
        return jsonify({"ok": False, "error": f"Failed to generate PDF: {exc}"}), 500


@app.route("/analytics")
def analytics():
    students = database.get_all_students()
    analytics_data = grade_analyzer.calculate_class_analytics(students)
    settings = database.get_settings()
    return render_template(
        "analytics.html",
        students=students,
        analytics=analytics_data,
        settings=settings,
        active_page="analytics",
    )


@app.route("/reports")
def reports():
    students = database.get_all_students()
    generated_pdfs = pdf_report.list_generated_pdfs()
    settings = database.get_settings()
    return render_template(
        "reports.html",
        students=students,
        generated_pdfs=generated_pdfs,
        settings=settings,
        active_page="reports",
    )


@app.route("/api/state")
def api_state():
    students = database.get_all_students()
    return jsonify(
        {
            "ok": True,
            "students": students,
            "analytics": grade_analyzer.calculate_class_analytics(students),
            "settings": database.get_settings(),
            "reports": pdf_report.list_generated_pdfs(),
        }
    )


if __name__ == "__main__":
    database.init_db()
    app.run(host="0.0.0.0", port=5000, debug=True)
