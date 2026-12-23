// B02 case-10: donation board 800x1200
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, badge, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-10';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const W = 800, Hh = 1200, X = 56;
const els = [];
els.push(rect(0, 0, W, Hh, T.green));
els.push(...badge(H, 660, 110, 96, { fg: T.green, bg: T.cream, ring: T.orange }));
els.push(pos(serif('支持我们', { fs: 64, style: 'BOLD', color: T.cream }), { left: X, top: 76 }));
els.push(pos(txt('回春修理铺是由邻居和志愿者共同维持的社区空间。', { fs: 20, color: '#CFE3D2' }), { left: X, top: 160 }));
els.push(...stitch(X, 210, 300, T.orange, true, 12, 10, 4));

const blocks = [
  { t: '物资', d: '带到店里即可：', items: ['螺丝、插头、电线', '纽扣、拉链、布头', '木料边角、砂纸', '完好的旧工具'] },
  { t: '时间', d: '会一点就够，师傅带：', items: ['修复日帮忙 2 小时', '教一节小课', '帮忙拍照与登记'] },
  { t: '捐赠', d: '用于配件、茶水与房租：', items: ['每月 30 元 · 一杯咖啡', '每月 100 元 · 一盒零件', '一次性任意金额'] },
];
blocks.forEach((b, i) => {
  const y = 250 + i * 262;
  els.push(rect(X, y, 688, 226, '#285C40', `border="1 #3F7A57" borderRadius="12"`));
  els.push(pos(txt(b.t, { fs: 32, style: 'BOLD', color: T.cream }), { left: X + 24, top: y + 20 }));
  els.push(pos(txt(b.d, { fs: 18, color: '#CFE3D2' }), { left: X + 24, top: y + 66 }));
  b.items.forEach((it, j) => {
    els.push(circle(X + 32, y + 112 + j * 28, 6, T.orange));
    els.push(pos(txt(it, { fs: 18, color: T.cream }), { left: X + 48, top: y + 100 + j * 28 }));
  });
});
els.push(pos(txt('江岸路 18 号 · 周三至周五 14:00–20:00', { fs: 18, color: '#CFE3D2' }), { left: X, top: 1076 }));
els.push(pos(mono('secondspring.example.org', { fs: 18, color: T.cream }), { left: X, top: 1112 }));
els.push(pos(txt('虚构机构 · 示例立牌', { fs: 16, color: '#A9C6B0' }), { left: X, top: 1150 }));

writeFileSync(`${DIR}/donation-board-${version}.snapshot`, wrap(W, Hh, els, { background: T.green }));
console.log('wrote donation board', version);
