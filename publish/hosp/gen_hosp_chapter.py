# -*- coding: utf-8 -*-
"""Chapter page generator (rebuilt 6 Dec 2026 after environment reset).
Inputs: chapter source JSON (rows), authored JSON, template page (a published chapter).
Output: the chapter HTML page, same structure as the published chapters."""
import io, json, os, sys, re

CODE   = os.environ.get('CHAPTER_CODE', 'XXX')
TITLE  = os.environ.get('CHAPTER_TITLE', '')
DESC   = os.environ.get('CHAPTER_DESC', '')
SECS   = [s for s in os.environ.get('CHAPTER_SECTIONS', '').split('|') if s]
SRC    = sys.argv[1]
TPL    = sys.argv[2]
OUT    = sys.argv[3]
AUTH   = sys.argv[4] if len(sys.argv) > 4 else None

AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'
def ard(n):
    return ''.join(AR_DIGITS[int(d)] for d in str(n))

def sid(code):
    return code.replace('.', '')

rows = json.load(io.open(SRC, encoding='utf-8'))
auth = json.load(io.open(AUTH, encoding='utf-8')) if AUTH and os.path.exists(AUTH) else []

# ---- row lookup helpers -------------------------------------------------
by_code = {}
for r in rows:
    by_code.setdefault(r['code'], []).append(r)
order = [r['code'] for r in rows if r['type'] == 'عنوان']

# index of a row inside its (code,type) group, 1-based
idx_in = {}
for c, rs in by_code.items():
    seen = {}
    for r in rs:
        t = r['type']
        seen[t] = seen.get(t, 0) + 1
        idx_in[r['n']] = seen[t]

def ref_of(n):
    r = next(x for x in rows if x['n'] == n)
    t = r['type']
    if t == 'الغرض (بند حرفي)':
        return '↳ %s · %s · ص%d' % (r['code'], t, r['page'])
    return '↳ %s · %s %d · ص%d' % (r['code'], t, idx_in[n], r['page'])

def srcnote(r):
    ar = r.get('note') or ''
    en = r.get('note_en') or ''
    out = ['<div class="srcnote" dir="rtl" style="margin:8px 0 2px;color:var(--muted);font-size:12.5px;font-weight:600;line-height:1.9"><div><span style="color:var(--primary)">ملاحظة على الدليل:</span> %s</div>' % ar]
    if en:
        out.append('<div dir="ltr" lang="en" style="text-align:left;margin-top:2px"><span style="color:var(--primary)">Source note:</span> %s</div>' % en)
    out.append('</div>')
    return ''.join(out)

# ---- template pieces ----------------------------------------------------
tpl = io.open(TPL, encoding='utf-8').read()
b = tpl.index('<body>')
head = tpl[:b]
i = tpl.index('<main class="wrap">')
header = tpl[b:i]
i2 = tpl.index('<p class="chrome" style="color:var(--muted);font-size:14.5px;border-top')
tail = tpl[i2:].replace('</main></main>', '</main>')

head = head.replace('فصل CSS — خدمات الرعاية الحرجة والخاصة', TITLE)
head = head.replace('خدمات الرعاية الحرجة والخاصة', DESC)
head = head.replace('hosp-css.html', 'hosp-%s.html' % CODE.lower())
head = head.replace('hosp-css.html', 'hosp-%s.html' % CODE.lower())
head = head.replace('فصل CSS', TITLE.split('—')[0].strip() + ' ' + CODE)
head = head.replace('/hosp-css', '/hosp-%s' % CODE.lower())

out = [head, header, '<main class="wrap">']
out.append('<p class="chrome" style="margin:0 0 4px"><a href="library.html" style="color:var(--primary);font-weight:700;font-size:15px">→ مكتبة الفصول</a></p>')
out.append('<h2 class="sec">%s</h2>' % TITLE)
out.append('<p class="chrome" style="color:var(--muted);font-weight:700">معايير اعتماد المستشفيات — إصدار 2025 · ساري من ١ مارس ٢٠٢٥ إلى ديسمبر ٢٠٢٨</p>')

