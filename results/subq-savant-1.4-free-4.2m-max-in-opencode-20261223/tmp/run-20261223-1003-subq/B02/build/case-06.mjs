// B02 case-06: thank-you card 1200x600
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, badge, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-06';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const W = 1200, Hh = 600;
const els = [];
els.push(rect(0, 0, W, Hh, T.paper));
els.push(rect(0, 0, 12, Hh, T.green));
// stitched heart: two circles + rotated square, then cream stitch dashes across
const hx = 240, hy = 260;
els.push(circle(hx - 34, hy - 14, 96, T.orange));
els.push(circle(hx + 34, hy - 14, 96, T.orange));
els.push(pos(`<Transform matrix="rotate(45deg)" alignment="CENTER"><Container width="96" height="96" color="${T.orange}" borderRadius="8"/></Transform>`, { left: hx - 48, top: hy - 28 }));
for (let i = 0; i < 6; i++) els.push(rect(hx - 1, hy - 18 + i * 14, 3, 7, T.paper, 'borderRadius="1.5"'));
els.push(...stitch(180, 400, 180, T.green, true, 10, 8, 3));
// text
els.push(pos(serif('谢谢你', { fs: 72, style: 'BOLD' }), { left: 420, top: 96 }));
els.push(pos(txt('你的每一次修理，都让一件东西多活几年。', { fs: 26, color: T.ink }), { left: 424, top: 208 }));
els.push(pos(txt('也谢谢你把工具借给邻居、把故事留在店里。', { fs: 20, color: T.muted }), { left: 424, top: 252 }));
els.push(pos(txt('回春修理铺 · 2026 秋季修复日', { fs: 20, color: T.green, style: 'BOLD' }), { left: 424, top: 316 }));
els.push(pos(mono('secondspring.example.org', { fs: 16, color: T.muted }), { left: 424, top: 352 }));
// stamp
els.push(circle(1060, 440, 120, 'transparent', `border="2 ${T.red}"`));
els.push(pos(txt('已收讫', { fs: 28, style: 'BOLD', color: T.red, align: 'center' }), { left: 1000, top: 404, width: 120 }));
els.push(pos(txt('2026.11.15', { fs: 16, color: T.red, align: 'center' }), { left: 1000, top: 444, width: 120 }));
els.push(pos(txt('印章（示意）', { fs: 16, color: T.faint }), { left: 1024, top: 500 }));
// badge
els.push(...badge(H, 1080, 120, 84));

writeFileSync(`${DIR}/thank-you-card-${version}.snapshot`, wrap(W, Hh, els));
console.log('wrote thank-you card', version);
