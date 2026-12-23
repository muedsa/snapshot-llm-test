// B03 case-02: moving-space estimate card 1200x900 - draw flat, project isometrically with a 16-value matrix
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-02';
mkdirSync(DIR, { recursive: true });
const C = { ...T, ink: '#243026', panel: '#EAE3D4' };
const H = makeHelpers(C);
const { pos, txt, serif, mono, rect, circle } = H;

const W = 1200, Hh = 900;
// box volume: 80 x 50 x 67 cm = 0.268 m3 each, 12 boxes = 3.216 m3 -> displayed 3.2
const boxVol = 0.8 * 0.5 * 0.67;
const boxes = 12;
const totalVol = boxVol * boxes;
if (Math.abs(totalVol - 3.216) > 1e-9) throw new Error('volume mismatch');

// isometric = rotate(-45deg) then scaleY(0.5); column-major 4x4
const c45 = Math.SQRT1_2;
const iso = [c45, c45 * 0.5, 0, 0, -c45, c45 * 0.5, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1].map((v) => +v.toFixed(6)).join(',');

const plan = [];
plan.push(rect(60, 60, 440, 440, '#E1D8C4', `border="2 #C9BFA8"`));
// grid lines every 110
for (let k = 1; k < 4; k++) {
  plan.push(rect(60 + k * 110, 60, 1, 440, '#D4CAB4'));
  plan.push(rect(60, 60 + k * 110, 440, 1, '#D4CAB4'));
}
const palette = ['#D9772F', '#2F6B4A', '#5B8DEF', '#A78BFA'];
const names = ['厨房', '衣物', '书籍', '杂项'];
for (let i = 0; i < boxes; i++) {
  const col = i % 4, row = Math.floor(i / 4);
  const x = 78 + col * 110, y = 78 + row * 110;
  plan.push(rect(x, y, 74, 74, palette[i % 4], 'borderRadius="8"'));
  plan.push(circle(x + 37, y + 37, 18, '#FFFFFFAA'));
}
plan.push(circle(430, 90, 44, '#2F6B4A'));

const els = [];
els.push(rect(0, 0, W, Hh, '#F3EFE6'));
els.push(pos(serif('轻搬 · 空间估算', { fs: 36, style: 'BOLD' }), { left: 56, top: 40 }));
els.push(pos(txt('搬家顾问现场展示 · 示例户型 4.8 × 4.8 m', { fs: 18, color: T.muted }), { left: 57, top: 92 }));
els.push(pos(txt('等距视图', { fs: 20, color: T.green, style: 'BOLD', spacing: 2 }), { left: 60, top: 152 }));
// isometric projection of the whole flat plan
els.push(pos(`<Transform matrix="(${iso})" alignment="CENTER"><SizedBox width="520" height="520"><Stack alignment="TOP_LEFT">${plan.map((s) => s.replace(/left="(\d+)"/, (m, v) => `left="${v}"`)).join('')}</Stack></SizedBox></Transform>`, { left: 40, top: 170, width: 640, height: 640 }));
els.push(pos(txt('先按平面坐标绘制，再整体投影（rotate −45° → scaleY 0.5）', { fs: 16, color: T.faint }), { left: 60, top: 806 }));

// right column
const RX = 740;
els.push(pos(txt('12 箱 · 约 3.2 m³', { fs: 44, style: 'BOLD' }), { left: RX, top: 180 }));
els.push(pos(txt(`按每箱 80×50×67 cm = ${boxVol.toFixed(3)} m³ 计，合计 ${totalVol.toFixed(3)} m³（显示一位小数）`, { fs: 16, color: T.muted }), { left: RX, top: 240, width: 400 }));
names.forEach((n, i) => {
  els.push(rect(RX, 300 + i * 44, 22, 22, palette[i], 'borderRadius="4"'));
  els.push(pos(txt(`${n} · 3 箱`, { fs: 18 }), { left: RX + 32, top: 300 + i * 44 }));
});
els.push(rect(RX, 500, 400, 1, T.line));
els.push(pos(txt('摆放建议', { fs: 20, style: 'BOLD' }), { left: RX, top: 520 }));
els.push(pos(txt('重箱靠墙、常用箱靠门；留出 60 cm 通道。', { fs: 16, color: T.muted }), { left: RX, top: 556, width: 400 }));
els.push(pos(txt('体积为示例估算，不含家具。', { fs: 16, color: T.faint }), { left: RX, top: 640 }));
els.push(pos(txt('虚构公司与示例户型', { fs: 16, color: T.faint }), { left: RX, top: 820 }));

writeFileSync(`${DIR}/moving-card-${version}.snapshot`, wrap(W, Hh, els, { background: '#F3EFE6' }));
console.log('wrote moving card', version, '| volume', totalVol.toFixed(3), 'm3 | matrix', iso);
