import io

p = 'tmp/run-20261223-1003-subq/B04/build/build-a.mjs'
s = io.open(p, encoding='utf-8').read()
a1, b1 = "{ left: 80, top: 580 }", "{ left: 80, top: 602 }"
a2, b2 = "{ left: 80, top: 634 }", "{ left: 80, top: 654 }"
for a, b in ((a1, b1), (a2, b2)):
    if a not in s:
        raise SystemExit('missing ' + a)
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('cover subtitle moved')