# intro
intro = [r for r in rows if r['type'] == 'مقدمة القسم']
out.append('<div class="gauge"><b>' + os.environ.get('INTRO_HEAD','مقدمة القسم الأول') + '</b>' + ''.join('<p>%s</p>' % r['ar'] for r in intro) + '</div>')

# toc
toc = ['<nav class="toc chrome" aria-label="محتويات الفصل"><b>محتويات الفصل</b><ol>']
for k, c in enumerate(order, 1):
    t = next(r for r in by_code[c] if r['type'] == 'عنوان')
    toc.append('<li><span class="n">%s.</span><a href="#%s">%s — %s</a></li>' % (ard(k), sid(c), c, t['ar']))
toc.append('</ol></nav>')
out.append(''.join(toc))

# ---- standards ---------------------------------------------------------
h4n = 0
for c in order:
    rs = by_code[c]
    title = next(r for r in rs if r['type'] == 'عنوان')
    out.append('<h3 id="%s">%s — %s</h3>' % (sid(c), c, title['ar']))
    std = [r for r in rs if r['type'] == 'نص المعيار']
    if std:
        out.append('<p class="std"><b>نص المعيار:</b> %s</p>' % std[0]['ar'])
    out.append('<div class="app">')
    done = set()
    body = [r for r in rs if r['type'] != 'عنوان']
    endnotes = []
    i = 0
    while i < len(body):
        t = body[i]['type']
        run = []
        while i < len(body) and body[i]['type'] == t:
            run.append(body[i]); i += 1
        if t == 'الغرض (بند حرفي)':
            out.append('<ul>' + ''.join('<li class="sub" data-l="%s"><span class="lab">(%s)</span>%s</li>' % (r.get('label', ''), r.get('label', ''), r['ar']) for r in run) + '</ul>')
        elif t in ('الغرض', 'دليل عملية المراجعة', 'دليل التطابق'):
            head_txt = {'الغرض': 'الغرض', 'دليل عملية المراجعة': 'دليل عملية المراجعة', 'دليل التطابق': 'أدلة التطابق'}[t]
            if t not in done:
                h4n += 1
                done.add(t)
                out.append('<h4 id="%s-%d">%s</h4>' % (sid(c), h4n, head_txt))
            tag = 'ol' if t == 'دليل التطابق' else 'ul'
            out.append('<%s>' % tag + ''.join('<li>%s</li>' % r['ar'] for r in run) + '</%s>' % tag)
        elif t == 'معايير مرتبطة':
            out.append('<p class="rel"><b>معايير مرتبطة:</b> %s</p>' % ' '.join(r['ar'] for r in run))
        else:
            out.append(''.join('<p>%s</p>' % r['ar'] for r in run))
        for r in run:
            if r.get('note'):
                if r.get('note_place') == 'end':
                    endnotes.append(r)
                else:
                    out.append(srcnote(r))
    for r in endnotes:
        out.append(srcnote(r))
    out.append('</div>')

# ---- authored ----------------------------------------------------------
if auth:
    out.append('<section class="authored">')
    for sec in SECS:
        items = sorted([a for a in auth if a['section'] == sec], key=lambda a: a['ref_row'])
        if not items:
            continue
        out.append('<p class="authbadge chrome">من تسلملي — قراءة عملية، ليست نص الدليل ولا متطلبًا من الهيئة</p>')
        out.append('<h3>%s</h3>' % sec)
        if sec == 'مثال على الأرض':
            for a in items:
                out.append('<p>%s</p>' % a['ar'])
            refs = [ref_of(a['ref_row']) for a in items]
            refs = [refs[0]] + [x.replace('↳ ', '', 1) for x in refs[1:]] if refs else refs
            out.append('<p class="authref chrome">%s</p>' % ' · '.join(refs))
        else:
            out.append('<ul>' + ''.join('<li>%s<span class="ref">%s</span></li>' % (a['ar'], ref_of(a['ref_row'])) for a in items) + '</ul>')
    out.append('</section>')

out.append(tail)
html = ''.join(out)
io.open(OUT, 'w', encoding='utf-8').write(html)
print('wrote %s %d bytes; rows=%d standards=%d h4=%d' % (OUT, len(html.encode('utf-8')), len(rows), len(order), h4n))
