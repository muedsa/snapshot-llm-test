import io

A = 'tmp/run-20261223-1003-subq/B04/build/build-a.mjs'
Bb = 'tmp/run-20261223-1003-subq/B04/build/build-b.mjs'

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f'missing in {path}: {old[:70]}')
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)

patch(A, [
    ("[1, '发光诱饵：内含发光细菌', 'lure']", "[1, '发光诱饵：共生细菌', 'lure']"),
])
patch(Bb, [
    ("['何时', '无月或新月前后的暗夜；远离城市灯光；水面平静或有轻浪。']",
     "['何时', '月相：无月或新月前后的暗夜；远离城市灯光；水面平静或有轻浪。']"),
    ("mono(String(i + 1), { fs: 14, color: C.cyan, align: 'center' }), { left: 67, top: y + 10, width: 22 }",
     "mono(String(i + 1), { fs: 16, color: C.cyan, align: 'center' }), { left: 67, top: y + 10, width: 22 }"),
    ("txt('注：甲藻为发光生物之一", "txt('提示：甲藻为发光生物之一"),
    ("txt('请遵守当地规定，勿扰动受保护生物。', { fs: 15", "txt('请遵守当地规定，勿扰动受保护生物。', { fs: 16"),
    ("mono('S01 · Wikipedia “Bioluminescence”', { fs: 14", "mono('S01 · Wikipedia “Bioluminescence”', { fs: 16"),
    ("mono(url, { fs: 13, color: C.faint })", "mono(url, { fs: 14, color: C.faint })"),
])
print('patched 05, 08, 09, 10')
