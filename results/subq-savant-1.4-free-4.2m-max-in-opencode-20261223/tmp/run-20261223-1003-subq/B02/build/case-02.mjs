// B02 case-02: repair intake ticket 900x600
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-02';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const W = 900, Hh = 600;
const ticket = 'SS-261115-018';
if (!/^SS-\d{6}-\d{3}$/.test(ticket)) throw new Error('ticket format');
const els = [];
els.push(rect(0, 0, W, Hh, T.cream));
els.push(rect(0, 0, W, 6, T.green));
els.push(pos(serif('修理受理单', { fs: 32, style: 'BOLD' }), { left: 32, top: 26 }));
els.push(pos(txt('回春修理铺 · SECOND SPRING', { fs: 14, color: T.muted, spacing: 2 }), { left: 34, top: 72 }));
els.push(pos(mono(ticket, { fs: 20, style: 'BOLD', color: T.green }), { left: 500, top: 34 }));
els.push(pos(txt('编号', { fs: 14, color: T.muted }), { left: 452, top: 40 }));
// fields
const field = (label, x, y, w, dashed = true) => {
  els.push(pos(txt(label, { fs: 14, color: T.muted }), { left: x, top: y }));
  const lineY = y + 30;
  for (let d = 0; d < w; d += 10) els.push(rect(x + d, lineY, Math.min(6, w - d), 1, dashed ? T.line : T.ink));
};
field('物主', 32, 106, 260);
field('电话', 330, 106, 200);
field('物品', 32, 166, 300);
field('品牌 / 型号', 372, 166, 240);
field('故障描述', 32, 226, 560);
field('配件需求', 32, 300, 300);
field('预估工位', 372, 300, 160);
// safety checks
els.push(pos(txt('安全检查（接收时逐项确认）', { fs: 14, color: T.muted }), { left: 32, top: 360 }));
const checks = ['已断电', '无电池鼓包', '无液体残留', '物主在场'];
checks.forEach((c, i) => {
  const x = 32 + i * 150;
  els.push(rect(x, 388, 18, 18, 'transparent', `border="1.5 ${T.ink}" borderRadius="3"`));
  els.push(pos(txt(c, { fs: 16 }), { left: x + 26, top: 386 }));
});
// signature
els.push(pos(txt('物主签字', { fs: 14, color: T.muted }), { left: 32, top: 460 }));
els.push(rect(112, 488, 240, 1, T.ink));
els.push(pos(txt('接收志愿者', { fs: 14, color: T.muted }), { left: 400, top: 460 }));
els.push(rect(480, 488, 160, 1, T.ink));
els.push(pos(mono('2026-11-15', { fs: 16, color: T.muted }), { left: 680, top: 470 }));
// stub
els.push(rect(700, 0, 2, Hh, T.line));
for (let y = 10; y < Hh; y += 16) els.push(rect(698, y, 6, 8, T.paper2));
els.push(pos(txt('取件凭条', { fs: 16, style: 'BOLD', color: T.green }), { left: 730, top: 40 }));
els.push(pos(mono(ticket, { fs: 16, style: 'BOLD' }), { left: 722, top: 74 }));
els.push(pos(txt('取件码', { fs: 14, color: T.muted }), { left: 730, top: 118 }));
els.push(pos(mono('A-018', { fs: 34, style: 'BOLD' }), { left: 730, top: 142 }));
els.push(pos(txt('凭此条取件', { fs: 14, color: T.muted }), { left: 730, top: 200 }));
els.push(pos(txt('保留 30 天', { fs: 14, color: T.muted }), { left: 730, top: 224 }));
els.push(...stitch(730, 280, 120, T.orange, true, 8, 6, 2));
els.push(pos(txt('物品照片', { fs: 14, color: T.muted }), { left: 730, top: 310 }));
els.push(rect(730, 336, 130, 90, T.paper2, `border="1 ${T.line}"`));
els.push(pos(txt('虚构表单示例', { fs: 14, color: T.faint }), { left: 730, top: 560 }));

writeFileSync(`${DIR}/intake-ticket-${version}.snapshot`, wrap(W, Hh, els, { background: T.cream }));
console.log('wrote intake ticket', version, ticket);
