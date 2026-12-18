"""
grade_analyzer.py
Core Python module for Student Grade Analyzer.
Demonstrates variables, data types, conditionals, loops, functions, lists, and dictionaries.
"""

from typing import Any, Dict, List, Tuple

# Subject catalog stored as a list of dictionaries
SUBJECTS: List[Dict[str, Any]] = [
    {"key": "python", "name": "Python Programming", "code": "CS101", "max_marks": 100},
    {"key": "mathematics", "name": "Mathematics", "code": "MA102", "max_marks": 100},
    {"key": "english", "name": "English", "code": "EN103", "max_marks": 100},
    {"key": "physics", "name": "Physics", "code": "PH104", "max_marks": 100},
    {"key": "chemistry", "name": "Chemistry", "code": "CH105", "max_marks": 100},
]

PASS_MARK_PER_SUBJECT: int = 35
MAX_MARK_PER_SUBJECT: int = 100
TOTAL_MAX_MARKS: int = len(SUBJECTS) * MAX_MARK_PER_SUBJECT
GRADE_ORDER: List[str] = ["A+", "A", "B", "C", "D", "F"]


def validate_student_details(
    details: Dict[str, Any], existing_register_numbers: List[str] | None = None, ignore_register: str | None = None
) -> Dict[str, str]:
    """Validate required student registration fields and check for duplicate register numbers."""
    errors: Dict[str, str] = {}

    name = str(details.get("name", "")).strip()
    register_number = str(details.get("register_number", "")).strip().upper()
    department = str(details.get("department", "")).strip()
    academic_year = str(details.get("academic_year", "")).strip()
    semester = str(details.get("semester", "")).strip()

    if not name:
        errors["name"] = "Full name is required."
    elif len(name) < 2:
        errors["name"] = "Full name must be at least 2 characters long."

    if not register_number:
        errors["register_number"] = "Register number is required."
    elif not all(ch.isalnum() or ch == "-" for ch in register_number):
        errors["register_number"] = "Register number may only contain letters, digits, and hyphens."
    elif existing_register_numbers is not None:
        normalized_existing = [r.strip().upper() for r in existing_register_numbers]
        normalized_ignore = ignore_register.strip().upper() if ignore_register else None
        if register_number in normalized_existing and register_number != normalized_ignore:
            errors["register_number"] = f"Register number '{register_number}' already exists."

    if not department:
        errors["department"] = "Department is required."

    if not academic_year:
        errors["academic_year"] = "Academic year is required."

    if not semester:
        errors["semester"] = "Semester is required."

    return errors


def validate_marks(marks_input: Dict[str, Any]) -> Tuple[Dict[str, float], Dict[str, str]]:
    """Validate marks for all 5 subjects (must be numbers between 0 and 100)."""
    parsed_marks: Dict[str, float] = {}
    errors: Dict[str, str] = {}

    for subject in SUBJECTS:
        key = subject["key"]
        label = subject["name"]
        raw_value = marks_input.get(key)

        if raw_value is None or str(raw_value).strip() == "":
            errors[key] = f"Marks for {label} are required."
            continue

        try:
            numeric_mark = float(raw_value)
        except (ValueError, TypeError):
            errors[key] = f"Enter a valid numeric mark for {label}."
            continue

        if numeric_mark < 0 or numeric_mark > MAX_MARK_PER_SUBJECT:
            errors[key] = f"{label} marks must be between 0 and {MAX_MARK_PER_SUBJECT}."
            continue

        # Store integer if whole number, otherwise rounded to 2 decimal places
        rounded = round(numeric_mark, 2)
        parsed_marks[key] = int(rounded) if rounded.is_integer() else rounded

    return parsed_marks, errors


def calculate_total(marks: Dict[str, float]) -> float:
    """Calculate total marks across all subjects using a loop."""
    total: float = 0.0
    for subject in SUBJECTS:
        key = subject["key"]
        total += float(marks.get(key, 0))
    rounded = round(total, 2)
    return int(rounded) if rounded.is_integer() else rounded


def calculate_average(total_marks: float, subject_count: int = len(SUBJECTS)) -> float:
    """Calculate average marks per subject."""
    if subject_count <= 0:
        return 0.0
    return round(total_marks / subject_count, 2)


def calculate_percentage(total_marks: float, max_total: int = TOTAL_MAX_MARKS) -> float:
    """Calculate percentage score out of total maximum marks."""
    if max_total <= 0:
        return 0.0
    return round((total_marks / max_total) * 100, 2)


