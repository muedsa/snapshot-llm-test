import io

B = 'tmp/run-20261223-1003-subq/B06/build'

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f'missing in {path}: {old[:70]}')
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)

patch(f'{B}/b06-a.mjs', [
    ("['高', C.red, '#FBEAE8', '这一项偏高，少吃的把握更大'], ['中', C.amber, '#FBF0DC', '一般水平，看整体搭配'], ['低', C.green, '#E8F2E8', '这一项较低，可以放心']",
     "['高', C.red, '#FBEAE8', '偏高，注意少吃'], ['中', C.amber, '#FBF0DC', '一般水平'], ['低', C.green, '#E8F2E8', '较低，可放心']"),
])
patch(f'{B}/b06-b.mjs', [
    ("els.push(pos(mono(`自付 ${self.toLocaleString()}`, { fs: 16, color: C.amber }), { left: X + 190, top: y + 38 }));\n    els.push(pos(mono(`保险 ${ins.toLocaleString()}`, { fs: 16, color: C.blue, align: 'right' }), { left: X + 190, top: y + 38, width: sw + iw }));",
     "els.push(pos(mono(ins === 0 ? `自付 ${self.toLocaleString()} · 保险 0` : `自付 ${self.toLocaleString()}`, { fs: 16, color: C.amber }), { left: X + 190, top: y + 38 }));\n    if (ins > 0) els.push(pos(mono(`保险 ${ins.toLocaleString()}`, { fs: 16, color: C.blue, align: 'right' }), { left: X + 190, top: y + 38, width: sw + iw }));"),
])
print('patched case-05 legend and case-07 zero-insurance label')
