import io

p = 'tmp/run-20261223-1003-subq/B04/build/build-a.mjs'
s = io.open(p, encoding='utf-8').read()
start = s.index('// ---------- case-05 anglerfish plate ----------')
new = '''// ---------- case-05 anglerfish plate ----------
{
  const dir = W('case-05');
  const C = LIGHT, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 800, hh = 1100, X = 70;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(txt('深海图版', { fs: 18, color: C.muted, spacing: 4 }), { left: X, top: 56 }));
  els.push(pos(serif('鮟鱇鱼 · 深海钓手', { fs: 40, style: 'BOLD' }), { left: X, top: 86 }));
  els.push(pos(mono('图版 III · 几何示意，非解剖图', { fs: 16, color: C.faint }), { left: X, top: 146 }));
  els.push(rect(X, 186, 660, 1, C.border));

  // plate: fish silhouette drawn with ClipPath, viewBox 400x260 at 1.5x
  const PX = 100, PY = 240, S = 1.5;
  const at = (vx, vy) => [PX + vx * S, PY + vy * S];
  const fishPath = 'M 30 110 C 55 75, 110 58, 150 62 C 190 40, 250 45, 290 70 L 332 40 L 318 130 L 350 210 L 285 185 C 240 215, 190 220, 150 210 C 100 205, 50 175, 25 150 Z';
  els.push(pos(`<ClipPath path="${fishPath}" viewBox="0 0 400 260"><Container color="#2B3442"/></ClipPath>`, { left: PX, top: PY, width: 400 * S, height: 260 * S }));
  // eye
  const [ex, ey] = at(170, 100);
  els.push(circle(ex, ey, 12, '#E8E2D5'));
  els.push(circle(ex + 2, ey, 6, '#1C2430'));
  // teeth along the upper jaw
  for (let i = 0; i < 5; i++) {
    const [tx, ty] = at(38 + i * 13, 112 - i * 3);
    els.push(pos(`<Transform matrix="rotate(18deg)" alignment="CENTER"><Container width="7" height="16" color="#E8E2D5"/></Transform>`, { left: tx - 3, top: ty }));
  }
  // pectoral fin
  const [fx, fy] = at(210, 180);
  els.push(pos(`<Transform matrix="rotate(28deg)" alignment="CENTER"><Container width="70" height="16" color="#3A4658" borderRadius="8"/></Transform>`, { left: fx - 35, top: fy - 8 }));
  // lure stalk (two rotated segments) + glowing bulb
  const [s1x, s1y] = at(150, 62);
  els.push(pos(`<Transform matrix="rotate(-40deg)" alignment="CENTER"><Container width="58" height="5" color="#2B3442"/></Transform>`, { left: s1x - 52, top: s1y - 18 }));
  const [s2x, s2y] = at(120, 30);
  els.push(pos(`<Transform matrix="rotate(-58deg)" alignment="CENTER"><Container width="46" height="5" color="#2B3442"/></Transform>`, { left: s2x - 40, top: s2y - 8 }));
  const [bx, by] = at(85, 16);
  els.push(circle(bx, by, 24, '#F5D06B'));
  els.push(circle(bx, by, 44, 'transparent', 'border="2 #F5D06B88"'));
  els.push(circle(bx, by, 64, 'transparent', 'border="1 #F5D06B44"'));
  // numbered markers
  const mark = (vx, vy, n) => {
    const [x, y] = at(vx, vy);
    els.push(circle(x, y, 24, C.bg, `border="1 ${C.ink}"`));
    els.push(pos(mono(String(n), { fs: 14, color: C.ink, align: 'center' }), { left: x - 7, top: y - 8, width: 14 }));
  };
  mark(85, 16, 1); mark(48, 122, 2); mark(332, 122, 3); mark(210, 196, 4);

  // key
  const keyY = 700;
  const key = [[1, '发光诱饵：内含发光细菌', 'lure'], [2, '长牙：可向内倾倒', 'teeth'], [3, '尾鳍：推进', 'tail'], [4, '胸鳍：转向', 'fin']];
  key.forEach(([n, label], i) => {
    const x = X + (i % 2) * 340, y = keyY + Math.floor(i / 2) * 40;
    els.push(mono(String(n), { fs: 16, color: C.ink }));
    els.push(pos(mono(String(n), { fs: 16, color: C.ink }), { left: x, top: y }));
    els.push(pos(txt(label, { fs: 16, color: C.muted }), { left: x + 22, top: y - 2 }));
  });
  els.push(rect(X, 796, 660, 1, C.border));
  els.push(pos(txt('一些鮟鱇鱼在诱饵里养殖发光细菌：鱼提供营养，细菌提供光。', { fs: 18 }), { left: X, top: 816, width: 660 }));
  els.push(pos(txt('图为几何示意，非解剖精确绘制；比例与体长来自想象而非测量。', { fs: 16, color: C.muted }), { left: X, top: 856, width: 660 }));
  els.push(pos(mono('S05 · NOAA factsheet（细菌共生）', { fs: 14, color: C.faint }), { left: X, top: 900 }));
  writeFileSync(`${dir}/anglerfish-plate-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-05 ok');
}
'''
s = s[:start] + new
io.open(p, 'w', encoding='utf-8').write(s)
print('case-05 rewritten')
