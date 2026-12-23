// B03 case-08: 24 solar terms scroll 1600x600 - procedural composition, Opacity, ClipRect
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-08';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle } = H;

const terms = ['立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒'];
const seasons = [
  { name: '春', color: '#7BA05B' }, { name: '夏', color: '#D9A441' },
  { name: '秋', color: '#C4703A' }, { name: '冬', color: '#5B7FA6' },
];
if (terms.length !== 24) throw new Error('24 terms');

const W = 1600, Hh = 600;
const BX = 80, BY = 220, BW = 1440, COL = BW / 24;
const els = [];
els.push(rect(0, 0, W, Hh, '#F7F2E6'));
els.push(pos(serif('二十四节气', { fs: 48, style: 'BOLD' }), { left: BX, top: 56 }));
els.push(pos(txt('一年 · 四季 · 二十四段 · 每段一格', { fs: 20, color: T.muted }), { left: BX + 2, top: 124 }));
els.push(pos(mono('2026 · 示意长卷', { fs: 18, color: T.faint, align: 'right' }), { left: 1200, top: 70, width: 320 }));

// season labels + boundary ticks
seasons.forEach((s, i) => {
  const x = BX + i * 6 * COL;
  els.push(pos(txt(`${s.name}季`, { fs: 22, color: s.color, style: 'BOLD' }), { left: x + 4, top: 180 }));
  els.push(rect(x, BY, 2, 300, s.color));
});

// clipped band (children use stack-local coordinates)
const band = [];
for (let i = 0; i < 24; i++) {
  const s = seasons[Math.floor(i / 6)];
  const x = i * COL;
  band.push(rect(x, 0, COL, 300, '#FBF7EE'));
  band.push(rect(x, 0, COL, 8, s.color));
  // vertical name: width = font size forces one char per line
  band.push(pos(txt(terms[i], { fs: 22, color: '#2B2118', align: 'center' }), { left: x, top: 26, width: 22 }));
  // procedural dot wave: amplitude follows a sine over the index
  const amp = 20 + 26 * Math.sin((i / 24) * Math.PI * 2);
  for (let d = 0; d < 4; d++) band.push(circle(x + COL / 2, 210 - d * 14 - amp, 5, s.color));
  band.push(rect(x + COL - 1, 0, 1, 300, '#E4DAC6'));
}
// sun at 夏至 (index 9), moon at 冬至 (index 21)
band.push(circle(9.5 * COL, 120, 26, '#F5C36B'));
band.push(circle(21.5 * COL, 120, 26, '#DCE6F2'));
els.push(pos(`<ClipRect><SizedBox width="${BW}" height="300"><Stack alignment="TOP_LEFT">${band.join('')}</Stack></SizedBox></ClipRect>`, { left: BX, top: BY, width: BW, height: 300 }));

els.push(pos(txt('传统节气名称；色带按季节分组，圆点高度由序号正弦生成。', { fs: 18, color: T.muted }), { left: BX, top: 556 }));
writeFileSync(`${DIR}/solar-terms-scroll-${version}.snapshot`, wrap(W, Hh, els, { background: '#F7F2E6' }));
console.log('wrote solar terms scroll', version, '| terms', terms.length);
