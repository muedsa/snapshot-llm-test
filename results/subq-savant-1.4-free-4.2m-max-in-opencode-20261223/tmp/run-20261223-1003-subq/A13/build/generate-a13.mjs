// A13 generator: brand icon directions, final symbol set, banner and poster.
// Run from suite root: node tmp/<run_id>/A13/build/generate-a13.mjs previews
//                        node tmp/<run_id>/A13/build/generate-a13.mjs final <A|B>
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A13/build`;
const mode = process.argv[2] || 'previews';
const direction = process.argv[3] || 'A';

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONT = 'Inter, Noto Sans CJK SC';
const text = (content, { size = 20, color = '#F2F7FF', style = null, spacing = null } = {}) => {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${FONT}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  return `<Text ${a.join(' ')}>${esc(content)}</Text>`;
};
const box = (children, { left, top, right, width, height } = {}) => {
  const a = [];
  if (left != null) a.push(`left="${left}"`);
  if (top != null) a.push(`top="${top}"`);
  if (right != null) a.push(`right="${right}"`);
  if (width != null) a.push(`width="${width}"`);
  if (height != null) a.push(`height="${height}"`);
  return `<Positioned ${a.join(' ')}>${children}</Positioned>`;
};
const rect = (left, top, width, height, color, extra = '') => box(`<Container color="${color}" ${extra}/>`, { left, top, width, height });
const wrap = (W, H, els, bg = null) => `<Snapshot type="png"${bg ? ` background="${bg}"` : ''}>\n  <SizedBox width="${W}" height="${H}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;

// ---------- icon geometry (normalized 512 space) ----------
const COLORS = { teal: '#2DD4BF', amber: '#F59E0B', pink: '#F472B6', core: '#F2F7FF' };
const ALPHA = 'B8';
const DIR_A = [
  { kind: 'circle', cx: 256, cy: 180, r: 106, color: COLORS.teal, alpha: 'C4' },
  { kind: 'circle', cx: 192, cy: 294, r: 106, color: COLORS.amber, alpha: 'C4' },
  { kind: 'circle', cx: 320, cy: 294, r: 106, color: COLORS.pink, alpha: 'C4' },
  { kind: 'circle', cx: 256, cy: 250, r: 46, color: COLORS.core, alpha: 'FF' },
];
const DIR_B = [
  { kind: 'square', x: 148, y: 148, s: 176, r: 36, color: COLORS.teal, alpha: ALPHA },
  { kind: 'square', x: 168, y: 168, s: 176, r: 36, color: COLORS.amber, alpha: ALPHA },
  { kind: 'hole', x: 188, y: 188, s: 176, r: 36, hole: { cx: 276, cy: 276, r: 56 }, color: COLORS.pink, alpha: ALPHA },
];

function drawIcon(x, y, size, shapes, { black = false } = {}) {
  const k = size / 512;
  const P = (v) => +(v * k).toFixed(3);
  const col = (c, a) => (black ? `#000000${a}` : `${c}${a}`);
  return shapes.map((sh) => {
    if (sh.kind === 'circle') {
      const d = sh.r * 2 * k;
      return rect(x + P(sh.cx - sh.r), y + P(sh.cy - sh.r), +d.toFixed(3), +d.toFixed(3), col(sh.color, sh.alpha), `borderRadius="${(d / 2).toFixed(3)}"`);
    }
    const w = P(sh.s), h = P(sh.s), rr = P(sh.r);
    if (sh.kind === 'square') {
      return rect(x + P(sh.x), y + P(sh.y), w, h, col(sh.color, sh.alpha), `borderRadius="${rr}"`);
    }
    // square with a circular hole via ClipPath even-odd
    const hc = P(sh.hole.cx), hy = P(sh.hole.cy), hr = P(sh.hole.r);
    const boxPath = `M0 0 H${w} V${h} H0 Z`;
    const holePath = `M${(hc - sh.x * k + hr).toFixed(3)} ${(hy - sh.y * k).toFixed(3)} A${hr} ${hr} 0 1 0 ${(hc - sh.x * k - hr).toFixed(3)} ${(hy - sh.y * k).toFixed(3)} A${hr} ${hr} 0 1 0 ${(hc - sh.x * k + hr).toFixed(3)} ${(hy - sh.y * k).toFixed(3)} Z`;
    return box(
      `<ClipPath path="${boxPath} ${holePath}" fillRule="EVEN_ODD"><Container color="${col(sh.color, sh.alpha)}" borderRadius="${rr}"/></ClipPath>`,
      { left: x + P(sh.x), top: y + P(sh.y), width: w, height: h },
    );
  }).join('');
}

