// B03 case-10: type specimen 1200x1600 - Text size/weight/spacing/maxLines matrix
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-10';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle } = H;

const W = 1200, Hh = 1600, X = 64, CW = 1072;
const els = [];
els.push(rect(0, 0, W, Hh, '#F7F3EA'));
els.push(pos(serif('字体标本', { fs: 44, style: 'BOLD' }), { left: X, top: 44 }));
els.push(pos(txt('Snapshot DSL · Text 能力对照', { fs: 20, color: T.muted }), { left: X + 1, top: 104 }));
els.push(pos(txt('2026 · 单页', { fs: 18, color: T.faint, align: 'right' }), { left: 900, top: 60, width: 236 }));
els.push(rect(X, 150, CW, 1, T.line));

// family row
els.push(pos(serif('Noto Serif CJK SC', { fs: 64 }), { left: X, top: 176 }));
els.push(pos(txt('Inter', { fs: 64, family: 'Inter' }), { left: X, top: 258 }));
els.push(pos(mono('DejaVu Sans Mono', { fs: 28 }), { left: X, top: 342 }));
els.push(pos(txt('三种字体族：衬线 / 无衬线 / 等宽', { fs: 18, color: T.muted }), { left: X, top: 386 }));

// size ladder
els.push(rect(X, 430, CW, 1, T.line));
const ladder = [[96, '永'], [64, '永和九年'], [40, '永和九年，岁在癸丑'], [28, '永和九年，岁在癸丑，暮春之初。'], [20, '永和九年，岁在癸丑，暮春之初，会于会稽山阴之兰亭。']];
let y = 454;
for (const [fs, s] of ladder) {
  els.push(rect(X, y + fs * 0.86, CW, 1, '#E7DFCE'));
  els.push(pos(serif(s, { fs }), { left: X, top: y }));
  els.push(pos(mono(`字号 ${fs}`, { fs: 16, color: T.faint, align: 'right' }), { left: 1020, top: y + 4, width: 116 }));
  y += fs * 1.3 + 10;
}

// weight row
els.push(pos(txt('字重', { fs: 18, color: T.muted }), { left: X, top: y + 6 }));
els.push(pos(serif('结构 Structure', { fs: 40, style: 'BOLD' }), { left: X + 80, top: y }));
els.push(pos(serif('结构 Structure', { fs: 40 }), { left: X + 440, top: y }));
els.push(pos(txt('BOLD', { fs: 16, color: T.faint }), { left: X + 80, top: y + 52 }));
els.push(pos(txt('NORMAL', { fs: 16, color: T.faint }), { left: X + 440, top: y + 52 }));
y += 96;

// spacing row
els.push(rect(X, y, CW, 1, T.line));
els.push(pos(txt('字距', { fs: 18, color: T.muted }), { left: X, top: y + 18 }));
[0, 2, 6, 12].forEach((sp, i) => {
  els.push(pos(txt('清晰 CLARITY', { fs: 24, spacing: sp }), { left: X + 80 + i * 240, top: y + 14 }));
  els.push(pos(mono(`letterSpacing ${sp}`, { fs: 16, color: T.faint }), { left: X + 80 + i * 240, top: y + 50 }));
});
y += 96;

// maxLines / ellipsis
els.push(rect(X, y, CW, 1, T.line));
els.push(pos(txt('截断', { fs: 18, color: T.muted }), { left: X, top: y + 18 }));
els.push(pos(`<Text fontSize="20" color="#2B2118" fontFamily="Inter, Noto Sans CJK SC" maxLines="2" overflow="ELLIPSIS">叠光修理铺的志愿者在周末把损坏的小家电拆开、检查、记录，再决定是换件、回收，还是交还给物主并说明原因。这段文字故意很长，用来展示两行之后的省略号。</Text>`, { left: X + 80, top: y + 14, width: 560 }));
els.push(pos(txt('maxLines=2 · overflow=ELLIPSIS', { fs: 16, color: T.faint }), { left: X + 80, top: y + 84 }));
els.push(pos(mono('ABCDEFGHIJKLM\n0123456789', { fs: 20, color: T.muted }), { left: 780, top: y + 10 }));
y += 130;

// character set
els.push(rect(X, y, CW, 1, T.line));
els.push(pos(txt('字符集', { fs: 18, color: T.muted }), { left: X, top: y + 18 }));
els.push(pos(mono('永和九年岁在癸丑暮春之初会于稽山阴兰亭修禊事也群贤毕至少长咸集', { fs: 20 }), { left: X + 80, top: y + 12, width: 980 }));
y += 90;
// line height
els.push(rect(X, y, CW, 1, T.line));
els.push(pos(txt('行高', { fs: 18, color: T.muted }), { left: X, top: y + 18 }));
[1.0, 1.4, 1.8].forEach((lh, i) => {
  const bx = X + 80 + i * 340;
  els.push(pos(mono(`height ${lh.toFixed(1)}`, { fs: 16, color: T.faint }), { left: bx, top: y + 14 }));
  els.push(pos(`<Text fontSize="20" color="${T.ink}" fontFamily="Inter, Noto Sans CJK SC" height="${lh}">永和九年，岁在癸丑，暮春之初，会于会稽山阴之兰亭。群贤毕至，少长咸集。</Text>`, { left: bx, top: y + 40, width: 300 }));
});
y += 200;
els.push(pos(txt('字形：中文使用 Noto CJK，拉丁使用 Inter / DejaVu Sans Mono；全部由 Text 节点绘制。', { fs: 16, color: T.faint }), { left: X, top: y }));
els.push(pos(txt('虚构字样示例 · 非字库文件', { fs: 16, color: T.faint }), { left: X, top: 1560 }));

writeFileSync(`${DIR}/type-specimen-${version}.snapshot`, wrap(W, Hh, els, { background: '#F7F3EA' }));
console.log('wrote type specimen', version);
