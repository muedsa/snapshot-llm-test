import io
B = 'tmp/run-20261223-1003-subq/B06/build'
p = f'{B}/b06-b.mjs'
s = io.open(p, encoding='utf-8').read()
old = "txt('示例短信与柜机 · 虚构。', { fs: 14"
new = "txt('示例短信与柜机 · 虚构。', { fs: 16"
if s.count(old) != 1:
    raise SystemExit('bad context')
io.open(p, 'w', encoding='utf-8').write(s.replace(old, new))
q = f'{B}/checks.mjs'
t = io.open(q, encoding='utf-8').read()
old2 = "'case-08': ['case-08/parcel-pickup-v6.snapshot', 'parcel-pickup-v6']"
new2 = "'case-08': ['case-08/parcel-pickup-v7.snapshot', 'parcel-pickup-v7']"
if t.count(old2) != 1:
    raise SystemExit('bad checks context')
io.open(q, 'w', encoding='utf-8').write(t.replace(old2, new2))
print('patched case-08 note to 16 and checks map')
