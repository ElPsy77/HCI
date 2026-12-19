"""Постобработка PDF отчёта.
find <pdf>            — читает JSON-список заголовков из stdin, печатает {"total", "headings": {заголовок: страница}}
number <in> <out>     — проставляет номера страниц (кроме титульного листа) по центру нижнего поля
"""
import io
import json
import os
import sys

import pdfplumber
from pypdf import PdfReader, PdfWriter
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


def find(path):
    titles = json.load(sys.stdin)
    found = {t: None for t in titles}
    with pdfplumber.open(path) as pdf:
        total = len(pdf.pages)
        for i, page in enumerate(pdf.pages):
            lines = [l.strip() for l in (page.extract_text() or "").splitlines()]
            for t in titles:
                if found[t] is None and t in lines:
                    found[t] = i + 1
    print(json.dumps({"total": total, "headings": found}, ensure_ascii=False))


def number(src, dst):
    pdfmetrics.registerFont(TTFont("TNR", "/usr/share/fonts/truetype/msttcorefonts/times.ttf"))
    reader = PdfReader(src)
    writer = PdfWriter()
    for i, page in enumerate(reader.pages):
        if i > 0:
            w = float(page.mediabox.width)
            h = float(page.mediabox.height)
            buf = io.BytesIO()
            c = canvas.Canvas(buf, pagesize=(w, h))
            c.setFont("TNR", 12)
            c.drawCentredString((30 * mm + (w - 15 * mm)) / 2, 10 * mm, str(i + 1))
            c.save()
            buf.seek(0)
            page.merge_page(PdfReader(buf).pages[0])
        writer.add_page(page)
    if os.environ.get("REPORT_LANG") == "en":
        writer.add_metadata({"/Title": "CloudFP — Orbis: final project report", "/Author": "Orbis team"})
    else:
        writer.add_metadata({"/Title": "CloudFP — Orbis: отчёт по финальному проекту", "/Author": "Команда Orbis"})
    with open(dst, "wb") as f:
        writer.write(f)


if __name__ == "__main__":
    if sys.argv[1] == "find":
        find(sys.argv[2])
    else:
        number(sys.argv[2], sys.argv[3])
