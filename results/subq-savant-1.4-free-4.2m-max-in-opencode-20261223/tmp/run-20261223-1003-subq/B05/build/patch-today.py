import io

p = 'tmp/run-20261223-1003-subq/B05/build/b05-a.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("const y = 190 + i * 200;", "const y = 190 + i * 220;"),
    ("els.push(rect(24, y, 342, 176, T.white, `border=\"1 ${T.line}\" borderRadius=\"16\"`));", "els.push(rect(24, y, 342, 200, T.white, `border=\"1 ${T.line}\" borderRadius=\"16\"`));"),
    ("els.push(rect(24, y, 6, 176, slot.taken ? T.green : T.amber, 'borderRadius=\"3\"'));", "els.push(rect(24, y, 6, 200, slot.taken ? T.green : T.amber, 'borderRadius=\"3\"'));"),
    ("els.push(rect(46, y + 128, 298, 36, T.green, 'borderRadius=\"18\"'));", "els.push(rect(46, y + 152, 298, 36, T.green, 'borderRadius=\"18\"'));"),
    ("{ left: 46, top: y + 136, width: 298 }", "{ left: 46, top: y + 160, width: 298 }"),
    ("{ left: 24, top: 620 }", "{ left: 24, top: 650 }"),
]
for a, b in pairs:
    if a not in s:
        raise SystemExit('missing ' + a[:60])
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('today patched')
