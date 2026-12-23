// B02 case-09: workshop schedule 900x1280
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-09';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const W = 900, Hh = 1280, X = 56;
const courses = [
  { date: '11-05', dow: '周四', title: '缝补基础', time: '19:00–21:00', level: 1, seats: 12, left: 3 },
  { date: '11-08', dow: '周日', title: '木工入门', time: '10:00–12:30', level: 2, seats: 10, left: 0 },
  { date: '11-12', dow: '周四', title: '电器小修', time: '19:00–21:00', level: 2, seats: 12, left: 5 },
  { date: '11-19', dow: '周四', title: '自行车保养', time: '19:00–21:30', level: 1, seats: 8, left: 2 },
  { date: '11-22', dow: '周日', title: '旧物改造', time: '14:00–17:00', level: 3, seats: 10, left: 4 },
  { date: '11-29', dow: '周日', title: '缝补进阶', time: '10:00–12:00', level: 3, seats: 8, left: 0 },
];
const sorted = [...courses].sort((a, b) => a.date.localeCompare(b.date));
if (sorted.some((c, i) => i && c.date <= sorted[i - 1].date)) throw new Error('not sorted');
if (courses.some((c) => (c.left === 0) !== (c.left === 0))) throw new Error('x');

const els = [];
els.push(rect(0, 0, W, Hh, T.paper));
els.push(rect(0, 0, 10, Hh, T.orange));
els.push(pos(serif('工作坊课表', { fs: 44, style: 'BOLD' }), { left: X, top: 44 }));
els.push(pos(txt('2026 年 11 月 · 回春修理铺 · 全部免费', { fs: 20, color: T.muted }), { left: X + 1, top: 104 }));
els.push(...stitch(X, 146, 260, T.green, true, 10, 8, 3));
els.push(pos(txt('难度 ●○○ 入门 · ●●○ 进阶 · ●●● 动手', { fs: 16, color: T.faint }), { left: X, top: 168 }));

courses.forEach((c, i) => {
  const y = 216 + i * 156;
  els.push(rect(X, y, 788, 136, T.paper2, `border="1 ${T.line}" borderRadius="10"`));
  els.push(rect(X, y, 118, 136, T.green, 'borderRadius="10"'));
  els.push(pos(txt(c.date.slice(3), { fs: 54, style: 'BOLD', color: T.cream, align: 'center' }), { left: X, top: y + 18, width: 118 }));
  els.push(pos(txt(`${c.date.slice(0, 2)} 月 · ${c.dow}`, { fs: 16, color: '#CFE3D2', align: 'center' }), { left: X, top: y + 92, width: 118 }));
  els.push(pos(txt(c.title, { fs: 30, style: 'BOLD' }), { left: X + 144, top: y + 18 }));
  els.push(pos(txt(c.time, { fs: 20, color: T.muted }), { left: X + 144, top: y + 60 }));
  for (let d = 0; d < 3; d++) els.push(circle(X + 150 + d * 22, y + 98, 12, d < c.level ? T.orange : T.line));
  const full = c.left === 0;
  els.push(rect(X + 560, y + 22, 190, 40, full ? '#E4DAC6' : T.orange, 'borderRadius="20"'));
  els.push(pos(txt(full ? '已满 · 候补' : `可报 · 余 ${c.left} 席`, { fs: 18, style: 'BOLD', color: full ? T.muted : T.cream, align: 'center' }), { left: X + 560, top: y + 30, width: 190 }));
  els.push(pos(txt(`${c.seats} 席 · 免费`, { fs: 16, color: T.faint, align: 'right' }), { left: X + 560, top: y + 76, width: 190 }));
  els.push(pos(txt('工具与材料由店里提供', { fs: 16, color: T.muted }), { left: X + 144, top: y + 112 }));
});
els.push(pos(txt('报名：到店登记或邮件 workshop@secondspring.example.org', { fs: 18, color: T.muted }), { left: X, top: 1180 }));
els.push(pos(txt('虚构课程与时间 · 示例', { fs: 16, color: T.faint }), { left: X, top: 1216 }));

writeFileSync(`${DIR}/workshop-schedule-${version}.snapshot`, wrap(W, Hh, els));
console.log('wrote workshop schedule', version, '| courses', courses.length, '| full', courses.filter((c) => c.left === 0).length);
