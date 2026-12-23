import io

B = 'tmp/run-20261223-1003-subq/B06/build'

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f'missing in {path}: {old[:70]}')
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)

patch(f'{B}/b06-b.mjs', [
    ("serif('秋游 & 家长会'", "serif('秋游 与 家长会'"),
    ("els.push(pos(mono(`保险 ${ins.toLocaleString()}`, { fs: 16, color: C.blue, align: 'right' }), { left: X + 190, top: y + 38, width: sw + iw }));",
     "if (ins > 0) els.push(pos(mono(`保险 ${ins.toLocaleString()}`, { fs: 16, color: C.blue }), { left: X + 190 + sw + 12, top: y + 38 }));"),
])
print('patched case-09 title and case-07 insurance label in b06-b')
