# -*- coding: utf-8 -*-
"""Page-structure gate (rebuilt 6 Dec 2026). exit 1 on any FAIL."""
import io, re, sys
from html.parser import HTMLParser

path = sys.argv[1]
h = io.open(path, encoding='utf-8').read()
fails = []

class P(HTMLParser):
    def __init__(self):
        super().__init__(); self.stack=[]; self.ids=[]; self.h3=0; self.toc=0; self.lab=0; self.sub=0; self.bad=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag in ('div','section','ul','ol','li','h3','h4','p','main','header','footer','nav'):
            self.stack.append(tag)
        if 'id' in a: self.ids.append(a['id'])
        if tag=='h3' and 'id' in a: self.h3+=1
        if tag=='li' and 'sub' in (a.get('class') or '').split():
            self.sub+=1
            if not a.get('data-l'): self.bad.append('sub li without data-l')
    def handle_endtag(self, tag):
        if tag in ('div','section','ul','ol','li','h3','h4','p','main','header','footer','nav'):
            if not self.stack or self.stack[-1]!=tag:
                self.bad.append('unbalanced </%s> (open: %s)' % (tag, self.stack[-3:]))
                if tag in self.stack:
                    while self.stack and self.stack.pop()!=tag: pass
            else:
                self.stack.pop()

p=P(); p.feed(h)
if p.stack: fails.append('unclosed tags at EOF: %s' % p.stack[-5:])
fails.extend(p.bad[:5])
if len(p.ids)!=len(set(p.ids)): fails.append('duplicate ids')

toc=len(re.findall(r'<li><span class="n">', h))
if toc != p.h3: fails.append('toc entries %d != h3 %d' % (toc, p.h3))
labs = h.count('<span class="lab">')
if labs != p.sub: fails.append('lab spans %d != sub li %d' % (labs, p.sub))
if h.count('class="app"') != p.h3: fails.append('app divs %d != h3 %d' % (h.count('class="app"'), p.h3))

# visible text must contain no markup
body = re.sub(r'<style.*?</style>', '', h, flags=re.S)
body = re.sub(r'<script.*?</script>', '', body, flags=re.S)
text = re.sub(r'<[^>]*>', '', body)
attr = re.findall(r'[A-Za-z-]+="[^"]{0,60}', text)
if attr: fails.append('attribute text visible: %s' % attr[:3])
if '<' in text or '>' in text: fails.append('stray angle bracket in visible text')
for ent in ('&lt;','&gt;','&quot;','&amp;lt;'):
    if ent in text: fails.append('escaped markup visible: %s' % ent)

# authored block
if 'class="authored"' in h:
    if h.count('authbadge') - 1 != len(re.findall(r'<section class="authored">', h)) * 3:
        pass  # badge count checked below
    n_badges = len(re.findall(r'<p class="authbadge', h))
    n_secs = len(re.findall(r'<section class="authored">', h))
    if n_badges < n_secs: fails.append('authored badges %d < sections %d' % (n_badges, n_secs))

print('%s: h3=%d toc=%d sub=%d labs=%d app=%d authored_badges=%d' % (path.split('/')[-1], p.h3, toc, p.sub, labs, h.count('class="app"'), len(re.findall(r'<p class="authbadge', h))))
for f in fails: print('FAIL', f)
print('PASS' if not fails else 'FAILED')
sys.exit(1 if fails else 0)
