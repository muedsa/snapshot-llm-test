// B01 case-05: pour-over brew card 1000x1000 (fictional bean list, example recipe)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-05';
mkdirSync(DIR, { recursive: true });

const C = { paper: '#F3EAD9', ink: '#2B2118', muted: '#6E5F4E', faint: '#94836E', accent: '#B4532A', green: '#3F6B4A', line: '#D9C9B0', panel: '#EDE1CC' };
const H = makeHelpers(C);
const { pos, txt, rect, circle } = H;
const W = 1000, Hh = 1000;

// recipe data (single source for the table and the pour steps)
const dose = 15, water = 250, temp = 93, ratio = (water / dose).toFixed(1), total = '2:30';
const pours = [
  { at: '0:00', to: 45, note: '焖蒸 · 轻摇匀' },
  { at: '0:45', to: 140, note: '中心小水流' },
  { at: '1:15', to: 220, note: '绕圈注水' },
  { at: '1:45', to: 250, note: '收尾 · 轻转' },
];
const pourSum = pours[pours.length - 1].to;
if (pourSum !== water) throw new Error(`pour sum ${pourSum} != water ${water}`);
const cumul = pours.map((p) => p.to);
const increasing = cumul.every((v, i) => i === 0 || v > cumul[i - 1]);
if (!increasing) throw new Error('cumulative pours must increase');

const els = [];
els.push(rect(0, 0, W, Hh, C.paper));
els.push(rect(0, 0, W, 8, C.accent));
// header
els.push(pos(txt('手冲冲煮卡', { fs: 44, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: 60, top: 48 }));
els.push(pos(txt('V60 · 单杯 · 示例配方', { fs: 20, color: C.muted }), { left: 62, top: 108 }));
els.push(pos(txt('ETHIOPIA GUJI · 水洗', { fs: 20, color: C.accent, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC', align: 'right' }), { left: 600, top: 104, width: 340 }));

// recipe grid 3x2
const cells = [
  ['粉量', `${dose} g`], ['水量', `${water} g`], ['水温', `${temp}°C`],
  ['研磨', '中细 · 白砂糖'], ['粉水比', `1:${ratio}`], ['总时长', total],
];
cells.forEach(([k, v], i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const x = 60 + col * 300, y = 156 + row * 84;
  els.push(rect(x, y, 280, 68, C.panel, `border="1 ${C.line}" borderRadius="10"`));
  els.push(pos(txt(k, { fs: 16, color: C.faint }), { left: x + 16, top: y + 10 }));
  els.push(pos(txt(v, { fs: 24, style: 'BOLD' }), { left: x + 16, top: y + 32 }));
});

// flavor wheel
const cx = 260, cy = 660, R = 150;
els.push(pos(txt('风味轮（杯测笔记）', { fs: 24, style: 'BOLD' }), { left: 60, top: 360 }));
[60, 105, 150].forEach((r) => els.push(circle(cx, cy, r * 2, 'transparent', `border="1 ${C.line}"`)));
els.push(pos(txt('风味', { fs: 16, color: C.faint, align: 'center' }), { left: cx - 40, top: cy - 10, width: 80 }));
const flavors = [
  { name: '花香', score: 4, color: '#C46A8A', ang: -90 },
  { name: '柑橘', score: 5, color: '#D97A2B', ang: -30 },
  { name: '蜂蜜', score: 3, color: '#C9A227', ang: 30 },
  { name: '红茶', score: 4, color: '#8A5A3B', ang: 90 },
  { name: '坚果', score: 2, color: '#A98A5B', ang: 150 },
  { name: '可可', score: 2, color: '#6B4A33', ang: 210 },
];
for (const f of flavors) {
  const rad = (f.ang * Math.PI) / 180;
  const len = (f.score / 5) * R;
  const ex = cx + Math.cos(rad) * len, ey = cy + Math.sin(rad) * len;
  const mid = len / 2;
  const mx = cx + Math.cos(rad) * mid, my = cy + Math.sin(rad) * mid;
  const deg = f.ang.toFixed(2);
  els.push(pos(`<Transform matrix="rotate(${deg}deg)" alignment="CENTER"><Container width="${len.toFixed(1)}" height="2" color="${f.color}" borderRadius="1"/></Transform>`, { left: (mx - len / 2).toFixed(1), top: (my - 1).toFixed(1) }));
  els.push(circle(ex, ey, 12, f.color));
  const lx = cx + Math.cos(rad) * (R + 34), ly = cy + Math.sin(rad) * (R + 34);
  els.push(pos(txt(f.name, { fs: 20, color: C.ink, align: 'center' }), { left: (lx - 45).toFixed(1), top: (ly - 12).toFixed(1), width: 90 }));
  els.push(pos(txt(`${f.score}/5`, { fs: 16, color: C.faint, align: 'center' }), { left: (lx - 45).toFixed(1), top: (ly + 16).toFixed(1), width: 90 }));
}

// pour steps
const sx = 520;
els.push(pos(txt('分段注水', { fs: 24, style: 'BOLD' }), { left: sx, top: 360 }));
els.push(rect(sx + 4, 400, 2, 340, C.line));
pours.forEach((p, i) => {
  const y = 400 + i * 88;
  els.push(circle(sx + 5, y + 10, 12, C.accent));
  els.push(pos(txt(p.at, { fs: 22, style: 'BOLD', family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: sx + 24, top: y - 4 }));
  els.push(pos(txt(`注至 ${p.to} g`, { fs: 22 }), { left: sx + 110, top: y - 4 }));
  els.push(pos(txt(p.note, { fs: 18, color: C.muted }), { left: sx + 250, top: y + 2 }));
});
els.push(pos(txt(`${total} 滴滤完成 · 倒杯 · 稍冷后饮用`, { fs: 20, color: C.muted }), { left: sx + 24, top: 748 }));

// bottom notes
els.push(rect(60, 892, 880, 1, C.line));
els.push(pos(txt('豆：虚构 Ethiopia Guji（水洗）· 烘焙日期 2026-10-28 · 配方为示例', { fs: 16, color: C.faint }), { left: 60, top: 908 }));
els.push(pos(txt('粉水比 1:16.7 · 水质偏软 · 每杯 ±10 秒按风味微调', { fs: 16, color: C.faint }), { left: 60, top: 936 }));

const dsl = wrap(W, Hh, els, { background: C.paper });
writeFileSync(`${DIR}/coffee-brew-card-${version}.snapshot`, dsl);
console.log('wrote coffee brew card', version, '| pour sum', pourSum, '| ratio', ratio);
