import io

p = 'tmp/run-20261223-1003-subq/B03/build/case-01.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("els.push(rect(80, 1250, 920, 1, '#2A3350'));\nels.push(pos(txt('图片与数据为虚构示例 · 由 Snapshot DSL 绘制', { fs: 18, color: '#5D6E8C' }), { left: 80, top: 1270 }));",
     "els.push(rect(80, 1540, 920, 1, '#2A3350'));\nels.push(pos(txt('图片与数据为虚构示例 · 由 Snapshot DSL 绘制', { fs: 18, color: '#5D6E8C' }), { left: 80, top: 1560 }));"),
    ("{ left: 480, top: 340 }", "{ left: 430, top: 300 }"),
    ("<Container width=\"420\" height=\"420\" color=\"#F5C36B55\" borderRadius=\"210\"/>", "<Container width=\"520\" height=\"520\" color=\"#F5C36B55\" borderRadius=\"260\"/>"),
    ("<Container width=\"470\" height=\"16\" color=\"#E8B84B\" borderRadius=\"8\"/></Transform>`, { left: 445, top: 552 }", "<Container width=\"540\" height=\"16\" color=\"#E8B84B\" borderRadius=\"8\"/></Transform>`, { left: 400, top: 612 }"),
    ("<Container width=\"360\" height=\"360\" gradientType", "<Container width=\"420\" height=\"420\" gradientType"),
    ("</ClipOval>`, { left: 500, top: 470, width: 360, height: 360 }", "</ClipOval>`, { left: 470, top: 500, width: 420, height: 420 }"),
]
for a, b in pairs:
    if a not in s:
        raise SystemExit('missing: ' + a[:70])
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('poster adjusted')