def calculate_grade(percentage: float, status: str = "PASS") -> str:
    """Determine letter grade based on percentage and overall pass/fail status."""
    if status == "FAIL":
        return "F"
    if percentage >= 90:
        return "A+"
    elif percentage >= 80:
        return "A"
    elif percentage >= 70:
        return "B"
    elif percentage >= 60:
        return "C"
    elif percentage >= 50:
        return "D"
    else:
        return "F"


def determine_pass_fail(marks: Dict[str, float], percentage: float) -> Tuple[str, List[str]]:
    """
    Determine PASS or FAIL status.
    Pass criteria: Student must score >= 35 in every subject and >= 50% overall.
    """
    failed_subjects: List[str] = []

    for subject in SUBJECTS:
        key = subject["key"]
        mark = float(marks.get(key, 0))
        if mark < PASS_MARK_PER_SUBJECT:
            failed_subjects.append(subject["name"])

    if len(failed_subjects) > 0 or percentage < 50:
        return "FAIL", failed_subjects

    return "PASS", failed_subjects


def evaluate_subject_breakdown(marks: Dict[str, float]) -> List[Dict[str, Any]]:
    """Evaluate individual subject marks, grades, pass/fail status, and remark."""
    breakdown: List[Dict[str, Any]] = []

    for subject in SUBJECTS:
        key = subject["key"]
        mark = float(marks.get(key, 0))
        subject_passed = mark >= PASS_MARK_PER_SUBJECT
        subject_status = "PASS" if subject_passed else "FAIL"
        subject_grade = calculate_grade(mark, "PASS" if subject_passed else "FAIL")

        if not subject_passed:
            remark = "Below Passing Threshold"
        elif mark >= 90:
            remark = "Outstanding"
        elif mark >= 80:
            remark = "Excellent"
        elif mark >= 70:
            remark = "Good"
        elif mark >= 60:
            remark = "Satisfactory"
        elif mark >= 50:
            remark = "Average"
        else:
            remark = "Marginal Pass"

        display_mark = int(mark) if float(mark).is_integer() else round(mark, 2)
        breakdown.append(
            {
                "key": key,
                "name": subject["name"],
                "code": subject["code"],
                "marks": display_mark,
                "max_marks": subject["max_marks"],
                "grade": subject_grade,
                "status": subject_status,
                "remark": remark,
            }
        )

    return breakdown


def generate_performance_report_summary(
    student_name: str,
    average: float,
    grade: str,
    status: str,
    failed_subjects: List[str],
) -> str:
    """Generate a tailored academic performance summary message based on actual results."""
    if status == "FAIL":
        if len(failed_subjects) > 0:
            subjects_text = ", ".join(failed_subjects)
            return (
                f"Needs academic attention. {student_name} achieved an average of {average:.1f}%, "
                f"but scored below the {PASS_MARK_PER_SUBJECT}-mark minimum in {subjects_text}, "
                f"resulting in an overall FAIL status."
            )
        return (
            f"Below passing standard. {student_name} achieved an overall average of {average:.1f}%, "
            f"which falls below the 50.0% aggregate requirement (Grade {grade})."
        )

    if grade == "A+":
        return (
            f"Outstanding academic performance. {student_name} excelled across all subjects with an "
            f"average of {average:.1f}% and earned Grade A+."
        )
    elif grade == "A":
        return (
            f"Excellent academic performance. {student_name} achieved an average of {average:.1f}% "
            f"and cleared every subject with strong consistency (Grade A)."
        )
    elif grade == "B":
        return (
            f"Very good academic performance. {student_name} attained an average of {average:.1f}% "
            f"and passed all subjects comfortably (Grade B)."
        )
    elif grade == "C":
        return (
            f"Satisfactory academic performance. {student_name} recorded an average of {average:.1f}% "
            f"with a PASS status (Grade C). Focused practice can raise scores further."
        )
    else:
        return (
            f"Pass standard achieved. {student_name} completed all subjects with an average of "
            f"{average:.1f}% (Grade D). Additional subject review is recommended."
        )


def analyze_student_performance(student_data: Dict[str, Any]) -> Dict[str, Any]:
    """Compute complete academic evaluation for a single student record."""
    marks = student_data["marks"]
    total_marks = calculate_total(marks)
    average_marks = calculate_average(total_marks, len(SUBJECTS))
    percentage = calculate_percentage(total_marks, TOTAL_MAX_MARKS)
    status, failed_subjects = determine_pass_fail(marks, percentage)
    grade = calculate_grade(percentage, status)
    subject_breakdown = evaluate_subject_breakdown(marks)
    summary = generate_performance_report_summary(
        student_name=student_data["name"],
        average=average_marks,
        grade=grade,
        status=status,
        failed_subjects=failed_subjects,
    )

    return {
        "name": str(student_data["name"]).strip(),
        "register_number": str(student_data["register_number"]).strip().upper(),
        "department": str(student_data["department"]).strip(),
        "academic_year": str(student_data["academic_year"]).strip(),
        "semester": str(student_data["semester"]).strip(),
        "marks": marks,
        "total_marks": total_marks,
        "average_marks": average_marks,
        "percentage": percentage,
        "grade": grade,
        "status": status,
        "failed_subjects": failed_subjects,
        "subject_breakdown": subject_breakdown,
        "performance_summary": summary,
    }


