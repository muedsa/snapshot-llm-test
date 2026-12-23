// B02 case-03: repair-day station board 1920x1080
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-03';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const C = { bg: '#12201A', panel: '#1A2C22', border: '#2C4436', ink: '#EDF3EA', muted: '#9DB3A3', faint: '#6E8577',
  waiting: '#E8B84B', fixing: '#5AA9E6', parts: '#D9772F', done: '#57B87A', red: '#CF5B4E' };
const W = 1920, Hh = 1080, X = 64;

const items = [
  { id: 'T-01', item: '电饭煲', owner: '陈阿婆', station: 'A1', status: '维修中', since: '10:12', eta: '10:50' },
  { id: 'T-02', item: '台灯', owner: '周先生', station: 'A2', status: '待修', since: '10:20', eta: '—' },
  { id: 'T-03', item: '牛仔裤', owner: '林女士', station: 'B1', status: '维修中', since: '10:25', eta: '10:45' },
  { id: 'T-04', item: '木椅', owner: '吴老师', station: 'A3', status: '待配件', since: '10:30', eta: '待定' },
  { id: 'T-05', item: '电风扇', owner: '黄同学', station: 'A1', status: '已完成', since: '09:50', eta: '10:15' },
  { id: 'T-06', item: '毛绒熊', owner: '小方', station: 'B2', status: '维修中', since: '10:34', eta: '11:00' },
  { id: 'T-07', item: '自行车', owner: '罗先生', station: 'A4', status: '待修', since: '10:40', eta: '—' },
  { id: 'T-08', item: '收音机', owner: '许爷爷', station: 'B1', status: '已完成', since: '09:40', eta: '10:05' },
];
const statusColor = { 待修: C.waiting, 维修中: C.fixing, 待配件: C.parts, 已完成: C.done };
const counts = Object.fromEntries(['待修', '维修中', '待配件', '已完成'].map((s) => [s, items.filter((q) => q.status === s).length]));
if (Object.values(counts).reduce((a, b) => a + b, 0) !== items.length) throw new Error('status counts');
if (items.some((q) => !q.station)) throw new Error('station missing');

const els = [];
els.push(rect(0, 0, W, Hh, C.bg));
els.push(pos(serif('当日工位看板', { fs: 40, style: 'BOLD', color: C.ink }), { left: X, top: 40 }));
els.push(pos(txt('回春修理铺 · 2026-11-15 · 10:48 更新', { fs: 22, color: C.muted }), { left: X + 2, top: 96 }));
els.push(pos(txt('虚构工单数据', { fs: 20, color: C.faint, align: 'right' }), { left: 1500, top: 50, width: 356 }));
// KPI row
const kpis = [['待修', counts['待修'], C.waiting], ['维修中', counts['维修中'], C.fixing], ['待配件', counts['待配件'], C.parts], ['已完成', counts['已完成'], C.done]];
kpis.forEach(([label, n, color], i) => {
  const x = X + i * 460;
  els.push(rect(x, 150, 420, 96, C.panel, `border="1 ${C.border}" borderRadius="10"`));
  els.push(rect(x, 150, 5, 96, color, 'borderRadius="2"'));
  els.push(pos(txt(label, { fs: 22, color: C.muted }), { left: x + 24, top: 168 }));
  els.push(pos(txt(String(n), { fs: 40, style: 'BOLD', color: C.ink }), { left: x + 24, top: 202 }));
});
// table
const cols = [['编号', 64, 100], ['物品', 180, 200], ['物主', 400, 180], ['工位', 600, 100], ['状态', 720, 140], ['受理时间', 890, 140], ['预计完成', 1050, 140], ['进度', 1240, 560]];
els.push(rect(X, 290, 1792, 1, C.border));
cols.forEach(([l, x, w]) => els.push(pos(txt(l, { fs: 20, style: 'BOLD', color: C.muted }), { left: x, top: 300, width: w })));
els.push(rect(X, 336, 1792, 1, C.border));
items.forEach((q, i) => {
  const y = 350 + i * 78;
  if (i % 2) els.push(rect(X, y - 6, 1792, 78, '#16261D'));
  els.push(pos(mono(q.id, { fs: 22, color: C.ink }), { left: 64, top: y + 6 }));
  els.push(pos(txt(q.item, { fs: 24, style: 'BOLD', color: C.ink }), { left: 180, top: y + 4 }));
  els.push(pos(txt(q.owner, { fs: 22, color: C.muted }), { left: 400, top: y + 6 }));
  els.push(rect(600, y, 56, 30, '#22362A', `border="1 ${C.border}" borderRadius="6"`));
  els.push(pos(mono(q.station, { fs: 20, color: C.ink, align: 'center' }), { left: 600, top: y + 4, width: 56 }));
  els.push(rect(720, y + 2, 112, 28, statusColor[q.status], 'borderRadius="6"'));
  els.push(pos(txt(q.status, { fs: 18, style: 'BOLD', color: '#12201A', align: 'center' }), { left: 720, top: y + 6, width: 112 }));
  els.push(pos(mono(q.since, { fs: 22, color: C.muted }), { left: 890, top: y + 6 }));
  els.push(pos(mono(q.eta, { fs: 22, color: C.muted }), { left: 1050, top: y + 6 }));
  const frac = q.status === '已完成' ? 1 : q.status === '维修中' ? 0.6 : q.status === '待配件' ? 0.3 : 0.1;
  els.push(rect(1240, y + 8, 400, 14, '#22362A', 'borderRadius="7"'));
  els.push(rect(1240, y + 8, Math.round(400 * frac), 14, statusColor[q.status], 'borderRadius="7"'));
  els.push(pos(txt(`${Math.round(frac * 100)}%`, { fs: 20, color: C.muted }), { left: 1652, top: y + 2 }));
});
els.push(...stitch(X, 1044, 260, C.parts, true, 10, 8, 3));
els.push(pos(txt('颜色 = 状态 · 工位 A = 电器/木工，B = 缝补/玩具', { fs: 20, color: C.faint }), { left: 340, top: 1032 }));

writeFileSync(`${DIR}/wall-board-${version}.snapshot`, wrap(W, Hh, els, { background: C.bg }));
console.log('wrote wall board', version, '| counts', JSON.stringify(counts));
