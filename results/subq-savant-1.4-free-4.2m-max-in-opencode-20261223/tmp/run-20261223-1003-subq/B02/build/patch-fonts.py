import io

B = 'tmp/run-20261223-1003-subq/B02/build'

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f'missing in {path}: {old}')
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)

patch(f'{B}/case-02.mjs', [("txt('虚构表单示例', { fs: 12", "txt('虚构表单示例', { fs: 14")])
patch(f'{B}/case-05.mjs', [("txt('回春修理铺 · SECOND SPRING', { fs: 10", "txt('回春修理铺 · SECOND SPRING', { fs: 12")])
patch(f'{B}/case-06.mjs', [("txt('印章（示意）', { fs: 12", "txt('印章（示意）', { fs: 16")])
patch(f'{B}/case-08.mjs', [("txt('环为装饰，比例见下方横条', { fs: 14", "txt('环为装饰，比例见下方横条', { fs: 16")])
patch(f'{B}/case-09.mjs', [("txt('虚构课程与时间 · 示例', { fs: 14", "txt('虚构课程与时间 · 示例', { fs: 16")])
patch(f'{B}/case-10.mjs', [("txt('虚构机构 · 示例立牌', { fs: 14", "txt('虚构机构 · 示例立牌', { fs: 16")])
print('font sizes raised in 02, 05, 06, 08, 09, 10')
