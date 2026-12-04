# -*- coding: utf-8 -*-
import re, sys
from docx import Document
from docx.shared import Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn

SRC = r"C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1\PLAYSMITH-创作手记-v9.0.md"
OUT = r"C:\Users\Administrator\Doubao\chats\2026-12-04\new-chat-11\PLAYSMITH-4.1\PLAYSMITH-创作手记-v9.0.docx"

doc = Document()
style = doc.styles["Normal"]
style.font.name = "微软雅黑"
style.font.size = Pt(10.5)
style._element.rPr.rFonts.set(qn("w:eastAsia"), "微软雅黑")

for s in ["Heading 1", "Heading 2", "Heading 3"]:
    st = doc.styles[s]
    st.font.name = "微软雅黑"
    st.font.color.rgb = RGBColor(0x1a, 0x1a, 0x1a)
    st.font.bold = True
    st._element.rPr.rFonts.set(qn("w:eastAsia"), "微软雅黑")

def clean(t):
    t = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", t)
    t = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", t)
    return t

def add_inline(p, text):
    text = clean(text)
    parts = re.split(r"(\*\*.*?\*\*|`[^`]*`)", text)
    for part in parts:
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            r = p.add_run(part[2:-2]); r.bold = True
        elif part.startswith("`") and part.endswith("`"):
            r = p.add_run(part[1:-1]); r.font.name = "Consolas"; r.font.size = Pt(9.5)
            r._element.rPr.rFonts.set(qn("w:eastAsia"), "Consolas")
        else:
            p.add_run(part)

lines = open(SRC, encoding="utf-8").read().splitlines()
i = 0
in_code = False
code_buf = []

def flush_code():
    global code_buf
    if not code_buf:
        return
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.left_indent = Pt(12)
    r = p.add_run("\n".join(code_buf))
    r.font.name = "Consolas"; r.font.size = Pt(8.5)
    r._element.rPr.rFonts.set(qn("w:eastAsia"), "Consolas")
    code_buf = []

while i < len(lines):
    line = lines[i]
    if line.strip().startswith("```"):
        if in_code:
            flush_code(); in_code = False
        else:
            in_code = True
        i += 1
        continue
    if in_code:
        code_buf.append(line)
        i += 1
        continue

    s = line.strip()
    if not s:
        i += 1
        continue
    if s in ("---", "***", "___"):
        i += 1
        continue

    # table
    if s.startswith("|") and s.endswith("|"):
        rows = []
        while i < len(lines):
            t = lines[i].strip()
            if not (t.startswith("|") and t.endswith("|")):
                break
            cells = [c.strip() for c in t.strip("|").split("|")]
            if all(re.fullmatch(r":?-{3,}:?", c) for c in cells):
                i += 1
                continue
            rows.append(cells)
            i += 1
        if rows:
            cols = max(len(r) for r in rows)
            table = doc.add_table(rows=len(rows), cols=cols)
            table.style = "Table Grid"
            for ri, row in enumerate(rows):
                for ci in range(cols):
                    cell = table.cell(ri, ci)
                    cell.text = ""
                    p = cell.paragraphs[0]
                    txt = row[ci] if ci < len(row) else ""
                    add_inline(p, txt)
                    for run in p.runs:
                        run.font.size = Pt(9)
                        if ri == 0:
                            run.bold = True
            doc.add_paragraph()
        continue

    # heading
    m = re.match(r"^(#{1,3})\s+(.*)$", s)
    if m:
        level = len(m.group(1))
        h = doc.add_heading("", level=level)
        add_inline(h, m.group(2))
        i += 1
        continue

    # bullet / numbered
    m = re.match(r"^[-*]\s+(.*)$", s)
    if m:
        p = doc.add_paragraph(style="List Bullet")
        add_inline(p, m.group(1))
        i += 1
        continue
    m = re.match(r"^\d+\.\s+(.*)$", s)
    if m:
        p = doc.add_paragraph(style="List Number")
        add_inline(p, m.group(1))
        i += 1
        continue

    # blockquote
    if s.startswith(">"):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Pt(18)
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)
        add_inline(p, s.lstrip("> ").strip())
        for r in p.runs:
            r.italic = True
        i += 1
        continue

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.25
    add_inline(p, s)
    i += 1

flush_code()
doc.save(OUT)
print("WROTE", OUT)

