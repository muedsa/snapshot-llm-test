// B02 case-04: volunteer brief 1000x1400
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-04';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const W = 1000, Hh = 1400, X = 64;
const els = [];
els.push(rect(0, 0, W, Hh, T.paper));
els.push(rect(0, 0, W, 10, T.green));
els.push(pos(serif('志愿者须知', { fs: 44, style: 'BOLD' }), { left: X, top: 44 }));
els.push(pos(txt('回春修理铺 · 2026-11-15 修复日 · 签到后阅读', { fs: 18, color: T.muted }), { left: X, top: 104 }));
els.push(...stitch(X, 146, 300, T.orange, true, 10, 8, 3));

// 分工
els.push(pos(serif('今日分工', { fs: 28, style: 'BOLD' }), { left: X, top: 180 }));
const roles = [['接待', '2 人', '登记、安全检查、贴标签'], ['维修', '4 人', '电器/木工工位 A1–A4'], ['缝补', '2 人', '缝补工位 B1–B2'], ['后勤', '1 人', '茶水、配件、收尾']];
roles.forEach(([r, n, d], i) => {
  const x = X + (i % 2) * 440, y = 224 + Math.floor(i / 2) * 84;
  els.push(rect(x, y, 420, 70, T.paper2, `border="1 ${T.line}" borderRadius="8"`));
  els.push(pos(txt(r, { fs: 22, style: 'BOLD' }), { left: x + 16, top: y + 10 }));
  els.push(pos(txt(n, { fs: 22, color: T.green, style: 'BOLD', align: 'right' }), { left: x + 300, top: y + 10, width: 104 }));
  els.push(pos(txt(d, { fs: 16, color: T.muted }), { left: x + 16, top: y + 40 }));
});

// 安全
els.push(rect(X, 416, 872, 172, '#F6E3D8', `border="2 ${T.red}" borderRadius="10"`));
els.push(pos(txt('⚠ 安全底线', { fs: 24, style: 'BOLD', color: T.red }), { left: X + 20, top: 430 }));
els.push(pos(txt('• 不得自行拆解带电设备；先断电，必要时请师傅处理。', { fs: 18 }), { left: X + 24, top: 462 }));
els.push(pos(txt('• 发现电池鼓包、异味或液体残留立即隔离并报告。', { fs: 18 }), { left: X + 24, top: 492 }));
els.push(pos(txt('• 儿童远离工位，工具用完归位。', { fs: 18 }), { left: X + 24, top: 522 }));
els.push(pos(txt('• 修不好要如实说明，不要承诺无法完成的修理。', { fs: 18 }), { left: X + 24, top: 552 }));

// 接收流程
els.push(pos(serif('接收流程（五步）', { fs: 28, style: 'BOLD' }), { left: X, top: 628 }));
const steps = [
  ['登记', '填写受理单：物主、物品、故障、配件需求。'],
  ['安全检查', '断电/电池/液体/物主在场，逐项勾选。'],
  ['贴标签', '写编号并贴在物品上，取件凭条交给物主。'],
  ['分配工位', '按品类分配到 A 或 B 工位，登记在看板上。'],
  ['完工签字', '物主确认后签字取件，看板状态改为已完成。'],
];
steps.forEach(([t, d], i) => {
  const y = 676 + i * 86;
  els.push(circle(X + 26, y + 26, 44, T.green));
  els.push(pos(txt(String(i + 1), { fs: 24, style: 'BOLD', color: T.paper, align: 'center' }), { left: X + 4, top: y + 10, width: 44 }));
  els.push(pos(txt(t, { fs: 22, style: 'BOLD' }), { left: X + 66, top: y + 2 }));
  els.push(pos(txt(d, { fs: 18, color: T.muted }), { left: X + 66, top: y + 32 }));
});

// 签到
els.push(rect(X, 1220, 872, 1, T.line));
els.push(pos(txt('签到', { fs: 24, style: 'BOLD' }), { left: X, top: 1244 }));
els.push(pos(txt('姓名', { fs: 16, color: T.muted }), { left: X, top: 1292 }));
els.push(rect(X + 50, 1320, 220, 1, T.ink));
els.push(pos(txt('到达', { fs: 16, color: T.muted }), { left: X + 300, top: 1292 }));
els.push(rect(X + 350, 1320, 120, 1, T.ink));
els.push(pos(txt('岗位', { fs: 16, color: T.muted }), { left: X + 500, top: 1292 }));
els.push(rect(X + 550, 1320, 120, 1, T.ink));
els.push(pos(txt('离开', { fs: 16, color: T.muted }), { left: X + 700, top: 1292 }));
els.push(rect(X + 750, 1320, 100, 1, T.ink));

writeFileSync(`${DIR}/volunteer-brief-${version}.snapshot`, wrap(W, Hh, els));
console.log('wrote volunteer brief', version, '| steps', steps.length);
