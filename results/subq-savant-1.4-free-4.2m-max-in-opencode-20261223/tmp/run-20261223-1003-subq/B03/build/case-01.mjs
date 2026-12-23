// B03 case-01: planetarium poster 1080x1620 - ClipOval + ImageFiltered glow + gradient planet
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-01';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers({ ...T, ink: '#F2EFE6' });
const { pos, txt, serif, mono, rect, circle } = H;

const W = 1080, Hh = 1620;
let seed = 424242;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const els = [];
els.push(rect(0, 0, W, Hh, '#05060E'));
for (let i = 0; i < 140; i++) {
  const x = rnd() * W, y = rnd() * Hh, d = 1 + Math.floor(rnd() * 2);
  const a = (14 + Math.floor(rnd() * 60)).toString(16).padStart(2, '0').toUpperCase();
  els.push(circle(+x.toFixed(1), +y.toFixed(1), d, `#FFFFFF${a}`));
}
// glow behind the planet
els.push(pos(`<ImageFiltered sigmaX="46" sigmaY="46"><Container width="520" height="520" color="#F5C36B55" borderRadius="260"/></ImageFiltered>`, { left: 430, top: 300 }));
// ring behind the planet
els.push(pos(`<Transform matrix="rotate(-18deg)" alignment="CENTER"><Container width="540" height="16" color="#E8B84B" borderRadius="8"/></Transform>`, { left: 400, top: 612 }));
// planet: ClipOval around a gradient container
els.push(pos(`<ClipOval><Container width="420" height="420" gradientType="linear" gradientBegin="-1 -1" gradientEnd="1 1" gradientColors="#F7DDB1,#D9903F" gradientStops="0 1"/></ClipOval>`, { left: 470, top: 500, width: 420, height: 420 }));
// text
els.push(pos(serif('星野天文馆', { fs: 40, color: '#F2EFE6', style: 'BOLD' }), { left: 80, top: 72 }));
els.push(pos(txt('STARFIELD PLANETARIUM', { fs: 20, color: '#8FA0C0', spacing: 4 }), { left: 82, top: 126 }));
els.push(pos(serif('土星与环', { fs: 116, color: '#F2EFE6', style: 'BOLD' }), { left: 76, top: 880 }));
els.push(pos(txt('2026 年 11 月 · 天象厅', { fs: 32, color: '#E8B84B' }), { left: 80, top: 1040 }));
els.push(pos(txt('放映：每周六 19:30 / 21:00（含 15 分钟讲解）', { fs: 26, color: '#C9C2D8' }), { left: 80, top: 1092 }));
els.push(pos(txt('购票：staryfield.example.org', { fs: 24, color: '#8FA0C0', family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 80, top: 1146 }));
els.push(pos(txt('成人 60 元 · 学生 40 元 · 现场售票处 18:30 开放', { fs: 24, color: '#8FA0C0' }), { left: 80, top: 1184 }));
els.push(rect(80, 1540, 920, 1, '#2A3350'));
els.push(pos(txt('图片与数据为虚构示例 · 由 Snapshot DSL 绘制', { fs: 18, color: '#5D6E8C' }), { left: 80, top: 1560 }));

writeFileSync(`${DIR}/planetarium-poster-${version}.snapshot`, wrap(W, Hh, els, { background: '#05060E' }));
console.log('wrote planetarium poster', version);
