import io

B = 'tmp/run-20261223-1003-subq/B03/build'

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f'missing in {path}: {old[:70]}')
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)

patch(f'{B}/case-01.mjs', [("{ left: 80, top: 1030 }", "{ left: 80, top: 1040 }")])
patch(f'{B}/case-03.mjs', [
    ("serif('NOISE', { fs: 140, color: INK, style: 'BOLD' }), { left: 44, top: 990 }", "serif('NOISE', { fs: 130, color: INK, style: 'BOLD' }), { left: 44, top: 990 }"),
    ("serif('NOTE', { fs: 140, color: INK, style: 'BOLD' }), { left: 44, top: 1130 }", "serif('NOTE', { fs: 130, color: INK, style: 'BOLD' }), { left: 44, top: 1170 }"),
    ("rect(540 + i * 9, 1330, 4, 34, '#2B2118')", "rect(540 + i * 9, 1360, 4, 34, '#2B2118')"),
    ("{ left: 800, top: 1336 }", "{ left: 800, top: 1366 }"),
])
patch(f'{B}/case-04.mjs', [("top: 118 }", "top: 122 }")])
patch(f'{B}/case-05.mjs', [("top: 160 }", "top: 166 }")])
patch(f'{B}/case-06.mjs', [
    ("{ left: 112, top: 700 }", "{ left: 112, top: 706 }"),
    ("{ left: 480, top: 700, width: 208 }", "{ left: 480, top: 706, width: 208 }"),
])
patch(f'{B}/case-07.mjs', [("top: y + 206 }", "top: y + 232 }")])
patch(f'{B}/case-08.mjs', [("{ left: BX + 2, top: 118 }", "{ left: BX + 2, top: 124 }")])
s = io.open(f'{B}/case-10.mjs', encoding='utf-8').read()
s = s.replace("  y += fs * 0.86 + 26;", "  y += fs * 1.3 + 10;")
s = s.replace("els.push(pos(txt('字重'", "els.push(pos(txt('字号 / 字重'")
io.open(f'{B}/case-10.mjs', 'w', encoding='utf-8').write(s)
print('patched 8 cases')
