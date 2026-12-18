"""
pdf_report.py
Python PDF generator for Student Grade Analyzer.
Uses ReportLab with io.BytesIO when installed, and includes a compliant
pure-Python PDF 1.4 BytesIO engine as fallback when ReportLab is unavailable.
"""

import io
import os
from datetime import datetime
from typing import Any, Dict, List, Tuple

from grade_analyzer import PASS_MARK_PER_SUBJECT, TOTAL_MAX_MARKS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REPORTS_DIR = os.path.join(BASE_DIR, "reports")
os.makedirs(REPORTS_DIR, exist_ok=True)


def _safe_filename(text: str) -> str:
    cleaned = "".join(ch if ch.isalnum() or ch in ("-", "_") else "_" for ch in str(text).strip())
    while "__" in cleaned:
        cleaned = cleaned.replace("__", "_")
    return cleaned.strip("_") or "Student"


def build_report_filename(student: Dict[str, Any]) -> str:
    """Create a meaningful PDF filename such as Student_Report_Priya_Sharma.pdf."""
    safe_name = _safe_filename(student.get("name", "Student"))
    return f"Student_Report_{safe_name}.pdf"


def _sanitize_latin1(text: str) -> str:
    """Normalize common Unicode punctuation so WinAnsi/latin-1 renders cleanly without '?'."""
    replacements = {
        "\u2013": "-",
        "\u2014": "--",
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2022": "-",
        "\u00b7": "-",
    }
    out = str(text)
    for src, dst in replacements.items():
        out = out.replace(src, dst)
    return out


def _wrap_text(text: str, max_chars: int) -> List[str]:
    words = _sanitize_latin1(text).split()
    lines: List[str] = []
    current = ""
    for word in words:
        if len(current) + len(word) + 1 <= max_chars:
            current = f"{current} {word}".strip()
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def generate_student_pdf_bytes(student: Dict[str, Any], settings: Dict[str, str]) -> Tuple[bytes, str]:
    """Generate a valid PDF into an in-memory BytesIO buffer and return (pdf_bytes, filename)."""
    filename = build_report_filename(student)
    buffer = io.BytesIO()

    try:
        from reportlab.lib import colors
        from reportlab.lib.pagesizes import A4
        from reportlab.pdfgen import canvas

        _generate_with_reportlab(buffer, student, settings, colors, A4, canvas)
    except ImportError:
        _generate_native_pdf(buffer, student, settings)

    pdf_bytes = buffer.getvalue()
    if not pdf_bytes.startswith(b"%PDF-"):
        raise ValueError("Generated output is not a valid PDF document.")

    return pdf_bytes, filename


def generate_student_pdf(student: Dict[str, Any], settings: Dict[str, str]) -> str:
    """Generate PDF bytes via BytesIO, save to reports/, and return the saved file path."""
    pdf_bytes, filename = generate_student_pdf_bytes(student, settings)
    output_path = os.path.join(REPORTS_DIR, filename)
    with open(output_path, "wb") as f:
        f.write(pdf_bytes)
    return output_path


