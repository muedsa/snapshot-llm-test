// B04 cases 01-05: cover, depth profile, chemistry, functions, anglerfish plate.
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap } from './lib.mjs';

const V = process.argv[2] || 'v1';
const ROOT = 'tmp/run-20261223-1003-subq/B04/build';
const W = (id) => { mkdirSync(`${ROOT}/${id}`, { recursive: true }); return `${ROOT}/${id}`; };
const DARK = { bg: '#050A14', panel: '#0B1526', border: '#1B2C44', ink: '#EAF2FF', muted: '#8FA3C0', faint: '#5D7290', cyan: '#4FD8E8', amber: '#F5B841', coral: '#FF6B6B', violet: '#A78BFA', green: '#7DE0A8' };
const LIGHT = { bg: '#F5F1E8', panel: '#EDE6D8', border: '#D8CDBA', ink: '#1C2430', muted: '#5F6B7A', faint: '#8B95A3', cyan: '#0E7C8C', amber: '#B4720A', coral: '#B23A3A', violet: '#6D5BB5', green: '#2F7A52' };

// ---------- case-01 cover ----------
{
  const dir = W('case-01');
  const C = DARK, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1080, hh = 1350;
  let seed = 771;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const els = [rect(0, 0, w, hh, C.bg)];
  for (let i = 0; i < 170; i++) {
    const x = rnd() * w, y = rnd() * hh, d = 1 + Math.floor(rnd() * 3);
    const a = (14 + Math.floor(rnd() * 70)).toString(16).padStart(2, '0').toUpperCase();
    els.push(circle(+x.toFixed(1), +y.toFixed(1), d, `#7FE7FF${a}`));
  }
  // glow at the bottom
  els.push(pos(`<ImageFiltered sigmaX="60" sigmaY="60"><Container width="700" height="240" color="#37C6DE30" borderRadius="120"/></ImageFiltered>`, { left: 190, top: 1000 }));
  els.push(pos(txt('视觉特辑 · 第 01 辑', { fs: 24, color: C.cyan, spacing: 6 }), { left: 80, top: 80 }));
  els.push(pos(serif('深海之光', { fs: 128, color: C.ink, style: 'BOLD' }), { left: 72, top: 420 }));
  els.push(pos(txt('生物发光：海洋里的第三种光', { fs: 34, color: C.muted }), { left: 80, top: 602 }));
  els.push(pos(txt('从化学到生态，从 200 米到午夜带', { fs: 22, color: C.faint }), { left: 80, top: 654 }));
  // depth scale
  els.push(rect(940, 760, 2, 420, C.border));
  [[760, '0 m'], [880, '200 m'], [1180, '1000 m']].forEach(([yy, label]) => {
    els.push(rect(932, yy, 18, 2, C.muted));
    els.push(pos(mono(label, { fs: 18, color: C.muted }), { left: 850, top: yy - 10 }));
  });
  els.push(pos(mono('深度示意', { fs: 16, color: C.faint }), { left: 850, top: 1190 }));
  els.push(pos(txt('叠光编辑部 · 2026 · 数据与图均为示意', { fs: 18, color: C.faint }), { left: 80, top: 1280 }));
  writeFileSync(`${dir}/cover-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-01 ok');
}

// ---------- case-02 depth profile ----------
{
  const dir = W('case-02');
  const C = DARK, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1600, hh = 900, X = 80, TOP = 150, BOT = 820;
  const maxDepth = 1200;
  const y = (m) => TOP + (m / maxDepth) * (BOT - TOP);
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(serif('垂直的海洋', { fs: 44, color: C.ink, style: 'BOLD' }), { left: X, top: 48 }));
  els.push(pos(txt('水层与光：越往下，阳光越少，生物光越重要', { fs: 22, color: C.muted }), { left: X + 1, top: 104 }));
  // zones
  const zones = [[0, 200, '阳光带', '#1B3A5C', '仍有足够阳光进行光合作用'], [200, 1000, '微光带', '#0E2340', '光迅速减弱；多数动物会发光'], [1000, 1200, '午夜带', '#050A14', '完全无阳光']];
  for (const [a, b, name, color, note] of zones) {
    els.push(rect(X, y(a), 700, y(b) - y(a), color, `border="1 ${C.border}"`));
    els.push(pos(txt(name, { fs: 28, color: C.ink, style: 'BOLD' }), { left: X + 16, top: y(a) + 10 }));
    els.push(pos(mono(`${a}–${b} m`, { fs: 18, color: C.muted }), { left: X + 16, top: y(a) + 44 }));
    els.push(pos(txt(note, { fs: 16, color: C.muted }), { left: X + 16, top: y(a) + 72 }));
  }
  // depth ticks
  for (let d = 0; d <= maxDepth; d += 200) {
    els.push(rect(X - 10, y(d), 10, 1, C.muted));
    els.push(pos(mono(`${d}`, { fs: 16, color: C.faint, align: 'right' }), { left: X - 70, top: y(d) - 9, width: 54 }));
  }
  // the 80% callout inside the twilight zone
  els.push(pos(txt('80%', { fs: 150, color: C.cyan, style: 'BOLD' }), { left: 860, top: 250 }));
  els.push(pos(txt('微光带水柱中的动物', { fs: 30, color: C.ink }), { left: 866, top: 440 }));
  els.push(pos(txt('大约会发光', { fs: 30, color: C.ink }), { left: 866, top: 480 }));
  els.push(pos(txt('（估算；取决于如何计数，来源见 sources.json S02/S04）', { fs: 16, color: C.muted }), { left: 866, top: 528 }));
  // animals at depth
  const crit = [[60, '甲藻', '表层蓝光'], [420, '水母', '受触碰闪光'], [560, '萤火鱿', '繁殖季发光'], [860, '鮟鱇鱼', '发光诱饵'], [1100, '发光细菌', '共生 / 自由生活']];
  crit.forEach(([d, name, note]) => {
    els.push(circle(1260, y(d), 10, C.cyan));
    els.push(pos(txt(name, { fs: 20, color: C.ink }), { left: 1280, top: y(d) - 14 }));
    els.push(pos(txt(note, { fs: 16, color: C.muted }), { left: 1280, top: y(d) + 10 }));
    els.push(rect(X + 702, y(d), 1260 - X - 702, 1, '#1B2C4466'));
  });
  els.push(pos(txt('深度为示意；生物可在多个水层出现。', { fs: 16, color: C.faint }), { left: X, top: 852 }));
  writeFileSync(`${dir}/depth-profile-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-02 ok');
}

// ---------- case-03 chemistry ----------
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

// ---------- case-04 functions ----------
{
  const dir = W('case-04');
  const C = LIGHT, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1080, hh = 1080, X = 60;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(serif('光的六种用途', { fs: 40, style: 'BOLD' }), { left: X, top: 44 }));
  els.push(pos(txt('动物用光做什么？以下为常见功能，具体机制仍在研究中。', { fs: 18, color: C.muted }), { left: X + 1, top: 96 }));
  const items = [
    ['诱饵', '用发光点吸引猎物靠近。', 'amber'],
    ['防御', '受触碰时闪光，惊吓或迷惑捕食者。', 'coral'],
    ['反照明', '腹部发光，抵消上方的光，隐藏轮廓。', 'cyan'],
    ['求偶', '同种个体间的信号，如萤火虫。', 'violet'],
    ['通讯', '群体或个体间的短程信号。', 'green'],
    ['警示', '明亮的颜色提醒“别碰我”。', 'amber'],
  ];
  const colorOf = (k) => C[k];
  items.forEach(([name, desc, key], i) => {
    const x = X + (i % 2) * 490, y = 156 + Math.floor(i / 2) * 280;
    els.push(rect(x, y, 460, 240, C.panel, `border="1 ${C.border}" borderRadius="14"`));
    // icon
    const ix = x + 44, iy = y + 60;
    els.push(circle(ix, iy, 46, colorOf(key)));
    if (name === '反照明') { els.push(rect(ix - 30, iy + 16, 60, 6, C.bg)); els.push(rect(ix - 20, iy + 30, 40, 6, C.bg)); }
    if (name === '求偶') { els.push(circle(ix - 12, iy - 30, 16, C.bg)); els.push(circle(ix + 12, iy - 30, 16, C.bg)); }
    if (name === '防御') { for (let k = 0; k < 5; k++) els.push(pos(`<Transform matrix="rotate(${k * 72}deg)" alignment="CENTER"><Container width="4" height="34" color="${C.bg}"/></Transform>`, { left: ix - 2, top: iy - 4 })); }
    els.push(pos(txt(name, { fs: 30, style: 'BOLD' }), { left: x + 86, top: y + 42 }));
    els.push(pos(txt(desc, { fs: 18, color: C.muted }), { left: x + 24, top: y + 140, width: 410 }));
    els.push(pos(mono(`0${i + 1}`, { fs: 16, color: C.faint, align: 'right' }), { left: x + 380, top: y + 18, width: 60 }));
  });
  els.push(pos(txt('图标为几何示意；功能分类参考 NOAA 与 Wikipedia（见 sources.json S01/S02/S05）。', { fs: 16, color: C.faint }), { left: X, top: 1030 }));
  writeFileSync(`${dir}/functions-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-04 ok');
}

// ---------- case-05 anglerfish plate ----------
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
  // lure stalk: segments between viewBox points, transformed precisely
  const stalkPts = [at(150, 62), at(122, 36), at(98, 20)];
  for (let i = 1; i < stalkPts.length; i++) {
    const [ax, ay] = stalkPts[i - 1], [bx2, by2] = stalkPts[i];
    const len = Math.hypot(bx2 - ax, by2 - ay);
    const ang = (Math.atan2(by2 - ay, bx2 - ax) * 180) / Math.PI;
    els.push(pos(`<Transform matrix="rotate(${ang.toFixed(2)}deg)" alignment="CENTER"><Container width="${len.toFixed(1)}" height="5" color="#2B3442"/></Transform>`, { left: ((ax + bx2) / 2 - len / 2).toFixed(1), top: ((ay + by2) / 2 - 2.5).toFixed(1) }));
  }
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
  const key = [[1, '发光诱饵：共生细菌', 'lure'], [2, '长牙：可向内倾倒', 'teeth'], [3, '尾鳍：推进', 'tail'], [4, '胸鳍：转向', 'fin']];
  key.forEach(([n, label], i) => {
    const x = X + (i % 2) * 340, y = keyY + Math.floor(i / 2) * 40;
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
