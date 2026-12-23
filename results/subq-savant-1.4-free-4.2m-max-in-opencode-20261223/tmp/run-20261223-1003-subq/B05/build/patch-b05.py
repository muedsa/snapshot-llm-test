import io

B = 'tmp/run-20261223-1003-subq/B05/build'

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f'missing in {path}: {old[:60]}')
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)

patch(f'{B}/b05-lib.mjs', [
    ("{ left: 24, top: 94 }", "{ left: 24, top: 98 }"),
])
patch(f'{B}/b05-a.mjs', [
    ("{ left: 70, top: y + 28 }", "{ left: 70, top: y + 32 }"),
    ("mono('临川药房 · 处方标签', { fs: 12", "mono('临川药房 · 处方标签', { fs: 16"),
    ("txt(DATA.scan.label.usage, { fs: 14", "txt(DATA.scan.label.usage, { fs: 16"),
    ("txt(`数量 ${DATA.scan.label.qty}`, { fs: 14", "txt(`数量 ${DATA.scan.label.qty}`, { fs: 16"),
    ("txt(`有效期 ${DATA.scan.label.valid}`, { fs: 14", "txt(`有效期 ${DATA.scan.label.valid}`, { fs: 16"),
    ("txt(`${d.taken}/${d.planned}`, { fs: 14", "txt(`${d.taken}/${d.planned}`, { fs: 16"),
])
patch(f'{B}/b05-b.mjs', [
    ("txt('21:40', { fs: 16", "txt('21:40', { fs: 18"),
    ("mono('Pillight · 分药灯 · 导出 2026-11-15 08:42', { fs: 12, color: T.faint, align: 'right' }), { left: 360, top: 1074, width: 378 }",
     "mono('Pillight · 分药灯 · 导出 2026-11-15 08:42', { fs: 12, color: T.faint, align: 'right' }), { left: 390, top: 1074, width: 348 }"),
])
print('patched B05 chrome and cases')
