#!/usr/bin/env python3
"""بوابة بناء الحزمة — ترفض أي حزمة اتعقصّت من شجرة قديمة أو فيها تغيير برّه المطلوب.

القاعدة (Main، ١٦ ديسمبر ١١٨): أي حزمة بتتقصّ من main الحيّ وقت البناء، والفرق بيتقاس
على الموقع اللايف مش على الشجرة. أي سطر مش من التعديل المطلوب = رفض تلقائي.

الاستخدام:
  python3 verify-package.py --package PKG.zip --allow footer
  python3 verify-package.py --package PKG.zip --allow remove:'<a href="...">نص</a>'
  python3 verify-package.py --package PKG.zip --allow regex-remove:'<p[^>]*>سلوجان</p>'
  python3 verify-package.py --package PKG.zip --allow none        # مفيش تغيير مسموح

المخرجات: جدول ملف لكل ملف + exit 0 (مقبول) أو 1 (مرفوض). --json للمخرجات الآلية.
"""
import argparse, difflib, hashlib, io, json, re, sys, time, urllib.request, zipfile
from pathlib import Path

BASE = 'https://tasleemly.github.io/'


def load_package(pkg: Path):
    """يرجّع dict: مسار نسبي -> نص UTF-8. يقبل zip أو مجلد."""
    out = {}
    if pkg.is_dir():
        for p in sorted(pkg.rglob('*')):
            # publish-allow.json هو *مدخل* للبوابة (قايمة التغييرات المسمّاة)، مش محتوى موقع.
            # لو اتحسب ضمن الحزمة، كل PR بيسمّح تغيير لازم كمان يسمّح تغيير القايمة نفسها —
            # والقايمة مش بتقدر تسمّي نفسها. ده كان بيقفل البوابة على أي نشر حقيقي.
            if str(p.relative_to(pkg)) == 'publish-allow.json':
                continue
            if '.git' in p.parts:
                continue
            if p.is_file() and p.suffix in ('.html', '.css', '.js', '.json', '.xml', '.txt'):
                out[str(p.relative_to(pkg))] = p.read_text(encoding='utf-8', errors='replace')
        return out
    with zipfile.ZipFile(pkg) as z:
        for n in z.namelist():
            if n.endswith('/'):
                continue
            if Path(n).suffix not in ('.html', '.css', '.js', '.json', '.xml', '.txt'):
                continue
            out[n] = z.read(n).decode('utf-8', errors='replace')
    return out


TEXT_SUFFIXES = ('.html', '.css', '.js', '.json', '.xml', '.txt')


def scan_tree(root: Path):
    """كل ملف في الشجرة: مسار نسبي -> sha256 (بايتات، مش نص). publish-allow.json مدخل مش محتوى."""
    out = {}
    for p in sorted(Path(root).rglob('*')):
        if not p.is_file():
            continue
        rel = str(p.relative_to(Path(root)))
        if rel == 'publish-allow.json':
            continue
        # .git مش محتوى موقع: في CI الحزمة هي الـcheckout كله، ولو اتفحص الـ.git
        # كل ملف فيه بيبقى «جديد مش مسمّح» والباب يفشل على نفسه.
        if any(part == '.git' for part in Path(rel).parts):
            continue
        out[rel] = hashlib.sha256(p.read_bytes()).hexdigest()
    return out


def fetch_bytes(rel: str):
    """بايتات الملف من الأساس (شجرة محلية أو الموقع اللايف)."""
    if BASE_DIR:
        p = Path(BASE_DIR) / rel
        if not p.exists():
            raise BaseMissing(rel)
        return p.read_bytes()
    url = BASE + rel + '?cb=%d' % int(time.time() * 1000)
    req = urllib.request.Request(url, headers={'Cache-Control': 'no-cache', 'Pragma': 'no-cache'})
    try:
        return urllib.request.urlopen(req, timeout=40).read()
    except urllib.error.HTTPError as e:
        if e.code == 404:
            raise BaseMissing(rel)
        raise


BASE_DIR = None
MAX_NAMED_CHANGES = 50   # سقف صريح: قايمة بالآلاف بتخفي تغييرات مش مراجعة