def _generate_with_reportlab(
    target: io.BytesIO,
    student: Dict[str, Any],
    settings: Dict[str, str],
    colors: Any,
    A4: Any,
    canvas_mod: Any,
) -> None:
    """Generate a structured academic report PDF using ReportLab into BytesIO."""
    c = canvas_mod.Canvas(target, pagesize=A4)
    c.setTitle(f"Student Grade Analyzer - {student['name']}")
    c.setAuthor("Student Grade Analyzer")

    width, height = A4
    margin = 44
    content_width = width - 2 * margin

    # Navy Blue Header (#172554)
    c.setFillColor(colors.HexColor("#172554"))
    c.rect(0, height - 88, width, 88, fill=1, stroke=0)

    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 18)
    c.drawString(margin, height - 38, "Student Grade Analyzer")
    c.setFont("Helvetica", 10)
    c.setFillColor(colors.HexColor("#CBD5E1"))
    c.drawString(margin, height - 56, "Academic Performance Report")

    inst = _sanitize_latin1(settings.get("institution_name", "Department of Academic Assessment"))
    term = _sanitize_latin1(settings.get("academic_term", "Academic Year 2026-2027"))
    c.drawRightString(width - margin, height - 40, inst[:45])
    c.drawRightString(width - margin, height - 56, term[:45])

    # Student Information Card
    y = height - 114
    c.setFillColor(colors.HexColor("#F8FAFC"))
    c.setStrokeColor(colors.HexColor("#CBD5E1"))
    c.setLineWidth(0.8)
    c.rect(margin, y - 78, content_width, 78, fill=1, stroke=1)

    c.setFillColor(colors.HexColor("#64748B"))
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin + 14, y - 18, "STUDENT NAME")
    c.drawString(margin + 205, y - 18, "REGISTER NUMBER")
    c.drawString(margin + 345, y - 18, "DEPARTMENT")

    c.setFillColor(colors.HexColor("#1E293B"))
    c.setFont("Helvetica-Bold", 11)
    c.drawString(margin + 14, y - 33, _sanitize_latin1(str(student["name"]))[:28])
    c.setFont("Courier-Bold", 11)
    c.drawString(margin + 205, y - 33, _sanitize_latin1(str(student["register_number"])))
    c.setFont("Helvetica", 10)
    c.drawString(margin + 345, y - 33, _sanitize_latin1(str(student["department"]))[:26])

    c.setFillColor(colors.HexColor("#64748B"))
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin + 14, y - 52, "ACADEMIC YEAR & SEMESTER")
    c.drawString(margin + 205, y - 52, "OVERALL GRADE")
    c.drawString(margin + 345, y - 52, "PASS / FAIL STATUS")

    c.setFillColor(colors.HexColor("#1E293B"))
    c.setFont("Helvetica", 10)
    c.drawString(
        margin + 14,
        y - 67,
        _sanitize_latin1(f"{student['academic_year']} - {student['semester']}"),
    )
    c.setFont("Helvetica-Bold", 11)
    c.drawString(margin + 205, y - 67, str(student["grade"]))

    status_hex = "#16A34A" if student["status"] == "PASS" else "#DC2626"
    c.setFillColor(colors.HexColor(status_hex))
    c.drawString(margin + 345, y - 67, str(student["status"]))

    # Summary Metric Cards
    y -= 98
    box_w = (content_width - 24) / 4
    kpis = [
        ("TOTAL MARKS", f"{student['total_marks']} / {TOTAL_MAX_MARKS}"),
        ("AVERAGE PERCENTAGE", f"{student['percentage']:.2f}%"),
        ("OVERALL GRADE", str(student["grade"])),
        ("FINAL RESULT", str(student["status"])),
    ]
    for i, (label, val) in enumerate(kpis):
        bx = margin + i * (box_w + 8)
        c.setFillColor(colors.white)
        c.setStrokeColor(colors.HexColor("#CBD5E1"))
        c.rect(bx, y - 48, box_w, 48, fill=1, stroke=1)
        c.setFillColor(colors.HexColor("#64748B"))
        c.setFont("Helvetica-Bold", 7.5)
        c.drawString(bx + 10, y - 16, label)
        c.setFillColor(
            colors.HexColor(status_hex if label == "FINAL RESULT" else "#172554")
        )
        c.setFont("Helvetica-Bold", 12)
        c.drawString(bx + 10, y - 35, val)

    # Subject-Wise Marks Table
    y -= 78
    c.setFillColor(colors.HexColor("#172554"))
    c.setFont("Helvetica-Bold", 11.5)
    c.drawString(margin, y, "Subject-Wise Marks Breakdown")

    y -= 16
    c.setFillColor(colors.HexColor("#F1F5F9"))
    c.setStrokeColor(colors.HexColor("#CBD5E1"))
    c.rect(margin, y - 24, content_width, 24, fill=1, stroke=1)

    c.setFillColor(colors.HexColor("#1E293B"))
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 10, y - 15, "CODE")
    c.drawString(margin + 56, y - 15, "SUBJECT")
    c.drawRightString(margin + 230, y - 15, "MARKS")
    c.drawString(margin + 248, y - 15, "PROGRESS")
    c.drawCentredString(margin + 356, y - 15, "GRADE")
    c.drawString(margin + 386, y - 15, "REMARK")
    c.drawRightString(width - margin - 10, y - 15, "STATUS")

    y -= 24
    for idx, subj in enumerate(student["subject_breakdown"]):
        row_h = 28
        if idx % 2 == 1:
            c.setFillColor(colors.HexColor("#F8FAFC"))
            c.rect(margin, y - row_h, content_width, row_h, fill=1, stroke=0)
        c.setStrokeColor(colors.HexColor("#E2E8F0"))
        c.line(margin, y - row_h, width - margin, y - row_h)

        c.setFillColor(colors.HexColor("#64748B"))
        c.setFont("Courier", 9)
        c.drawString(margin + 10, y - 18, subj["code"])

        c.setFillColor(colors.HexColor("#1E293B"))
        c.setFont("Helvetica-Bold", 9.5)
        c.drawString(margin + 56, y - 18, subj["name"])

        c.setFont("Courier-Bold", 9.5)
        c.drawRightString(margin + 230, y - 18, f"{subj['marks']} / {subj['max_marks']}")

        # Visual progress bar
        bar_x = margin + 248
        bar_y = y - 16
        bar_w = 78
        bar_h = 6
        c.setFillColor(colors.HexColor("#E2E8F0"))
        c.rect(bar_x, bar_y, bar_w, bar_h, fill=1, stroke=0)
        fill_pct = max(0.0, min(100.0, float(subj["marks"]))) / 100.0
        bar_color = "#DC2626" if subj["status"] == "FAIL" else "#6366F1"
        c.setFillColor(colors.HexColor(bar_color))
        c.rect(bar_x, bar_y, bar_w * fill_pct, bar_h, fill=1, stroke=0)

        c.setFillColor(colors.HexColor("#1E293B"))
        c.setFont("Helvetica-Bold", 9.5)
        c.drawCentredString(margin + 356, y - 18, subj["grade"])

        c.setFont("Helvetica", 8)
        c.setFillColor(colors.HexColor("#475569"))
        c.drawString(margin + 386, y - 18, subj["remark"][:18])

        c.setFont("Helvetica-Bold", 9)
        c.setFillColor(colors.HexColor("#16A34A" if subj["status"] == "PASS" else "#DC2626"))
        c.drawRightString(width - margin - 10, y - 18, subj["status"])

        y -= row_h

    # Aggregate Total Row
    c.setFillColor(colors.HexColor("#F1F5F9"))
    c.setStrokeColor(colors.HexColor("#CBD5E1"))
    c.rect(margin, y - 26, content_width, 26, fill=1, stroke=1)
    c.setFillColor(colors.HexColor("#172554"))
    c.setFont("Helvetica-Bold", 9.5)
    c.drawString(margin + 56, y - 17, "Aggregate Total")
    c.setFont("Courier-Bold", 9.5)
    c.drawRightString(margin + 230, y - 17, f"{student['total_marks']} / {TOTAL_MAX_MARKS}")
    c.setFont("Helvetica-Bold", 9.5)
    c.drawCentredString(margin + 356, y - 17, str(student["grade"]))
    c.drawRightString(width - margin - 10, y - 17, f"{student['percentage']:.2f}%")

    # Performance Summary Callout
    y -= 56
    c.setFillColor(colors.HexColor("#F8FAFC"))
    c.setStrokeColor(colors.HexColor("#CBD5E1"))
    c.rect(margin, y - 74, content_width, 74, fill=1, stroke=1)

    c.setFillColor(colors.HexColor("#172554"))
    c.setFont("Helvetica-Bold", 10)
    c.drawString(margin + 14, y - 20, "Performance Summary")

    c.setFillColor(colors.HexColor("#1E293B"))
    c.setFont("Helvetica", 9.5)
    lines = _wrap_text(student["performance_summary"], 82)
    for line_idx, line in enumerate(lines[:3]):
        c.drawString(margin + 14, y - 36 - line_idx * 13, line)

    # Footer with Page Number
    c.setStrokeColor(colors.HexColor("#E2E8F0"))
    c.line(margin, 52, width - margin, 52)
    c.setFillColor(colors.HexColor("#64748B"))
    c.setFont("Helvetica", 8)
    c.drawString(
        margin,
        36,
        f"Student Grade Analyzer  |  Pass Criteria: Min {PASS_MARK_PER_SUBJECT}/100 per subject  |  Generated {datetime.now().strftime('%Y-%m-%d')}",
    )
    c.drawRightString(width - margin, 36, "Page 1 of 1")
    c.showPage()
    c.save()


