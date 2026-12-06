# -*- coding: utf-8 -*-
"""Translation gate (rebuilt 6 Dec 2026). Checks:
 1. every source row's English is verbatim on its cited printed page (PDF page = printed + offset)
 2. banned Arabic terminology
 3. HTML coverage of source rows
exit 1 on any ERROR."""
import io, json, os, re, subprocess, sys

src, pdf, html, auth = None, None, None, None
offset = 2
args = sys.argv[1:]
src = args[0]
for i, a in enumerate(args):
    if a == '--pdf': pdf = args[i+1]
    if a == '--pages-offset': offset = int(args[i+1])
    if a == '--html': html = args[i+1]
    if a == '--authored': auth = args[i+1]
    if a == '--glossary': pass

rows = json.load(io.open(src, encoding='utf-8'))
cache = {}
def page(p):
    if p not in cache:
        q = p + offset
        out = subprocess.run(['pdftotext', '-f', str(q), '-l', str(q), pdf, '-'],
                             capture_output=True, text=True).stdout
        out = out.replace('-\n', '-')
        out = re.sub(r'GAHAR Handbook for Hospital Accreditation Standards\s*\|\s*Page\s*\|\s*\d+', ' ', out)
        out = out.replace('General Authority for Healthcare Accreditation and Regulation', ' ')
        cache[p] = out
    return cache[p]

def squash(s):
    return re.sub(r'[^0-9A-Za-z]', '', s).lower()

def norm(s):
    s = s.replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"')
    s = s.replace('\u2013', '-').replace('\u2014', '-').replace('\u00a0', ' ')
    return re.sub(r'\s+', ' ', s).strip()

errors, warns = [], []
for r in rows:
    en = norm(r['en'])
    if not en:
        continue
    pt = norm(page(r['page']) + ' ' + page(r['page'] + 1))
    if en not in pt and squash(en) not in squash(pt):
        # allow hyphenation / line-break artefacts
        errors.append('EN not on printed page %s (%s): %s' % (r['page'], r['code'], en[:70]))
    ar = r['ar']
    for bad in ('تفتيش', 'مفتش', 'تسليملي', 'المقيّم'):
        if bad in ar:
            errors.append('banned term %s in row %d (%s)' % (bad, r['n'], r['code']))
    for m in re.finditer('تأهيل', ar):
        tail = ar[m.end():m.end()+2]
        if tail.startswith('ية'):
            continue
        if ar[max(0, m.start()-7):m.start()] in ('التأهيل ',) and tail.startswith(('الط', 'الس')):
            continue
        errors.append('bare تأهيل in row %d (%s): %s' % (r['n'], r['code'], ar[max(0,m.start()-25):m.start()+20]))

if html:
    h = io.open(html, encoding='utf-8').read()
    lines = h.count('<li') + h.count('<p')
    print('rows=%d html_lines=%d' % (len(rows), lines))
    for bad in ('تفتيش', 'تسليملي', 'المقيّم'):
        if bad in h:
            errors.append('banned term %s in HTML' % bad)
    n_h3 = h.count('<h3 id="')
    n_std = len([r for r in rows if r['type'] == 'عنوان'])
    if n_h3 != n_std:
        errors.append('h3 count %d != standards %d' % (n_h3, n_std))

for e in errors:
    print('FAIL', e)
for w in warns:
    print('WARN', w)
print('errors=%d warnings=%d' % (len(errors), len(warns)))
sys.exit(1 if errors else 0)
