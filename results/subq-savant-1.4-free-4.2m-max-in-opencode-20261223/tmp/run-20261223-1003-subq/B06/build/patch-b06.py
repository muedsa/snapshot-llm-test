import io

B = 'tmp/run-20261223-1003-subq/B06/build'

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f'missing in {path}: {old[:70]}')
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)

# case-03: cards 200 tall, 232 spacing, footer moved below the last card
patch(f'{B}/b06-a.mjs', [
    ("const x = X + (i % 2) * 560, y = 180 + Math.floor(i / 2) * 240;",
     "const x = X + (i % 2) * 560, y = 180 + Math.floor(i / 2) * 232;"),
    ("els.push(rect(x, y, 520, 210, C.panel,",
     "els.push(rect(x, y, 520, 200, C.panel,"),
    ("{ left: X, top: 850 }", "{ left: X, top: 866 }"),
])
# case-05: fill the empty lower area with a real legend for the three chips
patch(f'{B}/b06-a.mjs', [
    ("els.push(pos(txt('高/中/低的阈值由本作品自定（示例）：钠 ≤120 mg 为低；糖 ≥10 g 为高。', { fs: 16, color: C.faint }), { left: X, top: 700 }));",
     "els.push(pos(txt('高/中/低的阈值由本作品自定（示例）：钠 ≤120 mg 为低；糖 ≥10 g 为高。', { fs: 16, color: C.faint }), { left: X, top: 700 }));\n  [['高', C.red, '#FBEAE8', '这一项偏高，少吃的把握更大'], ['中', C.amber, '#FBF0DC', '一般水平，看整体搭配'], ['低', C.green, '#E8F2E8', '这一项较低，可以放心']].forEach(([k, col, bgc, d], i) => {\n    const x = X + i * 260;\n    els.push(rect(x, 770, 44, 28, bgc, `border=\\\"1 ${col}\\\" borderRadius=\\\"6\\\"`));\n    els.push(pos(txt(k, { fs: 17, color: col, style: 'BOLD', align: 'center' }), { left: x, top: 774, width: 44 }));\n    els.push(pos(txt(d, { fs: 15, color: C.muted }), { left: x + 54, top: 776, width: 190 }));\n  });"),
])
print('patched case-03 layout and case-05 legend')