def register_student(
    payload: Dict[str, Any],
    existing_register_numbers: List[str],
    ignore_register: str | None = None,
) -> Tuple[bool, Dict[str, Any]]:
    """Validate student registration input and return full Python-analyzed record."""
    detail_errors = validate_student_details(
        payload,
        existing_register_numbers=existing_register_numbers,
        ignore_register=ignore_register,
    )
    parsed_marks, mark_errors = validate_marks(payload.get("marks", {}))

    if detail_errors or mark_errors:
        return False, {"detail_errors": detail_errors, "mark_errors": mark_errors}

    analyzed = analyze_student_performance(
        {
            "name": payload["name"],
            "register_number": payload["register_number"],
            "department": payload["department"],
            "academic_year": payload["academic_year"],
            "semester": payload["semester"],
            "marks": parsed_marks,
        }
    )
    return True, analyzed


def calculate_class_analytics(students: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Compute real-time cohort analytics, grade distribution, and subject averages."""
    total_students = len(students)

    grade_counts: Dict[str, int] = {grade: 0 for grade in GRADE_ORDER}

    if total_students == 0:
        return {
            "total_students": 0,
            "class_average": 0.0,
            "passed_count": 0,
            "failed_count": 0,
            "pass_percentage": 0.0,
            "fail_percentage": 0.0,
            "highest_student": None,
            "lowest_student": None,
            "grade_distribution": [{"grade": g, "count": 0} for g in GRADE_ORDER],
            "subject_averages": [
                {
                    "key": subj["key"],
                    "subject": subj["name"],
                    "code": subj["code"],
                    "average": 0.0,
                    "highest": 0,
                    "lowest": 0,
                    "pass_rate": 0.0,
                }
                for subj in SUBJECTS
            ],
            "student_comparison": [],
        }

    total_percentage_sum: float = 0.0
    passed_count: int = 0
    failed_count: int = 0

    for student in students:
        total_percentage_sum += float(student["percentage"])
        if student["status"] == "PASS":
            passed_count += 1
        else:
            failed_count += 1

        grade = student["grade"]
        if grade in grade_counts:
            grade_counts[grade] += 1

    class_average = round(total_percentage_sum / total_students, 2)
    pass_percentage = round((passed_count / total_students) * 100, 1)
    fail_percentage = round((failed_count / total_students) * 100, 1)

    sorted_students = sorted(students, key=lambda s: float(s["total_marks"]), reverse=True)
    highest_student = sorted_students[0]
    lowest_student = sorted_students[-1]

    subject_averages: List[Dict[str, Any]] = []
    for subj in SUBJECTS:
        key = subj["key"]
        scores = [float(s["marks"][key]) for s in students]
        avg_score = round(sum(scores) / total_students, 1)
        high_score = max(scores)
        low_score = min(scores)
        subj_passed = sum(1 for sc in scores if sc >= PASS_MARK_PER_SUBJECT)
        pass_rate = round((subj_passed / total_students) * 100, 1)

        subject_averages.append(
            {
                "key": key,
                "subject": subj["name"],
                "code": subj["code"],
                "average": avg_score,
                "highest": int(high_score) if high_score.is_integer() else high_score,
                "lowest": int(low_score) if low_score.is_integer() else low_score,
                "pass_rate": pass_rate,
            }
        )

    student_comparison = [
        {
            "name": s["name"],
            "register_number": s["register_number"],
            "percentage": s["percentage"],
            "grade": s["grade"],
            "status": s["status"],
        }
        for s in sorted_students[:12]
    ]

    return {
        "total_students": total_students,
        "class_average": class_average,
        "passed_count": passed_count,
        "failed_count": failed_count,
        "pass_percentage": pass_percentage,
        "fail_percentage": fail_percentage,
        "highest_student": highest_student,
        "lowest_student": lowest_student,
        "grade_distribution": [{"grade": g, "count": grade_counts[g]} for g in GRADE_ORDER],
        "subject_averages": subject_averages,
        "student_comparison": student_comparison,
    }
