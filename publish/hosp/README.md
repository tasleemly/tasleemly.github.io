# Hospital chapter pipeline (work branch)

Tooling and data for the GAHAR hospital chapter pages. Not served by GitHub Pages:
this branch is not the Pages source. Treat everything here as public anyway.

- `gen_hosp_chapter.py` — builds a chapter page from the source table + authored table.
  Usage: `CHAPTER_CODE=DAS CHAPTER_TITLE='...' CHAPTER_DESC='...' CHAPTER_SECTIONS='مثال على الأرض|خطوات التطبيق|أخطاء تُسقط أدلة التطابق' python3 gen_hosp_chapter.py chapter-das-source.json _template.html ../hosp-das.html chapter-das-authored.json`
- `_template.html` — a published chapter page used as the shell (head, nav, footer, styles).
- `check_translation.py` — verifies every source row's English is verbatim on its cited printed page (PDF page = printed + offset), scans banned terminology, checks HTML coverage.
  Usage: `python3 check_translation.py chapter-das-source.json --pdf /downloads/gahar-hospital-2025-v3.pdf --pages-offset 2 --html ../hosp-das.html --authored chapter-das-authored.json`
- `check_pages.py` — page-structure gate (tag balance, TOC vs headings, lettered items, visible-text scan). Usage: `python3 check_pages.py ../hosp-das.html`
- `chapter-das-source.json` / `chapter-das-authored.json` — DAS chapter tables (705 rows / 20 rows).

Manual: GAHAR hospital accreditation standards 2025 v3 (official PDF). Printed page = PDF page - 2.
