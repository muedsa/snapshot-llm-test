import io

p = 'tmp/run-20261223-1003-subq/B04/build/build-b.mjs'
s = io.open(p, encoding='utf-8').read()
a = '不同页面给出去 75%+ 与 80% 的估算'
b = '不同页面给出 75%+ 与 80% 的估算'
if a not in s:
    raise SystemExit('missing')
io.open(p, 'w', encoding='utf-8').write(s.replace(a, b))
print('typo fixed')
