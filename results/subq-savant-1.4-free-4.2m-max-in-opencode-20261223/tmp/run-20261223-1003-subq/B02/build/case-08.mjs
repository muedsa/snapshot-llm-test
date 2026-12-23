// B02 case-08: quarterly impact report 1080x1350
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-08';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const W = 1080, Hh = 1350, X = 64;
// internally consistent numbers
const received = 200, repaired = 166, notRepaired = received - repaired;
if (repaired + notRepaired !== received) throw new Error('sum');
const rate = repaired / received;
const rateText = `${(Math.floor(rate * 10000 + 0.5) / 100).toFixed(2)}%`;
const monthly = [['04', 22], ['05', 30], ['06', 28], ['07', 34], ['08', 40], ['09', 46]];
if (monthly.reduce((a, m) => a + m[1], 0) !== received) throw new Error('monthly sum');
const volHours = 96, recycled = 37, diverted = '1.2 吨';

const els = [];
els.push(rect(0, 0, W, Hh, T.paper));
els.push(rect(0, 0, W, 220, T.green));
els.push(pos(txt('影响报告', { fs: 46, style: 'BOLD', color: T.cream, family: 'Noto Serif CJK SC' }), { left: X, top: 56 }));
els.push(pos(txt('2026 Q3 · 回春修理铺', { fs: 24, color: '#CFE3D2' }), { left: X + 1, top: 120 }));
els.push(pos(txt('社区修复 · 减少丢弃 · 技能共享', { fs: 18, color: '#A9C6B0' }), { left: X + 1, top: 156 }));
els.push(...stitch(X, 196, 260, T.orange, true, 10, 8, 3));

// hero numbers
els.push(pos(txt(String(received), { fs: 96, style: 'BOLD', color: T.ink }), { left: X, top: 250 }));
els.push(pos(txt('件物品送到店里', { fs: 24, color: T.muted }), { left: X + 4, top: 380 }));
els.push(pos(txt(String(repaired), { fs: 96, style: 'BOLD', color: T.green }), { left: X, top: 440 }));
els.push(pos(txt('件被修复', { fs: 24, color: T.muted }), { left: X + 4, top: 570 }));
// ring with the rate
const cx = 780, cy = 470;
els.push(circle(cx, cy, 300, 'transparent', `border="26 ${T.paper2}"`));
els.push(circle(cx, cy, 34, T.green));
els.push(pos(txt(rateText, { fs: 64, style: 'BOLD', align: 'center' }), { left: cx - 150, top: cy - 44, width: 300 }));
els.push(pos(txt('修复率', { fs: 22, color: T.muted, align: 'center' }), { left: cx - 150, top: cy + 42, width: 300 }));
els.push(pos(txt(`${repaired} / ${received}`, { fs: 18, color: T.faint, align: 'center' }), { left: cx - 150, top: cy + 76, width: 300 }));
els.push(pos(txt('环为装饰，比例见下方横条', { fs: 16, color: T.faint, align: 'center' }), { left: cx - 150, top: cy + 104, width: 300 }));
// proportion bar under the hero numbers
els.push(rect(X, 640, 952, 20, T.paper2, 'borderRadius="10"'));
els.push(rect(X, 640, Math.round(952 * rate), 20, T.green, 'borderRadius="10"'));
els.push(pos(txt(`已修复 ${repaired} 件`, { fs: 16, color: T.green }), { left: X, top: 616 }));
els.push(pos(txt(`未修复 ${notRepaired} 件`, { fs: 16, color: T.muted, align: 'right' }), { left: X + 752, top: 616, width: 200 }));

// monthly bars
els.push(pos(serif('每月收到', { fs: 26, style: 'BOLD' }), { left: X, top: 690 }));
const maxM = Math.max(...monthly.map((m) => m[1]));
monthly.forEach(([m, v], i) => {
  const x = X + i * 160;
  const h = Math.round((v / maxM) * 200);
  els.push(rect(x, 920 - h, 96, h, T.orange, 'borderRadius="4"'));
  els.push(pos(txt(m, { fs: 18, color: T.muted, align: 'center' }), { left: x, top: 928, width: 96 }));
  els.push(pos(mono(String(v), { fs: 18, color: T.ink, align: 'center' }), { left: x, top: 900 - h, width: 96 }));
});

// second row of stats
els.push(rect(X, 1000, 952, 1, T.line));
const stats = [[volHours, '志愿者小时'], [recycled, '件拆件回收'], [diverted, '避免丢弃（估算）']];
stats.forEach(([v, l], i) => {
  const x = X + i * 320;
  els.push(pos(txt(String(v), { fs: 54, style: 'BOLD', color: T.green }), { left: x, top: 1030 }));
  els.push(pos(txt(l, { fs: 20, color: T.muted }), { left: x + 2, top: 1104 }));
});
// conclusion
els.push(rect(X, 1170, 952, 110, T.paper2, `border="1 ${T.line}" borderRadius="10"`));
els.push(pos(txt('结论', { fs: 20, style: 'BOLD', color: T.orange }), { left: X + 20, top: 1186 }));
els.push(pos(txt(`本季度 ${received} 件送修中 ${repaired} 件被修复（${rateText}），志愿者投入 ${volHours} 小时。`, { fs: 22 }), { left: X + 20, top: 1218 }));
els.push(pos(txt('数字为虚构示例，内部自洽（逐月合计 = 收到数）。', { fs: 16, color: T.faint }), { left: X + 20, top: 1254 }));

writeFileSync(`${DIR}/impact-report-${version}.snapshot`, wrap(W, Hh, els));
console.log('wrote impact report', version, '| rate', rateText, '| monthly sum', monthly.reduce((a, m) => a + m[1], 0));