class BaseMissing(Exception):
    """الملف مش موجود في الأساس (شجرة main أو الموقع). مش تخطّي تلقائي — قرار صريح."""


def fetch_live(rel: str, retries=2):
    if BASE_DIR:
        p = Path(BASE_DIR) / rel
        if not p.exists():
            raise BaseMissing(rel)
        return p.read_text(encoding='utf-8', errors='replace')
    url = BASE + rel + '?cb=%d' % int(time.time() * 1000)
    last = None
    for _ in range(retries + 1):
        try:
            req = urllib.request.Request(url, headers={'Cache-Control': 'no-cache', 'Pragma': 'no-cache'})
            return urllib.request.urlopen(req, timeout=40).read().decode('utf-8', errors='replace')
        except urllib.error.HTTPError as e:
            if e.code == 404:
                raise BaseMissing(rel)
            last = e
            time.sleep(1)
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(1)
    raise RuntimeError('live fetch failed for %s: %s' % (rel, last))


def footer_span(s: str):
    i, j = s.find('<footer'), s.find('</footer>')
    if i < 0 or j < 0:
        return None
    return i, j + len('</footer>')


def expected_by_transform(live: str, ops):
    exp = live
    for kind, val in ops:
        exp = exp.replace(val, '') if kind == 'remove' else re.sub(val, '', exp)
    return exp


def first_diff_context(a: str, b: str, width=90):
    """يرجّع (موضع أول اختلاف، المقطع المختلف في a، المقطع المختلف في b)."""
    m = min(len(a), len(b))
    i = 0
    while i < m and a[i] == b[i]:
        i += 1
    j = 0
    while j < (m - i) and a[len(a) - 1 - j] == b[len(b) - 1 - j]:
        j += 1
    a_mid = a[max(0, i - 40):len(a) - j + 40]
    b_mid = b[max(0, i - 40):len(b) - j + 40]
    return i, a_mid, b_mid


