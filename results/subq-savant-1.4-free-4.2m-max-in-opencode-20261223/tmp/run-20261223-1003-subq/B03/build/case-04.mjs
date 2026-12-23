// B03 case-04: cafe menu 900x1200 - Row + Expanded flex layout
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-04';
mkdirSync(DIR, { recursive: true });
const C = { ...T, ink: '#2B2118' };
const H = makeHelpers(C);
const { pos, txt, serif, mono, rect, circle } = H;

const W = 900, Hh = 1200, X = 64, CW = 772;
const els = [];
els.push(rect(0, 0, W, Hh, '#F6F0E2'));
els.push(rect(0, 0, W, 12, '#2F6B4A'));
els.push(pos(serif('磨豆社', { fs: 48, style: 'BOLD' }), { left: X, top: 56 }));
els.push(pos(txt('MOODOU COFFEE · 江岸路店', { fs: 18, color: C.muted, spacing: 2 }), { left: X + 1, top: 122 }));
els.push(pos(txt('08:00–19:00 · 周三休', { fs: 18, color: C.faint, align: 'right' }), { left: X + 500, top: 118, width: 272 }));

const row = (name, note, price, y) => {
  els.push(pos(`<Row><Expanded><Text fontSize="26" color="${C.ink}" fontFamily="Inter, Noto Sans CJK SC">${name}</Text></Expanded><Text fontSize="26" color="${C.muted}" fontFamily="DejaVu Sans Mono, Noto Sans Mono CJK SC">${price}</Text></Row>`, { left: X, top: y, width: CW }));
  if (note) els.push(pos(txt(note, { fs: 17, color: C.faint }), { left: X, top: y + 34 }));
};
let y = 200;
const section = (title, en) => {
  els.push(pos(serif(title, { fs: 26, style: 'BOLD', color: '#2F6B4A' }), { left: X, top: y }));
  els.push(pos(txt(en, { fs: 16, color: C.faint, spacing: 3 }), { left: X + 110, top: y + 8 }));
  els.push(rect(X, y + 38, CW, 1, '#D9CDB6'));
  y += 58;
};
section('手冲', 'POUR OVER');
row('耶加雪菲 · 浅烘', '花香、柑橘，250 ml', '30', y); y += 74;
row('哥伦比亚 · 蜜处理', '红糖、坚果，250 ml', '32', y); y += 74;
row('每月单品', '向店员询问，250 ml', '28', y); y += 74;
section('奶咖', 'MILK');
row('拿铁', '双份浓缩 + 蒸奶', '26', y); y += 74;
row('卡布奇诺', '厚奶泡，小杯', '26', y); y += 74;
row('摩卡', '黑巧克力 + 奶油', '30', y); y += 74;
section('甜点', 'SWEETS');
row('巴斯克芝士', '当日现烤', '28', y); y += 74;
row('黄油可颂', '每日 9 点出炉', '18', y); y += 74;
els.push(rect(X, 1064, CW, 1, '#D9CDB6'));
els.push(pos(txt('价格（元）· 手冲均含 250 ml · 自带杯减 3 元', { fs: 18, color: C.muted }), { left: X, top: 1084 }));
els.push(pos(txt('咖啡豆可购：单品 100 g / 68 元起', { fs: 18, color: C.muted }), { left: X, top: 1116 }));
els.push(pos(txt('虚构咖啡店与菜单 · 示例', { fs: 16, color: C.faint }), { left: X, top: 1152 }));

writeFileSync(`${DIR}/cafe-menu-${version}.snapshot`, wrap(W, Hh, els, { background: '#F6F0E2' }));
console.log('wrote cafe menu', version);
