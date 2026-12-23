// B03 case-09: sleep-cycle chart 1080x1350 - exact computed geometry
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-09';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle } = H;

const W = 1080, Hh = 1350;
// one night, minutes from 23:00
const segs = [
  [0, 18, '浅睡'], [18, 52, '深睡'], [52, 72, '浅睡'], [72, 92, 'REM'], [92, 97, '清醒'],
  [97, 112, '浅睡'], [112, 142, '深睡'], [142, 166, '浅睡'], [166, 188, 'REM'], [188, 192, '清醒'],
  [192, 207, '浅睡'], [207, 229, '深睡'], [229, 258, '浅睡'], [258, 283, 'REM'], [283, 287, '清醒'],
  [287, 302, '浅睡'], [302, 316, '深睡'], [316, 346, '浅睡'], [346, 378, 'REM'], [378, 383, '清醒'],
  [383, 420, '浅睡'], [420, 450, 'REM'], [450, 480, '浅睡'],
];
const stages = ['清醒', 'REM', '浅睡', '深睡'];
const stageMin = Object.fromEntries(stages.map((s) => [s, segs.filter((q) => q[2] === s).reduce((a, q) => a + (q[1] - q[0]), 0)]));
const total = Object.values(stageMin).reduce((a, b) => a + b, 0);
if (total !== 480) throw new Error('stage minutes');
const cycles = [92, 91, 91, 91];
if (cycles.reduce((a, b) => a + b, 0) + (480 - 365) !== 480) throw new Error('cycle sum');
if (Math.min(...cycles) < 85 || Math.max(...cycles) > 95) throw new Error('cycle not ~90');
const pct = (n) => `${(Math.floor((n / 480) * 10000 + 0.5) / 100).toFixed(2)}%`;
const deepFirstTwo = segs.filter((q) => q[2] === '深睡' && q[0] < 188).reduce((a, q) => a + q[1] - q[0], 0);

const colors = { 清醒: '#F2C14E', REM: '#A78BFA', 浅睡: '#5B8DEF', 深睡: '#2F6B4A' };
const els = [];
els.push(rect(0, 0, W, Hh, '#FBFAF6'));
els.push(rect(0, 0, W, 10, '#2F4B7C'));
els.push(pos(serif('睡眠周期', { fs: 46, style: 'BOLD' }), { left: 56, top: 44 }));
els.push(pos(txt('一晚约 8 小时 · 4 个主要周期 · 每周期约 90 分钟', { fs: 20, color: T.muted }), { left: 58, top: 108 }));
els.push(pos(txt('23:00 → 07:00', { fs: 22, color: T.faint, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC', align: 'right' }), { left: 660, top: 60, width: 364 }));

// hypnogram
const X0 = 160, X1 = 1030, TOP = 190, ROW = 84;
const px = (min) => X0 + (min / 480) * (X1 - X0);
stages.forEach((s, i) => {
  const y = TOP + i * ROW;
  els.push(rect(X0, y + 34, X1 - X0, 1, '#E7E2D6'));
  els.push(pos(txt(s, { fs: 18, color: T.muted, align: 'right' }), { left: 60, top: y + 24, width: 84 }));
});
for (const [a, b, s] of segs) {
  const i = stages.indexOf(s);
  const y = TOP + i * ROW + 22;
  els.push(rect(px(a) + 1, y, Math.max(2, px(b) - px(a) - 2), 24, colors[s], 'borderRadius="6"'));
}
// time axis
for (let m = 0; m <= 480; m += 60) {
  els.push(rect(px(m), TOP - 6, 1, 4 * ROW + 6, '#EDE8DC'));
  els.push(pos(txt(`${String((23 + Math.floor(m / 60)) % 24).padStart(2, '0')}:00`, { fs: 16, color: T.faint, align: 'center' }), { left: px(m) - 40, top: TOP + 4 * ROW + 10, width: 80 }));
}
// cycle markers
let acc = 0;
[0, ...cycles].forEach((c, i) => {
  acc += c;
  if (i === 0) return;
  els.push(rect(px(acc), TOP - 10, 1, 4 * ROW + 10, '#B9B2A2'));
  if (i <= 4) els.push(pos(txt(`周期 ${i}`, { fs: 16, color: T.faint }), { left: px(acc) + 6, top: TOP - 30 }));
});
els.push(pos(txt('周期 1–4 由浅入深再回到浅睡/REM；后半夜深睡减少。', { fs: 16, color: T.muted }), { left: X0, top: TOP + 4 * ROW + 48 }));

// stage totals
const TY = 640;
els.push(pos(serif('阶段合计（480 分钟）', { fs: 24, style: 'BOLD' }), { left: 56, top: TY }));
stages.forEach((s, i) => {
  const y = TY + 50 + i * 64;
  els.push(rect(56, y + 4, 16, 16, colors[s], 'borderRadius="4"'));
  els.push(pos(txt(s, { fs: 20 }), { left: 82, top: y }));
  els.push(rect(180, y + 8, 520, 14, '#EAE5D9', 'borderRadius="7"'));
  els.push(rect(180, y + 8, Math.round((stageMin[s] / 480) * 520), 14, colors[s], 'borderRadius="7"'));
  els.push(pos(mono(`${stageMin[s]} 分`, { fs: 20, align: 'right' }), { left: 716, top: y, width: 100 }));
  els.push(pos(mono(pct(stageMin[s]), { fs: 20, color: T.muted, align: 'right' }), { left: 826, top: y, width: 110 }));
});
// conclusion
els.push(rect(56, 1010, 968, 1, '#DAD3C4'));
els.push(pos(serif('可以读出什么', { fs: 24, style: 'BOLD' }), { left: 56, top: 1030 }));
els.push(pos(txt(`深睡 ${stageMin['深睡']} 分钟中 ${deepFirstTwo} 分钟集中在前两个周期；REM 则在后续周期变长。`, { fs: 18 }), { left: 56, top: 1070, width: 960 }));
els.push(pos(txt('示意数据，非医学建议；每个人的睡眠结构不同。', { fs: 18, color: T.muted }), { left: 56, top: 1110 }));
els.push(pos(txt('阶段条按分钟精确绘制：x = 起止分钟 × 比例；合计由脚本核对。', { fs: 16, color: T.faint }), { left: 56, top: 1160 }));

writeFileSync(`${DIR}/sleep-chart-${version}.snapshot`, wrap(W, Hh, els, { background: '#FBFAF6' }));
console.log('wrote sleep chart', version, '| stage minutes', JSON.stringify(stageMin), '| total', total);
