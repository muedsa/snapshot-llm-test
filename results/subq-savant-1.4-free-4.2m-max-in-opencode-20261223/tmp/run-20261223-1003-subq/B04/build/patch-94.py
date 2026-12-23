import io

p = 'tmp/run-20261223-1003-subq/B04/build/build-b.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("const cx = 500, cy = 560, R = 300;", "const cx = 500, cy = 500, R = 250;"),
    ("{ left: 64, top: 700 }", "{ left: 64, top: 770 }"),
    ("{ left: 66, top: 744 }", "{ left: 66, top: 806 }"),
    ("{ left: 64, top: 800 }", "{ left: 64, top: 840 }"),
    ("{ left: 66, top: 844 }", "{ left: 66, top: 876 }"),
    ("{ left: 64, top: 900 }", "{ left: 64, top: 906 }"),
    ("{ left: 64, top: 930 }", "{ left: 64, top: 936 }"),
]
for a, b in pairs:
    if a not in s:
        raise SystemExit('missing ' + a)
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('case-09 patched')
