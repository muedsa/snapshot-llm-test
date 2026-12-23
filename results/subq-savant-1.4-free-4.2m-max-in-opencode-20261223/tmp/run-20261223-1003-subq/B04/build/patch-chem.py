import io

p = 'tmp/run-20261223-1003-subq/B04/build/build-a.mjs'
s = io.open(p, encoding='utf-8').read()
start = s.index('// ---------- case-03 chemistry ----------')
end = s.index('// ---------- case-04 functions ----------')
new = '''// ---------- case-03 chemistry ----------
{
  const dir = W('case-03');
  const C = LIGHT, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1000, hh = 700;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(serif('发光的化学反应', { fs: 40, style: 'BOLD' }), { left: 60, top: 44 }));
  els.push(pos(txt('化学发光：酶把底物和氧变成光', { fs: 20, color: C.muted }), { left: 62, top: 96 }));
  // substrate
  els.push(circle(120, 300, 70, C.amber));
  els.push(pos(txt('荧光素', { fs: 22, style: 'BOLD', align: 'center' }), { left: 60, top: 346, width: 120 }));
  els.push(pos(mono('luciferin', { fs: 16, color: C.muted, align: 'center' }), { left: 60, top: 374, width: 120 }));
  els.push(pos(txt('+', { fs: 44, color: C.muted }), { left: 196, top: 278 }));
  // oxygen
  els.push(circle(262, 288, 34, C.coral)); els.push(circle(288, 302, 34, C.coral));
  els.push(pos(txt('O₂', { fs: 22, style: 'BOLD', align: 'center' }), { left: 230, top: 346, width: 90 }));
  // reaction arrow with the enzyme above it (catalyst, not consumed)
  els.push(rect(320, 299, 250, 2, C.ink));
  els.push(pos(`<Transform matrix="rotate(45deg)" alignment="CENTER"><Container width="10" height="10" color="${C.ink}"/></Transform>`, { left: 564, top: 295 }));
  els.push(rect(360, 190, 150, 66, C.cyan, 'borderRadius="33"'));
  els.push(pos(txt('荧光素酶', { fs: 20, style: 'BOLD', color: '#FFFFFF', align: 'center' }), { left: 360, top: 208, width: 150 }));
  els.push(pos(mono('luciferase · 催化', { fs: 14, color: C.muted, align: 'center' }), { left: 340, top: 262, width: 190 }));
  els.push(rect(435, 256, 2, 36, C.cyan));
  // products
  els.push(circle(640, 300, 60, C.violet));
  els.push(pos(txt('氧化荧光素', { fs: 20, style: 'BOLD', align: 'center' }), { left: 580, top: 346, width: 120 }));
  els.push(pos(mono('oxyluciferin', { fs: 16, color: C.muted, align: 'center' }), { left: 580, top: 374, width: 120 }));
  els.push(pos(txt('+', { fs: 40, color: C.muted }), { left: 726, top: 278 }));
  els.push(circle(790, 298, 34, '#F5D06B'));
  els.push(circle(790, 298, 54, 'transparent', 'border="2 #F5D06B"'));
  els.push(circle(790, 298, 74, 'transparent', 'border="1 #F5D06B66"'));
  els.push(pos(txt('光', { fs: 22, style: 'BOLD', align: 'center' }), { left: 760, top: 346, width: 60 }));
  // enzyme recycling note (no misleading loop lines)
  els.push(pos(txt('↻ 酶在反应后不被消耗，可循环使用', { fs: 20, color: C.cyan }), { left: 360, top: 420 }));
  // notes
  els.push(rect(60, 520, 880, 1, C.border));
  els.push(pos(txt('不同物种使用不同的荧光素与荧光素酶；有些还需钙、镁离子或 ATP。', { fs: 18, color: C.muted }), { left: 60, top: 540, width: 880 }));
  els.push(pos(txt('图为机制示意：底物与氧在酶催化下被氧化，产物发出光；不按分子结构比例。', { fs: 16, color: C.faint }), { left: 60, top: 576, width: 880 }));
  writeFileSync(`${dir}/chemistry-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-03 ok');
}

'''
s = s[:start] + new + s[end:]
io.open(p, 'w', encoding='utf-8').write(s)
print('case-03 rewritten')
