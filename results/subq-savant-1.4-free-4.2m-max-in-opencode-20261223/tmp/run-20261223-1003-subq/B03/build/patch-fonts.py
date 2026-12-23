import io

B = 'tmp/run-20261223-1003-subq/B03/build'

def patch(path, old, new, expect=None):
    s = io.open(path, encoding='utf-8').read()
    n = s.count(old)
    if expect is not None and n != expect:
        raise SystemExit(f'{path}: expected {expect} of {old!r}, found {n}')
    if n == 0:
        raise SystemExit(f'{path}: missing {old!r}')
    io.open(path, 'w', encoding='utf-8').write(s.replace(old, new))

patch(f'{B}/case-02.mjs', 'fs: 14', 'fs: 16')
patch(f'{B}/case-03.mjs', 'fs: 14', 'fs: 18')
patch(f'{B}/case-04.mjs', 'fs: 14', 'fs: 16')
patch(f'{B}/case-06.mjs', 'fs: 15', 'fs: 16')
patch(f'{B}/case-07.mjs', 'fs: 14', 'fs: 16')
patch(f'{B}/case-10.mjs', 'fs: 14', 'fs: 16')
print('fonts raised')
