// B02 case-07: spare-parts inventory 1000x1300
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-07';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const W = 1000, Hh = 1300, X = 56;
const cats = [
  { name: '电源类', parts: [['USB-C 充电模块 5V2A', 12, 6], ['电源适配器 12V', 4, 6], ['保险丝套装', 40, 10], ['18650 电池座', 9, 4]] },
  { name: '线材', parts: [['两脚电源线', 18, 8], ['漆包线 0.5mm', 2, 3], ['热缩管混合', 26, 10]] },
  { name: '缝补', parts: [['牛仔线 · 深蓝', 6, 4], ['纽扣混合', 120, 40], ['补布块 10cm', 34, 20], ['拉链 20cm', 3, 8]] },
  { name: '木工', parts: [['木胶 250ml', 5, 2], ['砂纸 120/240', 22, 10], ['木销 6mm', 48, 15]] },
  { name: '工具耗材', parts: [['电烙铁头', 4, 3], ['焊锡丝', 7, 5], ['口罩', 30, 20]] },
];
const all = cats.flatMap((c) => c.parts);
const low = all.filter(([, q, r]) => q <= r);
if (cats.reduce((a, c) => a + c.parts.length, 0) !== all.length) throw new Error('category counts');

const els = [];
els.push(rect(0, 0, W, Hh, T.paper));
els.push(rect(0, 0, W, 10, T.green));
els.push(pos(serif('备件清单', { fs: 40, style: 'BOLD' }), { left: X, top: 40 }));
els.push(pos(txt('回春修理铺 · 仓库 · 盘点日 2026-11-10 · 5 个分类', { fs: 18, color: T.muted }), { left: X + 1, top: 96 }));
els.push(pos(txt(`需补货 ${low.length} 项`, { fs: 24, style: 'BOLD', color: T.red, align: 'right' }), { left: 700, top: 52, width: 244 }));
els.push(...stitch(X, 136, 260, T.orange, true, 10, 8, 3));
// column header
els.push(rect(X, 176, 888, 1, T.line));
[['备件', 56, 420], ['库存', 500, 100], ['补货线', 620, 100], ['状态', 740, 200]].forEach(([l, x, w]) => els.push(pos(txt(l, { fs: 16, style: 'BOLD', color: T.muted }), { left: x, top: 186, width: w })));
els.push(rect(X, 216, 888, 1, T.line));
let y = 232;
for (const c of cats) {
  els.push(pos(txt(c.name, { fs: 22, style: 'BOLD', color: T.green }), { left: X, top: y }));
  els.push(pos(txt(`${c.parts.length} 项`, { fs: 16, color: T.muted }), { left: X + 120, top: y + 4 }));
  y += 34;
  c.parts.forEach(([name, qty, reorder]) => {
    const lowFlag = qty <= reorder;
    if (lowFlag) els.push(rect(X, y - 4, 888, 40, '#F6E3D8'));
    els.push(pos(txt(name, { fs: 18 }), { left: 56, top: y, width: 420 }));
    els.push(pos(mono(String(qty), { fs: 18, color: lowFlag ? T.red : T.ink }), { left: 500, top: y }));
    els.push(pos(mono(String(reorder), { fs: 18, color: T.muted }), { left: 620, top: y }));
    els.push(pos(txt(lowFlag ? '需补货' : '充足', { fs: 18, style: lowFlag ? 'BOLD' : null, color: lowFlag ? T.red : T.green }), { left: 740, top: y }));
    els.push(rect(X, y + 32, 888, 1, '#E4DAC6'));
    y += 40;
  });
  y += 12;
}
els.push(pos(txt('规则：库存 ≤ 补货线即需补货；盘点时逐项勾对并更新日期。', { fs: 16, color: T.muted }), { left: X, top: y + 8 }));
els.push(pos(txt('虚构库存数据 · 示例', { fs: 14, color: T.faint }), { left: X, top: y + 40 }));

writeFileSync(`${DIR}/parts-inventory-${version}.snapshot`, wrap(W, Hh, els));
console.log('wrote parts inventory', version, '| rows', all.length, '| low', low.length);