if (mode === 'previews') {
  for (const [name, shapes] of [['a', DIR_A], ['b', DIR_B]]) {
    const dsl = wrap(512, 512, [drawIcon(0, 0, 512, shapes)]);
    writeFileSync(`${DIR}/preview-${name}.snapshot`, dsl);
  }
  console.log('wrote preview-a.snapshot, preview-b.snapshot');
} else {
  const shapes = direction === 'A' ? DIR_A : DIR_B;
  // symbol color + black
  writeFileSync(`${DIR}/symbol-color.snapshot`, wrap(512, 512, [drawIcon(0, 0, 512, shapes)]));
  writeFileSync(`${DIR}/symbol-black.snapshot`, wrap(512, 512, [drawIcon(0, 0, 512, shapes, { black: true })]));
  // banner 1200x400
  const banner = [
    rect(0, 0, 1200, 400, '#0B1220'),
    rect(860, -80, 420, 420, 'transparent', 'borderRadius="210" border="2 #2DD4BF22"'),
    drawIcon(64, 80, 240, shapes),
    box(text('叠光', { size: 64, color: '#F2F7FF', style: 'BOLD' }), { left: 348, top: 108 }),
    box(text('Layerlight', { size: 40, color: '#93A4BC', spacing: 3 }), { left: 350, top: 190 }),
    box(text('把复杂信息，组织成清晰画面', { size: 24, color: '#A9B8CC' }), { left: 350, top: 258 }),
    rect(350, 300, 84, 4, '#2DD4BF', 'borderRadius="2"'),
  ];
  writeFileSync(`${DIR}/brand-banner.snapshot`, wrap(1200, 400, banner, null));
  // poster 1080x1350 independent composition
  const poster = [
    rect(0, 0, 1080, 1350, '#0B1220'),
    rect(700, 1040, 300, 300, 'transparent', 'borderRadius="150" border="2 #2DD4BF1F"'),
    rect(820, 90, 360, 360, 'transparent', 'borderRadius="180" border="2 #60A5FA22"'),
    drawIcon(96, 140, 420, shapes),
    box(text('叠光', { size: 84, color: '#F2F7FF', style: 'BOLD' }), { left: 96, top: 640 }),
    box(text('Layerlight', { size: 40, color: '#93A4BC', spacing: 6 }), { left: 100, top: 746 }),
    box(text('把复杂信息，组织成清晰画面', { size: 30, color: '#A9B8CC' }), { left: 100, top: 818 }),
    rect(100, 880, 120, 5, '#2DD4BF', 'borderRadius="2"'),
    box(text('2026.11.07 · ONLINE', { size: 28, color: '#DCE7F5' }), { left: 100, top: 920 }),
    rect(96, 986, 168, 38, '#2DD4BF', 'borderRadius="19"'),
    box(text('OPEN BETA', { size: 20, color: '#06202A', style: 'BOLD', spacing: 1 }), { left: 112, top: 996 }),
    box(text('layerlight.example.org', { size: 24, color: '#93A4BC' }), { left: 100, top: 1220 }),
  ];
  writeFileSync(`${DIR}/launch-poster.snapshot`, wrap(1080, 1350, poster, null));
  console.log(`wrote symbol-color, symbol-black, brand-banner, launch-poster for direction ${direction}`);
}
