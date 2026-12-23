// B02 case-05: sticker-sheet labels 800x480
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-05';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const W = 800, Hh = 480;
const labels = [
  ['待修', T.yellow, '#3A2E10'],
  ['维修中', '#5AA9E6', '#0B2233'],
  ['已完成', '#57B87A', '#0D2416'],
  ['待配件', T.orange, '#331A08'],
  ['请勿动', T.red, '#FBF6EA'],
  ['已取件', '#9AA79C', '#1A241C'],
];
const cols = 3, rows = 2, m = 16, gap = 12;
const lw = (W - 2 * m - (cols - 1) * gap) / cols;
const lh = (Hh - 2 * m - (rows - 1) * gap) / rows;
const els = [];
els.push(rect(0, 0, W, Hh, T.paper2));
labels.forEach(([name, bg, fg], i) => {
  const x = m + (i % cols) * (lw + gap), y = m + Math.floor(i / cols) * (lh + gap);
  els.push(rect(x, y, lw, lh, bg, `border="1 ${T.ink}" borderRadius="6"`));
  els.push(pos(txt(name, { fs: 30, style: 'BOLD', color: fg }), { left: x + 14, top: y + 12 }));
  els.push(rect(x + 14, y + 56, 16, 16, 'transparent', `border="1.5 ${fg}" borderRadius="2"`));
  els.push(pos(txt('编号', { fs: 12, color: fg }), { left: x + 36, top: y + 54 }));
  els.push(rect(x + 14, y + 82, 42, 1, fg));
  els.push(pos(mono('SS-______', { fs: 12, color: fg }), { left: x + 62, top: y + 72 }));
  els.push(pos(txt('回春修理铺 · SECOND SPRING', { fs: 12, color: fg }), { left: x + 14, top: y + lh - 24 }));
  els.push(...stitch(x + 14, y + lh - 34, lw - 28, fg, true, 5, 5, 1));
});

writeFileSync(`${DIR}/repair-labels-${version}.snapshot`, wrap(W, Hh, els, { background: T.paper2 }));
console.log('wrote repair labels', version, labels.length);
