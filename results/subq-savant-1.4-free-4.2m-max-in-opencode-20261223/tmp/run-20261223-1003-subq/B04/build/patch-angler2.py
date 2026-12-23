import io

p = 'tmp/run-20261223-1003-subq/B04/build/build-a.mjs'
s = io.open(p, encoding='utf-8').read()
pairs = [
    ("    els.push(mono(String(n), { fs: 16, color: C.ink }));\n", ""),
    ("""  // lure stalk (two rotated segments) + glowing bulb
  const [s1x, s1y] = at(150, 62);
  els.push(pos(`<Transform matrix="rotate(-40deg)" alignment="CENTER"><Container width="58" height="5" color="#2B3442"/></Transform>`, { left: s1x - 52, top: s1y - 18 }));
  const [s2x, s2y] = at(120, 30);
  els.push(pos(`<Transform matrix="rotate(-58deg)" alignment="CENTER"><Container width="46" height="5" color="#2B3442"/></Transform>`, { left: s2x - 40, top: s2y - 8 }));""",
     """  // lure stalk: segments between viewBox points, transformed precisely
  const stalkPts = [at(150, 62), at(122, 36), at(98, 20)];
  for (let i = 1; i < stalkPts.length; i++) {
    const [ax, ay] = stalkPts[i - 1], [bx2, by2] = stalkPts[i];
    const len = Math.hypot(bx2 - ax, by2 - ay);
    const ang = (Math.atan2(by2 - ay, bx2 - ax) * 180) / Math.PI;
    els.push(pos(`<Transform matrix="rotate(${ang.toFixed(2)}deg)" alignment="CENTER"><Container width="${len.toFixed(1)}" height="5" color="#2B3442"/></Transform>`, { left: ((ax + bx2) / 2 - len / 2).toFixed(1), top: ((ay + by2) / 2 - 2.5).toFixed(1) }));
  }"""),
]
for a, b in pairs:
    if a not in s:
        raise SystemExit('missing: ' + a[:60])
    s = s.replace(a, b)
io.open(p, 'w', encoding='utf-8').write(s)
print('angler plate fixed')
