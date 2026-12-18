#!/usr/bin/env python3
"""check-meta.py — يفشل لو أي صفحة محتوى في الموقع من غير <meta name="description"> أو canonical أو title.

الاستخدام:  python3 check-meta.py <مجلد الموقع>      مثال: python3 check-meta.py .

بيتخطى صفحات التحويل (meta refresh) لأنها مش صفحات محتوى.
وبيقرا كمان صفحات الفهرس اللي من غير امتداد (زي en/ و instruments/) — دي صفحات حقيقية في الموقع
ولو اتسابت بره الفحص، ناقص الوصف فيها بيعدّي من غير ما حد يشوفه.
كود الخروج: 0 لو كله تمام، 1 لو فيه صفحة ناقصة.
"""
import os, re, sys

root = sys.argv[1] if len(sys.argv) > 1 else "."
DESC = re.compile(r'<meta[^>]+name=["\']description["\']', re.I)
CANON = re.compile(r'<link[^>]+rel=["\']canonical["\']', re.I)
TITLE = re.compile(r'<title>\s*\S', re.I)
REDIR = re.compile(r'http-equiv=["\']refresh["\']', re.I)

missing = {"description": [], "canonical": [], "title": []}
count = 0
for dirpath, _, files in os.walk(root):
    for name in sorted(files):
        path = os.path.join(dirpath, name)
        is_html = name.endswith(".html")
        if not is_html and "." in name:
            continue                      # ملف مش صفحة (css/js/xml/txt…)
        try:
            s = open(path, encoding="utf-8", errors="replace").read()
        except OSError:
            continue
        if not is_html and "<html" not in s[:2000].lower():
            continue                      # من غير امتداد ومش HTML
        if REDIR.search(s):
            continue
        count += 1
        rel = os.path.relpath(path, root)
        if not DESC.search(s):
            missing["description"].append(rel)
        if not CANON.search(s):
            missing["canonical"].append(rel)
        if not TITLE.search(s):
            missing["title"].append(rel)

total = sum(len(v) for v in missing.values())
print(f"content pages checked: {count}")
for key, items in missing.items():
    print(f"  missing {key}: {len(items)}")
    for it in items[:50]:
        print(f"    - {it}")
sys.exit(1 if total else 0)
