import io

def patch(path, pairs):
    s = io.open(path, encoding='utf-8').read()
    for old, new in pairs:
        if old not in s:
            raise SystemExit(f'missing in {path}: {old[:60]}')
        s = s.replace(old, new)
    io.open(path, 'w', encoding='utf-8').write(s)

patch('tmp/run-20261223-1003-subq/B01/build/case-02.mjs', [
    ("els.push(pos(txt('\u00a5680', { fs: 56, style: 'BOLD', color: C.lime }), { left: X + 26, top: ty + 52 }));",
     "els.push(pos(txt('\u00a5680', { fs: 56, style: 'BOLD', color: C.lime }), { left: X + 26, top: ty + 58 }));"),
    ("els.push(pos(txt('\u00a5280', { fs: 56, style: 'BOLD' }), { left: X + 340, top: ty + 52 }));",
     "els.push(pos(txt('\u00a5280', { fs: 56, style: 'BOLD' }), { left: X + 340, top: ty + 58 }));"),
])
patch('tmp/run-20261223-1003-subq/B01/build/case-03.mjs', [
    ('{ left: 66, top: 240 }', '{ left: 66, top: 252 }'),
    ('{ left: 492, top: 240 }', '{ left: 492, top: 252 }'),
])
patch('tmp/run-20261223-1003-subq/B01/build/case-05.mjs', [
    ('top: (ly + 12).toFixed(1)', 'top: (ly + 16).toFixed(1)'),
])
patch('tmp/run-20261223-1003-subq/B01/build/case-09.mjs', [
    ("txt('\u56db\u5b63\u517b\u62a4'", "txt('\u56db\u5b63\u517b\u62a4\uff08\u6625\u590f\u79cb\u51ac\uff09'"),
])
print('patched 02, 03, 05, 09')
