// B01 case-07: museum object label 800x1100 (fictional object and museum)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-07';
mkdirSync(DIR, { recursive: true });

const C = { paper: '#F6F1E7', ink: '#241E18', muted: '#6F6455', faint: '#8E8272', accent: '#8C6A43', line: '#D9CEBD' };
const H = makeHelpers(C);
const { pos, txt, rect } = H;
const W = 800, Hh = 1100, X = 80, CW = 640;

const els = [];
els.push(rect(0, 0, W, Hh, C.paper));
els.push(pos(txt('临川市博物馆', { fs: 18, color: C.muted, spacing: 4 }), { left: X, top: 76 }));
els.push(pos(txt('陶瓷厅 · 3 号展柜', { fs: 18, color: C.faint }), { left: X, top: 110 }));
els.push(pos(txt('青釉莲纹碗', { fs: 56, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: X, top: 176 }));
els.push(pos(txt('南宋 · 12–13 世纪', { fs: 24, color: C.muted }), { left: X, top: 256 }));
els.push(rect(X, 310, CW, 1, C.line));
els.push(pos(txt('此碗敞口、深腹、圈足，通体施青釉，釉色温润。外壁刻划莲瓣纹，线条流畅；内底模印一朵盛开的莲花，瓣尖微起。', { fs: 21, color: C.ink }), { left: X, top: 344, width: CW }));
els.push(pos(txt('莲纹在宋代瓷器上常见，既是对自然的描摹，也寄托清净之意。此器胎体轻薄，是临川窑区这一时期的代表作品之一。', { fs: 21, color: C.ink }), { left: X, top: 486, width: CW }));
els.push(rect(X, 640, CW, 1, C.line));
const facts = [
  ['材质', '青釉瓷'],
  ['尺寸', '口径 18.2 cm · 高 7.4 cm · 足径 6.1 cm'],
  ['重量', '486 g'],
  ['展品编号', 'LC-2026-0341'],
  ['来源', '1998 年入藏（征集）'],
];
facts.forEach(([k, v], i) => {
  const y = 668 + i * 44;
  els.push(pos(txt(k, { fs: 18, color: C.faint }), { left: X, top: y }));
  els.push(pos(txt(v, { fs: 20, color: C.ink }), { left: X + 130, top: y }));
});
els.push(rect(X, 930, CW, 1, C.line));
els.push(pos(txt('请勿触摸 · 拍照请关闭闪光灯', { fs: 18, color: C.faint }), { left: X, top: 952 }));
els.push(pos(txt('展品与馆名均为虚构示例 · 非真实馆藏', { fs: 18, color: C.faint }), { left: X, top: 982 }));

const dsl = wrap(W, Hh, els, { background: C.paper });
writeFileSync(`${DIR}/museum-label-${version}.snapshot`, dsl);
console.log('wrote museum label', version);
