import io

p = 'tmp/run-20261223-1003-subq/B01/build/case-02.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("txt('SUBPHASE', { fs: 168, style: 'BOLD', spacing: -4 })", "txt('SUBPHASE', { fs: 160, style: 'BOLD', spacing: -4 })"),
    ("{ fs: 30, color: C.muted }), { left: X, top: 274 }", "{ fs: 30, color: C.muted }), { left: X, top: 264 }"),
    ("{ left: X, top: 306 }", "{ left: X, top: 312 }"),
    ("{ left: 430, top: 306 }", "{ left: 430, top: 312 }"),
]
for old, new in pairs:
    if old not in s:
        raise SystemExit('missing: ' + old)
    s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print('patched case-02')
