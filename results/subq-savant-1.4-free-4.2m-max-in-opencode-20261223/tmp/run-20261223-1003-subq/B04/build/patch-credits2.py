import io

p = 'tmp/run-20261223-1003-subq/B04/build/build-b.mjs'
s = io.open(p, encoding='utf-8').read()
a = '十件作品分别回答一层：化学机制、深度分布、功能、代表物种、数字、历史、观测、演化与来源。'
b = '十件作品分别回答一层：从化学机制到来源。'
if a not in s:
    raise SystemExit('missing')
io.open(p, 'w', encoding='utf-8').write(s.replace(a, b))
print('paragraph shortened')
