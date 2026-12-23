// B01 case-03: boarding pass + baggage tag 1200x640 (fictional airline/flight/passenger)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-03';
mkdirSync(DIR, { recursive: true });

const C = { paper: '#F4EFE6', ink: '#1B1720', muted: '#6B6472', faint: '#8D8694', accent: '#0F766E', stub: '#EDE6D9', white: '#FFFFFF', line: '#D8D0C0' };
const H = makeHelpers(C);
const { pos, txt, rect, circle } = H;
const W = 1200, Hh = 640;

const els = [];
els.push(rect(0, 0, W, Hh, C.paper));
// main pass panel
els.push(rect(40, 40, 820, 560, C.white, `border="1 ${C.line}" borderRadius="14"`));
// stub
els.push(rect(880, 40, 280, 560, C.stub, `border="1 ${C.line}" borderRadius="14"`));

// airline + mark
els.push(circle(76, 78, 26, C.accent));
els.push(circle(84, 70, 12, C.paper));
els.push(pos(txt('叠光航空 LIGHTLINE', { fs: 22, style: 'BOLD' }), { left: 100, top: 62 }));
els.push(pos(txt('BOARDING PASS · 登机牌', { fs: 16, color: C.muted, spacing: 1 }), { left: 100, top: 92 }));

// route
els.push(pos(txt('PVG', { fs: 76, style: 'BOLD' }), { left: 64, top: 150 }));
els.push(pos(txt('上海浦东', { fs: 20, color: C.muted }), { left: 66, top: 252 }));
els.push(rect(250, 196, 210, 2, C.ink));
els.push(circle(355, 190, 10, C.accent));
els.push(pos(txt('SFO', { fs: 76, style: 'BOLD' }), { left: 490, top: 150 }));
els.push(pos(txt('旧金山', { fs: 20, color: C.muted }), { left: 492, top: 252 }));
els.push(pos(txt('LL218', { fs: 28, style: 'BOLD', color: C.accent, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 664, top: 162 }));
els.push(pos(txt('2026-11-07', { fs: 20, color: C.muted }), { left: 664, top: 200 }));
els.push(pos(txt('经济舱', { fs: 20, color: C.muted }), { left: 664, top: 230 }));

// fields grid
els.push(rect(64, 300, 772, 1, C.line));
const fields = [
  ['乘客 PASSENGER', 'LIN/CHUAN', 64, 320, 30],
  ['座位 SEAT', '32A', 400, 320, 38],
  ['登机口 GATE', 'D52', 664, 320, 38],
  ['日期 DATE', '2026-11-07', 64, 420, 26],
  ['登机 BOARDING', '14:10', 400, 420, 32],
  ['起飞 DEPARTURE', '15:05', 664, 420, 32],
];
for (const [label, value, x, y, fs] of fields) {
  els.push(pos(txt(label, { fs: 14, color: C.faint, spacing: 1 }), { left: x, top: y }));
  els.push(pos(txt(value, { fs, style: 'BOLD', family: /LIN|2026/.test(value) ? 'DejaVu Sans Mono, Noto Sans Mono CJK SC' : 'Inter, Noto Sans CJK SC' }), { left: x, top: y + 22 }));
}
els.push(rect(64, 512, 772, 1, C.line));
els.push(pos(txt('登机时间 14:10 · 起飞 15:05 · 登机口 D52 · 请提前 30 分钟到达', { fs: 16, color: C.muted }), { left: 64, top: 528 }));
els.push(pos(txt('示例登机牌，非真实航班 · 条码为示意图形，不可扫描', { fs: 14, color: C.faint }), { left: 64, top: 560 }));

// tear line (dashed)
for (let y = 56; y < 590; y += 18) els.push(rect(868, y, 2, 10, C.faint));

// stub
els.push(pos(txt('行李牌', { fs: 20, style: 'BOLD', color: C.accent }), { left: 904, top: 60 }));
els.push(pos(txt('BAGGAGE TAG', { fs: 14, color: C.faint, spacing: 1 }), { left: 904, top: 88 }));
els.push(pos(txt('LL 0218', { fs: 34, style: 'BOLD', family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 904, top: 130 }));
els.push(pos(txt('PVG → SFO', { fs: 22, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 904, top: 176 }));
els.push(pos(txt('座位 32A', { fs: 22, color: C.muted }), { left: 904, top: 208 }));
// illustrative barcode
let bx = 904;
const widths = [2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 1, 3, 2, 1, 2];
widths.forEach((w, i) => {
  els.push(rect(bx, 260, w * 2, 80, C.ink));
  bx += w * 2 + (i % 3 === 0 ? 6 : 4);
});
els.push(pos(txt('0218 32A 0091', { fs: 14, color: C.muted, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 904, top: 348 }));
els.push(rect(904, 386, 232, 1, C.line));
els.push(pos(txt('重量', { fs: 14, color: C.faint }), { left: 904, top: 402 }));
els.push(pos(txt('23 kg', { fs: 26, style: 'BOLD' }), { left: 904, top: 422 }));
els.push(pos(txt('件数', { fs: 14, color: C.faint }), { left: 1010, top: 402 }));
els.push(pos(txt('1 / 1', { fs: 26, style: 'BOLD' }), { left: 1010, top: 422 }));
els.push(pos(txt('目的地 SFO', { fs: 16, color: C.muted }), { left: 904, top: 470 }));
els.push(pos(txt('请将此牌系于行李', { fs: 14, color: C.faint }), { left: 904, top: 500 }));

const dsl = wrap(W, Hh, els, { background: C.paper });
writeFileSync(`${DIR}/boarding-pass-${version}.snapshot`, dsl);
console.log('wrote boarding pass', version);
