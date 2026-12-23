// B01 case-04: stargazing guide 1000x1400 (illustrative sky chart, not an ephemeris)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-04';
mkdirSync(DIR, { recursive: true });

const C = { bg: '#070B1A', panel: '#0B1226', border: '#1E2A4A', ink: '#E8EDF8', muted: '#8FA0C0', faint: '#5A6A8C', amber: '#F5C36B', line: '#2A3A66' };
const H = makeHelpers(C);
const { pos, txt, rect, circle } = H;
const W = 1000, Hh = 1400;

// deterministic star field
let seed = 20261107;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const els = [];
els.push(rect(0, 0, W, Hh, C.bg));
for (let i = 0; i < 110; i++) {
  const x = rnd() * W, y = rnd() * Hh, d = 1 + Math.floor(rnd() * 3);
  const a = (20 + Math.floor(rnd() * 60)).toString(16).padStart(2, '0').toUpperCase();
  els.push(circle(+x.toFixed(1), +y.toFixed(1), d, `#FFFFFF${a}`));
}

// header
els.push(pos(txt('今夜观星指南', { fs: 44, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: 60, top: 54 }));
els.push(pos(txt('2026-11-07 · 21:00 · 城市北郊 · 肉眼与双筒', { fs: 20, color: C.muted }), { left: 60, top: 114 }));
// moon (illustrative)
els.push(circle(862, 108, 124, '#2A2440'));
els.push(circle(862, 108, 124, C.amber));
els.push(circle(781, 108, 124, C.bg));
els.push(pos(txt('月相 盈凸月 · 78%（示意）', { fs: 16, color: C.muted, align: 'right' }), { left: 640, top: 180, width: 300 }));

// sky chart panel
els.push(rect(60, 220, 880, 420, C.panel, `border="1 ${C.border}" borderRadius="12"`));
els.push(pos(txt('天区示意（北天 · 20:30 前后）', { fs: 20, color: C.muted }), { left: 80, top: 236 }));
const star = (x, y, d = 5, color = C.ink) => circle(x, y, d, color);
const link = (a, b) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  els.push(pos(`<Transform matrix="rotate(${ang.toFixed(2)}deg)" alignment="CENTER"><Container width="${len.toFixed(1)}" height="1" color="${C.line}"/></Transform>`, { left: (a[0] - len / 2).toFixed(1), top: (a[1] - 0.5).toFixed(1) }));
};
// Andromeda
const and = [[300, 420], [360, 380], [430, 360], [500, 320]];
and.slice(1).forEach((p, i) => link(and[i], p));
and.forEach(([x, y]) => els.push(star(x, y, 6)));
els.push(pos(txt('仙女座 And', { fs: 18, color: C.muted }), { left: 510, top: 306 }));
// M31 marker
els.push(circle(470, 350, 26, '#F5C36B33', 'border="1 #F5C36B88"'));
els.push(pos(txt('M31', { fs: 16, color: C.amber }), { left: 452, top: 380 }));
// Pleiades cluster
const ple = [[700, 300], [716, 316], [734, 306], [748, 324], [722, 334], [706, 330], [740, 342]];
ple.forEach(([x, y]) => els.push(star(x, y, 4, '#CFE0FF')));
els.push(pos(txt('昴星团 M45', { fs: 18, color: C.muted }), { left: 690, top: 356 }));
// Orion
const ori = [[360, 540], [390, 520], [410, 560], [430, 545], [450, 575], [470, 555], [500, 585]];
const belt = [ori[2], ori[3], ori[4]];
belt.slice(1).forEach((p, i) => link(belt[i], p));
link(ori[0], ori[2]); link(ori[1], ori[3]); link(ori[4], ori[6]); link(ori[5], ori[6]);
ori.forEach(([x, y]) => els.push(star(x, y, 5)));
els.push(pos(txt('猎户座 Ori', { fs: 18, color: C.muted }), { left: 480, top: 596 }));
// Jupiter
els.push(circle(600, 470, 14, C.amber));
els.push(pos(txt('木星', { fs: 16, color: C.amber }), { left: 612, top: 482 }));

// targets
const targets = [
  { id: 'M31', title: 'M31 仙女座大星系', dir: '东北', best: '20:30–22:00', level: '中', desc: '肉眼是一团模糊光斑；双筒可见椭圆盘与明亮核心。', icon: 'galaxy' },
  { id: 'JUP', title: '木星', dir: '东南', best: '22:00–23:30', level: '易', desc: '最亮的行星，金白色；双筒可见四颗伽利略卫星排成一线。', icon: 'planet' },
  { id: 'M45', title: '昴星团', dir: '东', best: '23:00–00:30', level: '易', desc: '肉眼 6–7 颗蓝白星，双筒下更密集璀璨。', icon: 'cluster' },
];
targets.forEach((t, i) => {
  const y = 680 + i * 132;
  els.push(rect(60, y, 880, 116, C.panel, `border="1 ${C.border}" borderRadius="12"`));
  if (t.icon === 'galaxy') { els.push(circle(112, y + 58, 52, '#F5C36B22', 'border="1 #F5C36B66"')); els.push(circle(112, y + 58, 20, '#F5C36B55')); els.push(circle(112, y + 58, 8, C.amber)); }
  if (t.icon === 'planet') { els.push(circle(112, y + 58, 44, C.amber)); els.push(rect(88, y + 55, 48, 6, '#E9B65B', 'borderRadius="3"')); }
  if (t.icon === 'cluster') { [[96, 46], [116, 40], [130, 54], [104, 62], [124, 66], [136, 44]].forEach(([dx, dy]) => els.push(circle(dx, y + dy, 7, '#CFE0FF'))); }
  els.push(pos(txt(t.title, { fs: 28, style: 'BOLD' }), { left: 170, top: y + 12 }));
  els.push(pos(txt(`方向 ${t.dir} · 最佳 ${t.best} · 难度 ${t.level}`, { fs: 18, color: C.amber }), { left: 170, top: y + 50 }));
  els.push(pos(txt(t.desc, { fs: 18, color: C.muted }), { left: 170, top: y + 78 }));
});

// tips
els.push(rect(60, 1100, 880, 1, C.border));
els.push(pos(txt('观星提示', { fs: 24, style: 'BOLD' }), { left: 60, top: 1118 }));
const tips = ['让眼睛在黑暗中适应 20 分钟，再看暗弱天体。', '避开路灯与手机白光，必要时用红光手电。', '带保暖外套与热水；高倍数先看亮目标。'];
tips.forEach((t, i) => els.push(pos(txt(`• ${t}`, { fs: 18, color: C.muted }), { left: 60, top: 1158 + i * 34 })));
els.push(pos(txt('星图为示意，非实时星历 · 月相为示意绘制 · 目标位置随日期变化', { fs: 16, color: C.faint }), { left: 60, top: 1330 }));

const dsl = wrap(W, Hh, els, { background: C.bg });
writeFileSync(`${DIR}/stargazing-guide-${version}.snapshot`, dsl);
console.log('wrote stargazing guide', version, '| stars', 110, '| targets', targets.length);
