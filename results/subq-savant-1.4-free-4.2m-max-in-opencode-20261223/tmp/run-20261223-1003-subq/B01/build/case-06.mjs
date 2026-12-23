// B01 case-06: last trains board 900x1280 (fictional lines/timetable)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-06';
mkdirSync(DIR, { recursive: true });

const C = { bg: '#0A1020', panel: '#101A2E', border: '#1E2C48', ink: '#E8EEF9', muted: '#8FA0BC', faint: '#5D6E8C', now: '#F87171', ok: '#34D399' };
const H = makeHelpers(C);
const { pos, txt, rect, circle } = H;
const W = 900, Hh = 1280;

const NOW = 22 * 60 + 15; // 22:15
const lines = [
  { no: '1', name: '1 号线', dest: '西郊', dep: '22:22', platform: 'A1', color: '#E4572E' },
  { no: '2', name: '2 号线', dest: '南渡', dep: '22:11', platform: 'B2', color: '#F2C14E' },
  { no: '3', name: '3 号线', dest: '北港', dep: '22:35', platform: 'A3', color: '#4ECDC4' },
  { no: '4', name: '4 号线', dest: '东湾', dep: '22:41', platform: 'C1', color: '#5B8DEF' },
  { no: '5', name: '5 号线', dest: '新城', dep: '22:52', platform: 'B1', color: '#A78BFA' },
  { no: '6', name: '6 号线', dest: '机场', dep: '23:05', platform: 'C3', color: '#34D399' },
];
const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const sorted = [...lines].sort((a, b) => toMin(a.dep) - toMin(b.dep));
const firstFuture = sorted.findIndex((l) => toMin(l.dep) > NOW);
if (sorted.length !== 6) throw new Error('expected 6 lines');
if (!sorted.every((l, i) => i === 0 || toMin(l.dep) >= toMin(sorted[i - 1].dep))) throw new Error('not sorted');

const els = [];
els.push(rect(0, 0, W, Hh, C.bg));
// header
els.push(pos(txt('末班车一览', { fs: 44, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: 50, top: 44 }));
els.push(pos(txt('中央广场站 · 工作日 · 2026-11-07', { fs: 22, color: C.muted }), { left: 52, top: 104 }));
els.push(rect(50, 150, 800, 1, C.border));
// current time
els.push(pos(txt('现在', { fs: 22, color: C.muted }), { left: 50, top: 176 }));
els.push(pos(txt('22:15', { fs: 64, style: 'BOLD', family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC', color: C.now }), { left: 120, top: 160 }));
els.push(pos(txt('距最近一班 7 分钟', { fs: 22, color: C.muted }), { left: 380, top: 186 }));

// rows
const ROW = 120, TOP = 280, RH = 104;
sorted.forEach((l, i) => {
  const y = TOP + i * ROW;
  const depMin = toMin(l.dep);
  const remain = depMin - NOW;
  const gone = remain <= 0;
  els.push(rect(50, y, 800, RH, C.panel, `border="1 ${C.border}" borderRadius="12"`));
  els.push(rect(50, y, 8, RH, l.color, 'borderRadius="4"'));
  els.push(circle(102, y + RH / 2, 44, l.color));
  els.push(pos(txt(l.no, { fs: 26, style: 'BOLD', color: '#0A1020', align: 'center' }), { left: 80, top: y + RH / 2 - 16, width: 44 }));
  els.push(pos(txt(`${l.name} · 往 ${l.dest}`, { fs: 26, style: 'BOLD' }), { left: 140, top: y + 18 }));
  els.push(pos(txt(`站台 ${l.platform} · 末班`, { fs: 20, color: C.muted }), { left: 140, top: y + 56 }));
  els.push(pos(txt(l.dep, { fs: 46, style: 'BOLD', family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 500, top: y + 26 }));
  els.push(pos(txt(gone ? '已发出' : remain === 0 ? '正在发车' : `可赶上 · 剩 ${remain} 分`, { fs: 20, style: 'BOLD', color: gone ? C.now : C.ok, align: 'right' }), { left: 660, top: y + 70, width: 170 }));
  // cursor between last gone row and first future row
  if (i === firstFuture - 1) {
    const cy = y + RH + ROW / 2 - RH / 2 + 4;
    els.push(rect(50, cy, 800, 2, C.now));
    els.push(pos(txt('现在 22:15', { fs: 20, color: C.now, align: 'center' }), { left: 360, top: cy - 30, width: 180 }));
  }
});

// footer
els.push(rect(50, 1100, 800, 1, C.border));
els.push(pos(txt('时刻为虚构示例，非实际运营数据 · 请以站内公告为准', { fs: 18, color: C.faint }), { left: 50, top: 1120 }));
els.push(pos(txt('■ 线路色 · 当前时间线 · 绿色 = 仍可赶上', { fs: 18, color: C.faint }), { left: 50, top: 1152 }));

const dsl = wrap(W, Hh, els, { background: C.bg });
writeFileSync(`${DIR}/last-trains-${version}.snapshot`, dsl);
console.log('wrote last trains', version, '| sorted', sorted.map((l) => l.dep).join(','), '| first future row', firstFuture + 1);