def _pdf_escape(text: str) -> str:
    clean = _sanitize_latin1(text)
    return clean.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def _generate_native_pdf(
    target: io.BytesIO, student: Dict[str, Any], settings: Dict[str, str]
) -> None:
    """
    Standards-compliant pure-Python PDF 1.4 writer into BytesIO when ReportLab is absent.
    Includes WinAnsiEncoding, exact 20-byte xref table entries, and matching layout.
    """
    width = 595
    height = 842
    margin = 44
    content_width = width - 2 * margin
    ops: List[str] = ["0.75 w"]

    def rect(x: float, y: float, w: float, h: float, fill_rgb=None, stroke_rgb=None) -> None:
        ops.append("q")
        if fill_rgb:
            ops.append(f"{fill_rgb[0]:.3f} {fill_rgb[1]:.3f} {fill_rgb[2]:.3f} rg")
        if stroke_rgb:
            ops.append(f"{stroke_rgb[0]:.3f} {stroke_rgb[1]:.3f} {stroke_rgb[2]:.3f} RG")
        op = "B" if (fill_rgb and stroke_rgb) else ("f" if fill_rgb else "S")
        ops.append(f"{x:.2f} {y:.2f} {w:.2f} {h:.2f} re {op}")
        ops.append("Q")

    def line(x1: float, y1: float, x2: float, y2: float, stroke_rgb=(0.886, 0.910, 0.941)) -> None:
        ops.append("q")
        ops.append(f"{stroke_rgb[0]:.3f} {stroke_rgb[1]:.3f} {stroke_rgb[2]:.3f} RG")
        ops.append(f"{x1:.2f} {y1:.2f} m {x2:.2f} {y2:.2f} l S")
        ops.append("Q")

    def text(
        x: float,
        y: float,
        value: str,
        font: str = "F1",
        size: int = 10,
        rgb=(0.118, 0.161, 0.231),
    ) -> None:
        safe = _pdf_escape(str(value))
        ops.append(
            f"BT /{font} {size} Tf {rgb[0]:.3f} {rgb[1]:.3f} {rgb[2]:.3f} rg {x:.2f} {y:.2f} Td ({safe}) Tj ET"
        )

    # Navy Blue Header (#172554)
    rect(0, height - 88, width, 88, fill_rgb=(0.090, 0.145, 0.329))
    text(margin, height - 38, "Student Grade Analyzer", font="F2", size=18, rgb=(1, 1, 1))
    text(margin, height - 56, "Academic Performance Report", font="F1", size=10, rgb=(0.796, 0.835, 0.882))

    inst = _sanitize_latin1(settings.get("institution_name", "Department of Academic Assessment"))
    term = _sanitize_latin1(settings.get("academic_term", "Academic Year 2026-2027"))
    text(width - margin - 200, height - 40, inst[:36], font="F1", size=9, rgb=(0.796, 0.835, 0.882))
    text(width - margin - 200, height - 56, term[:36], font="F1", size=9, rgb=(0.796, 0.835, 0.882))

    # Student Information Box
    y = height - 114
    rect(margin, y - 78, content_width, 78, fill_rgb=(0.973, 0.980, 0.988), stroke_rgb=(0.796, 0.835, 0.882))

    text(margin + 14, y - 18, "STUDENT NAME", font="F2", size=8, rgb=(0.392, 0.455, 0.545))
    text(margin + 205, y - 18, "REGISTER NUMBER", font="F2", size=8, rgb=(0.392, 0.455, 0.545))
    text(margin + 345, y - 18, "DEPARTMENT", font="F2", size=8, rgb=(0.392, 0.455, 0.545))

    text(margin + 14, y - 33, str(student["name"])[:28], font="F2", size=11)
    text(margin + 205, y - 33, str(student["register_number"]), font="F4", size=11)
    text(margin + 345, y - 33, str(student["department"])[:25], font="F1", size=10)

    text(margin + 14, y - 52, "ACADEMIC YEAR & SEMESTER", font="F2", size=8, rgb=(0.392, 0.455, 0.545))
    text(margin + 205, y - 52, "OVERALL GRADE", font="F2", size=8, rgb=(0.392, 0.455, 0.545))
    text(margin + 345, y - 52, "PASS / FAIL STATUS", font="F2", size=8, rgb=(0.392, 0.455, 0.545))

    text(margin + 14, y - 67, f"{student['academic_year']} - {student['semester']}", font="F1", size=10)
    text(margin + 205, y - 67, str(student["grade"]), font="F2", size=11)
    status_rgb = (0.086, 0.639, 0.290) if student["status"] == "PASS" else (0.863, 0.149, 0.149)
    text(margin + 345, y - 67, str(student["status"]), font="F2", size=11, rgb=status_rgb)

    # Summary KPIs
    y -= 98
    box_w = (content_width - 24) / 4
    kpis = [
        ("TOTAL MARKS", f"{student['total_marks']} / {TOTAL_MAX_MARKS}"),
        ("AVERAGE PERCENTAGE", f"{student['percentage']:.2f}%"),
        ("OVERALL GRADE", str(student["grade"])),
        ("FINAL RESULT", str(student["status"])),
    ]
    for idx, (label, val) in enumerate(kpis):
        bx = margin + idx * (box_w + 8)
        rect(bx, y - 48, box_w, 48, fill_rgb=(1, 1, 1), stroke_rgb=(0.796, 0.835, 0.882))
        text(bx + 10, y - 16, label, font="F2", size=7, rgb=(0.392, 0.455, 0.545))
        val_rgb = status_rgb if label == "FINAL RESULT" else (0.090, 0.145, 0.329)
        text(bx + 10, y - 35, val, font="F2", size=12, rgb=val_rgb)

    # Subject-Wise Marks Breakdown
    y -= 78
    text(margin, y, "Subject-Wise Marks Breakdown", font="F2", size=11, rgb=(0.090, 0.145, 0.329))
    y -= 16
    rect(margin, y - 24, content_width, 24, fill_rgb=(0.945, 0.961, 0.976), stroke_rgb=(0.796, 0.835, 0.882))
    text(margin + 10, y - 15, "CODE", font="F2", size=8)
    text(margin + 56, y - 15, "SUBJECT", font="F2", size=8)
    text(margin + 188, y - 15, "MARKS", font="F2", size=8)
    text(margin + 248, y - 15, "PROGRESS", font="F2", size=8)
    text(margin + 340, y - 15, "GRADE", font="F2", size=8)
    text(margin + 386, y - 15, "REMARK", font="F2", size=8)
    text(width - margin - 44, y - 15, "STATUS", font="F2", size=8)

    y -= 24
    for idx, subj in enumerate(student["subject_breakdown"]):
        row_h = 28
        fill = (0.973, 0.980, 0.988) if idx % 2 == 1 else (1, 1, 1)
        rect(margin, y - row_h, content_width, row_h, fill_rgb=fill, stroke_rgb=(0.886, 0.910, 0.941))
        text(margin + 10, y - 18, subj["code"], font="F3", size=9, rgb=(0.392, 0.455, 0.545))
        text(margin + 56, y - 18, subj["name"], font="F2", size=9)
        text(margin + 188, y - 18, f"{subj['marks']} / {subj['max_marks']}", font="F4", size=9)

        # Progress bar
        bar_x = margin + 248
        bar_y = y - 16
        bar_w = 76
        bar_h = 6
        rect(bar_x, bar_y, bar_w, bar_h, fill_rgb=(0.886, 0.910, 0.941))
        pct = max(0.0, min(100.0, float(subj["marks"]))) / 100.0
        bar_rgb = (0.863, 0.149, 0.149) if subj["status"] == "FAIL" else (0.388, 0.400, 0.945)
        if pct > 0:
            rect(bar_x, bar_y, bar_w * pct, bar_h, fill_rgb=bar_rgb)

        text(margin + 348, y - 18, subj["grade"], font="F2", size=9)
        text(margin + 386, y - 18, subj["remark"][:18], font="F1", size=8, rgb=(0.278, 0.333, 0.412))
        s_rgb = (0.086, 0.639, 0.290) if subj["status"] == "PASS" else (0.863, 0.149, 0.149)
        text(width - margin - 44, y - 18, subj["status"], font="F2", size=9, rgb=s_rgb)
        y -= row_h

    # Aggregate Total Row
    rect(margin, y - 26, content_width, 26, fill_rgb=(0.945, 0.961, 0.976), stroke_rgb=(0.796, 0.835, 0.882))
    text(margin + 56, y - 17, "Aggregate Total", font="F2", size=9, rgb=(0.090, 0.145, 0.329))
    text(margin + 188, y - 17, f"{student['total_marks']} / {TOTAL_MAX_MARKS}", font="F4", size=9, rgb=(0.090, 0.145, 0.329))
    text(margin + 348, y - 17, str(student["grade"]), font="F2", size=9, rgb=(0.090, 0.145, 0.329))
    text(width - margin - 48, y - 17, f"{student['percentage']:.1f}%", font="F2", size=9, rgb=(0.090, 0.145, 0.329))

    # Performance Summary Callout
    y -= 56
    rect(margin, y - 74, content_width, 74, fill_rgb=(0.973, 0.980, 0.988), stroke_rgb=(0.796, 0.835, 0.882))
    text(margin + 14, y - 20, "Performance Summary", font="F2", size=10, rgb=(0.090, 0.145, 0.329))
    for l_idx, line_text in enumerate(_wrap_text(student["performance_summary"], 82)[:3]):
        text(margin + 14, y - 36 - l_idx * 13, line_text, font="F1", size=9)

    # Footer with Page Number
    line(margin, 52, width - margin, 52)
    text(
        margin,
        36,
        f"Student Grade Analyzer  |  Pass Criteria: Min {PASS_MARK_PER_SUBJECT}/100 per subject  |  Generated {datetime.now().strftime('%Y-%m-%d')}",
        font="F1",
        size=8,
        rgb=(0.392, 0.455, 0.545),
    )
    text(width - margin - 48, 36, "Page 1 of 1", font="F1", size=8, rgb=(0.392, 0.455, 0.545))

    stream_bytes = "\n".join(ops).encode("latin-1", errors="replace")

    objects = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        (
            f"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {width} {height}] "
            f"/Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R >> >> "
            f"/Contents 8 0 R >>\nendobj\n"
        ).encode("ascii"),
        b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
        b"6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>\nendobj\n",
        b"7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
        (
            f"8 0 obj\n<< /Length {len(stream_bytes)} >>\nstream\n".encode("ascii")
            + stream_bytes
            + b"\nendstream\nendobj\n"
        ),
    ]

    pdf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets: List[int] = [0]
    for obj in objects:
        offsets.append(len(pdf))
        pdf.extend(obj)

    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
    pdf.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    pdf.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii")
    )

    target.write(pdf)


def list_generated_pdfs() -> List[Dict[str, Any]]:
    """List previously generated PDF files inside reports/."""
    files: List[Dict[str, Any]] = []
    if not os.path.isdir(REPORTS_DIR):
        return files

    for name in sorted(os.listdir(REPORTS_DIR), reverse=True):
        if not name.lower().endswith(".pdf"):
            continue
        full_path = os.path.join(REPORTS_DIR, name)
        stat = os.stat(full_path)
        files.append(
            {
                "filename": name,
                "size_bytes": stat.st_size,
                "modified_at": datetime.fromtimestamp(stat.st_mtime).isoformat(),
            }
        )
    return files