def main():
    global BASE, BASE_DIR
    ap = argparse.ArgumentParser()
    ap.add_argument('--package', required=True)
    ap.add_argument('--allow', action='append', default=[], metavar='SPEC',
                    help='none | changes:<pairs.json> | new:<path[,path]> | new-files:<list.json> | '
                         'del:<path[,path]> | del-files:<list.json> | footer. '
                         'A file absent from the base is rejected unless named in new:/new-files:; '
                         'a file present in the base but missing from the package is rejected unless named in del:/del-files:.')
    ap.add_argument('--base', default=BASE, metavar='URL',
                    help='live base URL (default %(default)s); trailing slash optional. Mutually exclusive with --base-dir.')
    ap.add_argument('--base-dir', default=None, metavar='DIR',
                    help='compare against a local tree (the main tree) instead of the live site — removes the Pages build race. Mutually exclusive with --base.')
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--max-report', type=int, default=15)
    args = ap.parse_args()
    if args.base_dir and '--base' in sys.argv:
        print('ERROR: --base and --base-dir are mutually exclusive; pass exactly one base.', file=sys.stderr)
        return 2
    BASE = args.base if args.base.endswith('/') else args.base + '/'
    if not args.base_dir and not (BASE.startswith('http://') or BASE.startswith('https://')):
        print('ERROR: --base must be an http(s) URL with a trailing slash.', file=sys.stderr)
        return 2
    BASE_DIR = args.base_dir

    new_allowed = set()
    del_allowed = set()
    ops = []
    mode_footer = False
    named = []          # تغييرات مسمّاة: [(file|None, old, new), ...] — file=None يعني الصيغة القديمة (كل ملف)
    files_allowed = {}  # ملفات مسموح تغيّرها بالهاش: path -> sha256
    for spec in args.allow or ['none']:
        if spec == 'none':
            continue
        if spec.startswith('new:'):
            for item in spec[len('new:'):].split(','):
                if item.strip():
                    new_allowed.add(item.strip())
            continue
        if spec.startswith('new-files:'):
            import json as _json
            for item in _json.loads(Path(spec[len('new-files:'):]).read_text(encoding='utf-8')):
                new_allowed.add(str(item).strip())
            continue
        if spec.startswith('del:'):
            for item in spec[len('del:'):].split(','):
                if item.strip():
                    del_allowed.add(item.strip())
            continue
        if spec.startswith('del-files:'):
            import json as _json
            for item in _json.loads(Path(spec[len('del-files:'):]).read_text(encoding='utf-8')):
                del_allowed.add(str(item).strip())
            continue
        if spec.startswith('changes:'):
            import json as _json
            data = _json.loads(Path(spec[len('changes:'):]).read_text(encoding='utf-8'))
            entries = data.get('changes', []) if isinstance(data, dict) else data
            if isinstance(data, dict):
                for item in data.get('files', []):
                    files_allowed[str(item['path'])] = str(item['sha256']).lower()
            for entry in entries:
                if isinstance(entry, dict):
                    # الصيغة الحالية (١٧ ديسمبر): كل تغيير بيخصّ ملفه.
                    f = entry.get('file') or entry.get('path')
                    o = entry.get('old')
                    n = entry.get('new')
                    if not f or o is None or n is None:
                        print('bad named change (need file, old, new): %r' % (entry,), file=sys.stderr)
                        return 2
                    named.append((str(f), o, n))
                else:
                    old, new = entry
                    named.append((None, old, new))
            continue
        if spec.startswith('files:'):
            import json as _json
            for item in _json.loads(Path(spec[len('files:'):]).read_text(encoding='utf-8')):
                files_allowed[str(item['path'])] = str(item['sha256']).lower()
            continue
        if spec.startswith('change:'):
            body = spec[len('change:'):]
            if '=>' not in body:
                print('bad --allow change spec (need OLD=>NEW): %r' % spec, file=sys.stderr)
                return 2
            old, new = body.split('=>', 1)
            named.append((None, old, new))
            continue
        if spec == 'footer':
            mode_footer = True
        elif spec.startswith('remove:'):
            ops.append(('remove', spec[len('remove:'):]))
        elif spec.startswith('regex-remove:'):
            ops.append(('regex', spec[len('regex-remove:'):]))
        else:
            print('unknown --allow spec: %r' % spec, file=sys.stderr)
            return 2

    if len(named) > MAX_NAMED_CHANGES:
        print('ERROR: %d named changes — above the hard limit of %d. '
              'A package this large needs an explicit, human-approved allowlist, not a bulk list.'
              % (len(named), MAX_NAMED_CHANGES), file=sys.stderr)
        return 2

    pkg = load_package(Path(args.package))
    if not pkg:
        print('package is empty or unreadable: %s' % args.package, file=sys.stderr)
        return 2

    # تغيير مكتوب على ملف مش موجود في الحزمة = خطأ في القايمة نفسها، مش تخطّي.
    pkg_paths = set(pkg.keys())
    ghost = sorted({t[0] for t in named if t[0] is not None and t[0] not in pkg_paths})
    if ghost:
        print('ERROR: named change targets a file that is not in the package: %s' % ', '.join(ghost),
              file=sys.stderr)
        return 2

    rows, rejects = [], []
    for rel, new in sorted(pkg.items()):
        try:
            live = fetch_live(rel)
        except BaseMissing:
            if rel in new_allowed:
                rows.append({'file': rel, 'verdict': 'new-file', 'detail': 'absent from base, explicitly allowed via --allow new:'})
                continue
            rows.append({'file': rel, 'verdict': 'REJECT',
                         'detail': 'file is absent from the base (new/renamed/broken). '
                                   'A new file must be listed explicitly with --allow new:<path>'})
            rejects.append(rel)
            continue
        except Exception as e:  # noqa: BLE001
            rows.append({'file': rel, 'verdict': 'LIVE-FETCH-FAIL', 'detail': str(e)[:120]})
            rejects.append(rel)
            continue
        if new == live:
            rows.append({'file': rel, 'verdict': 'identical', 'detail': ''})
            continue
        ok, detail = False, ''
        # التغيير ملك الملف اللي اتكتب عليه: الملفات التانية مالهاش دعوة بيه.
        applicable = [t for t in named if t[0] is None or t[0] == rel]
        if named and not applicable:
            pos, la, lb = first_diff_context(live, new)
            rows.append({'file': rel, 'verdict': 'REJECT',
                         'detail': 'file differs at byte %d (%r → %r) but no named change targets this file '
                                   '— a change belongs to the file it was written for' % (pos, la[:50], lb[:50])})
            rejects.append(rel)
            continue
        if applicable:
            exp = live
            applied = 0
            missing = []
            for _f, c_old, c_new in applicable:
                if c_old in exp:
                    exp = exp.replace(c_old, c_new)
                    applied += 1
                else:
                    missing.append(c_old)
            if missing:
                rows.append({'file': rel, 'verdict': 'REJECT',
                             'detail': 'named change not found in the base (%d of %d pairs): %r — '
                                       'a pair whose original text is absent is rejected, never skipped'
                                       % (len(missing), len(applicable), missing[0][:90])})
                rejects.append(rel)
                continue
            ok = (new == exp)
            if ok:
                detail = 'matches live with %d named change(s)' % applied
            else:
                pos, la, lb = first_diff_context(exp, new)
                detail = 'differs from live-with-named-changes at byte %d: expected %r got %r' % (pos, la[:70], lb[:70])
        if ops and not ok:
            exp = expected_by_transform(live, ops)
            ok = (new == exp)
            if not ok:
                pos, la, lb = first_diff_context(exp, new)
                detail = 'not equal to live-with-transform at byte %d: expected %r got %r' % (pos, la[:70], lb[:70])
        if mode_footer and not ok:
            fa, fn = footer_span(live), footer_span(new)
            if fa and fn and live[:fa[0]] == new[:fn[0]] and live[fa[1]:] == new[fn[1]:]:
                ok, detail = True, 'footer-only'
            else:
                pos, la, lb = first_diff_context(live, new)
                detail = 'difference outside <footer> at byte %d: live %r / package %r' % (pos, la[:70], lb[:70])
        if not ops and not mode_footer and not named:
            pos, la, lb = first_diff_context(live, new)
            detail = 'no change allowed, but file differs at byte %d: live %r / package %r' % (pos, la[:70], lb[:70])
        rows.append({'file': rel, 'verdict': 'OK' if ok else 'REJECT', 'detail': detail if ok else detail})
        if not ok:
            rejects.append(rel)

    # ===== طبقة البايتات (١٦ ديسمبر ١٦:٣٠) =====
    pkg_tree = scan_tree(Path(args.package))
    deleted_allowed = 0
    checked_by_bytes = 0
    unchecked = []
    files_ok = 0
    if BASE_DIR:
        base_tree = scan_tree(Path(BASE_DIR))
        for rel, sha in sorted(pkg_tree.items()):
            base_sha = base_tree.get(rel)
            if base_sha == sha:
                checked_by_bytes += 1
                continue
            allowed_sha = files_allowed.get(rel)
            if allowed_sha and allowed_sha == sha:
                rows.append({'file': rel, 'verdict': 'file-allowed',
                             'detail': 'bytes differ from base; allowed by path+sha256 in the allowlist'})
                checked_by_bytes += 1
                files_ok += 1
                continue
            if rel in new_allowed and base_sha is None:
                rows.append({'file': rel, 'verdict': 'new-file',
                             'detail': 'absent from base, explicitly allowed via --allow new:'})
                checked_by_bytes += 1
                continue
            if any(r['file'] == rel and r['verdict'] in ('OK', 'identical', 'REJECT') for r in rows):
                checked_by_bytes += 1
                continue
            if base_sha is None:
                detail = 'file is absent from the base (new) and not named with path+sha256 in the allowlist'
            else:
                detail = 'file bytes differ from the base and are not named with path+sha256 in the allowlist'
            rows.append({'file': rel, 'verdict': 'REJECT', 'detail': detail})
            rejects.append(rel)
        for rel in sorted(base_tree):
            if rel in pkg_tree:
                continue
            if rel in del_allowed:
                rows.append({'file': rel, 'verdict': 'deleted',
                             'detail': 'present in the base, absent from the package, explicitly allowed via --allow del:'})
                deleted_allowed += 1
                checked_by_bytes += 1
                continue
            rows.append({'file': rel, 'verdict': 'REJECT',
                         'detail': 'file is in the base but missing from the package (deletion). '
                                   'A deletion must be listed explicitly with --allow del:<path>'})
            rejects.append(rel)
    else:
        for rel in sorted(pkg_tree):
            if Path(rel).suffix in TEXT_SUFFIXES:
                checked_by_bytes += 1
            else:
                unchecked.append(rel)

    rejects = list(dict.fromkeys(rejects))
    tree_total = len(pkg_tree)
    checked = tree_total - len(unchecked)
    if unchecked:
        rejects.extend(unchecked)

    summary = {
        'package': str(args.package),
        'files': len(pkg),
        'identical': sum(1 for r in rows if r['verdict'] == 'identical'),
        'new_files_allowed': sum(1 for r in rows if r['verdict'] == 'new-file'),
        'deleted_allowed': deleted_allowed,
        'accepted_changes': sum(1 for r in rows if r['verdict'] == 'OK'),
        'rejected': len(rejects),
        'allow': args.allow,
        'base': ('dir:' + args.base_dir) if args.base_dir else BASE,
        'named_changes': len(named),
        'deletions_checked': bool(BASE_DIR),
        'tree_files': tree_total,
        'checked': checked,
        'unchecked': len(unchecked),
        'files_allowed_by_hash': files_ok,
        'verdict': 'PASS' if not rejects else 'FAIL',
    }
    if args.json:
        print(json.dumps({'summary': summary, 'files': rows}, ensure_ascii=False, indent=1))
    else:
        print('حزمة: %s' % args.package)
        print('ملفات في الشجرة: %d · اتنفحصت: %d · مش اتنفحصت: %d' % (tree_total, checked, len(unchecked)))
        if unchecked:
            print('  ✗ ملفات مش اتنفحصت (فشل): %s' % ', '.join(unchecked[:8]))
        print('ملفات: %d · مطابقة للأساس: %d · تغيير مقبول: %d · ملفات جديدة مصرّح بها: %d · حذف مصرّح به: %d · بالهاش: %d · مرفوضة: %d' % (
            summary['files'], summary['identical'], summary['accepted_changes'], summary['new_files_allowed'],
            summary['deleted_allowed'], files_ok, summary['rejected']))
        if not BASE_DIR:
            print('ملاحظة: الحذف مش بيتفحص على أساس URL (مفيش طريقة تعدّ ملفات الموقع اللايف) — '
                  'استخدم --base-dir عشان الحذف يبقى مفحوص.')
        print('قاعدة السماح: %s' % (', '.join(args.allow) or 'none'))
        if files_allowed:
            print('ملفات مسموحة بالهاش (%d):' % len(files_allowed))
            for k, (path, sha) in enumerate(sorted(files_allowed.items()), 1):
                print('  %d) %s  sha256=%s…' % (k, path, sha[:16]))
        if named:
            print('التغييرات المسمّاة (%d):' % len(named))
            for k, (c_file, c_old, c_new) in enumerate(named, 1):
                print('  %d) [%s] %r → %r' % (k, c_file or '*', c_old.strip()[:60], c_new.strip()[:60]))
        print('الحكم: %s' % summary['verdict'])
        shown = 0
        for r in rows:
            if r['verdict'] in ('REJECT', 'LIVE-FETCH-FAIL'):
                if shown < args.max_report:
                    print('  ✗ %-38s %s' % (r['file'], r['detail'][:220]))
                shown += 1
        if shown > args.max_report:
            print('  … و%d ملف مرفوض كمان' % (shown - args.max_report))
    if unchecked:
        return 2   # ملفات مش اتنفحصت = البوابة مش قادرة تضمن، مش محتوى مرفوض
    return 0 if not rejects else 1


if __name__ == '__main__':
    sys.exit(main())
