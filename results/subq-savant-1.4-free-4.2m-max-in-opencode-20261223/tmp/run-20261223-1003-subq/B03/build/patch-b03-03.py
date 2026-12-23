import io

p = 'tmp/run-20261223-1003-subq/B03/build/case-03.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("pos(serif('NOISE', { fs: 172, color: '#F3EBD8', style: 'BOLD' }), { left: 44, top: 990 })",
     "pos(serif('NOISE', { fs: 140, color: INK, style: 'BOLD' }), { left: 44, top: 990 })"),
    ("pos(serif('NOTE', { fs: 172, color: '#F3EBD8', style: 'BOLD' }), { left: 44, top: 1150 })",
     "pos(serif('NOTE', { fs: 140, color: INK, style: 'BOLD' }), { left: 44, top: 1130 })"),
    ("{ left: 500, top: 1030 }", "{ left: 540, top: 1010 }"),
    ("{ left: 500, top: 1074 }", "{ left: 540, top: 1054 }"),
    ("{ left: 500, top: 1112 }", "{ left: 540, top: 1092 }"),
    ("for (let i = 0; i < 26; i++) els.push(rect(500 + i * 9, 1320, 4, 34, '#2B2118'));",
     "for (let i = 0; i < 26; i++) els.push(rect(540 + i * 9, 1330, 4, 34, '#2B2118'));"),
    ("{ left: 780, top: 1326 }", "{ left: 800, top: 1336 }"),
]
for a, b in pairs:
    if a not in s:
        raise SystemExit('missing: ' + a[:60])
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('zine patched')
