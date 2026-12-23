import io

p = 'tmp/run-20261223-1003-subq/B02/build/case-01.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("'SECOND  SPRING  REPAIR  CAFE'", "'SECOND SPRING REPAIR CAFE'"),
    ("serif('修复日', { fs: 100, color: T.cream, style: 'BOLD' }), { left: 72, top: 330 }", "serif('修复日', { fs: 92, color: T.cream, style: 'BOLD' }), { left: 72, top: 336 }"),
    ("{ left: 76, top: 448 }", "{ left: 76, top: 462 }"),
    ("'周六 10:00–16:00'", "'周日 10:00–16:00'"),
]
for a, b in pairs:
    if a not in s:
        raise SystemExit('missing: ' + a)
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('case-01 patched')
