// B05 cases 01-05: device diagram, today, interaction, scan, family.
import { writeFileSync, mkdirSync } from 'node:fs';
import { wrap } from './lib.mjs';
import { DATA, T } from './b05-data.mjs';
import { H, phone, pill } from './b05-lib.mjs';

const V = process.argv[2] || 'v1';
const ROOT = 'tmp/run-20261223-1003-subq/B05/build';
const W = (id) => { mkdirSync(`${ROOT}/${id}`, { recursive: true }); return `${ROOT}/${id}`; };
const { pos, txt, serif, mono, rect, circle } = H;

// ---------- case-01 device ----------
{
  const dir = W('case-01');
  const w = 1200, h = 900, X = 70;
  const els = [rect(0, 0, w, h, T.paper)];
  els.push(pos(serif('分药灯', { fs: 48, style: 'BOLD' }), { left: X, top: 52 }));
  els.push(pos(txt('Pillight · 七天药盒 + 充电底座', { fs: 20, color: T.muted, spacing: 2 }), { left: X + 1, top: 116 }));
  // device body
  const bx = 170, by = 300, bw = 620, bh = 220;
  els.push(rect(bx, by + 40, bw, bh, T.panel, `border="2 ${T.line}" borderRadius="24"`));
  els.push(rect(bx, by, bw, bh, T.white, `border="2 ${T.ink}" borderRadius="24"`));
  const days = ['一', '二', '三', '四', '五', '六', '日'];
  for (let i = 0; i < 7; i++) {
    const cx = bx + 44 + i * 78;
    els.push(rect(cx - 26, by + 30, 52, 110, T.panel, `border="1 ${T.line}" borderRadius="12"`));
    els.push(pos(txt(days[i], { fs: 18, color: T.muted, align: 'center' }), { left: cx - 26, top: by + 38, width: 52 }));
    els.push(circle(cx, by + 92, 26, i < 2 ? T.green : T.line));
    els.push(circle(cx, by + 160, 10, i === 1 ? T.amber : T.line));
  }
  // button + usb-c
  els.push(rect(bx + bw - 90, by + 178, 56, 20, T.ink, 'borderRadius="10"'));
  els.push(rect(bx + bw / 2 - 26, by + bh - 8, 52, 12, T.ink, 'borderRadius="6"'));
  // annotations
  const note = (x, y, tx, ty, label) => {
    els.push(rect(Math.min(x, tx), y, Math.abs(tx - x), 1, T.muted));
    els.push(circle(x, y, 6, T.muted));
    els.push(pos(txt(label, { fs: 18, color: T.ink }), { left: tx + (tx > x ? 10 : -180), top: ty - 12, width: 200 }));
  };
  note(bx + 44 + 2 * 78, by + 92, 860, 340, '七格药仓');
  note(bx + 44 + 1 * 78, by + 160, 860, 410, '指示灯');
  note(bx + bw - 62, by + 188, 860, 480, '长按 3 秒');
  note(bx + bw / 2, by + bh - 2, 860, 550, 'USB-C 充电');
  els.push(pos(txt('每天一格，灯亮提醒；药仓可整排取出清洗。', { fs: 18, color: T.muted }), { left: X, top: 650 }));
  els.push(pos(txt('设备尺寸 220 × 90 × 26 mm · 底座含扬声器。', { fs: 18, color: T.muted }), { left: X, top: 682 }));
  els.push(pos(txt('产品与数据为虚构示例。', { fs: 16, color: T.faint }), { left: X, top: 760 }));
  writeFileSync(`${dir}/device-${V}.snapshot`, wrap(w, h, els, { background: T.paper }));
  console.log('case-01 ok');
}

// ---------- case-02 today ----------
{
  const dir = W('case-02');
  const els = phone({ title: '今天', subtitle: '11 月 15 日 周六 · 王秀兰' });
  const totalItems = DATA.today.reduce((a, s) => a + s.items.length, 0);
  const takenItems = DATA.today.filter((s) => s.taken).reduce((a, s) => a + s.items.length, 0);
  els.push(rect(24, 126, 342, 8, T.line, 'borderRadius="4"'));
  els.push(rect(24, 126, Math.round(342 * takenItems / totalItems), 8, T.green, 'borderRadius="4"'));
  els.push(pos(txt(`已服 ${takenItems} / ${totalItems} 粒`, { fs: 18, color: T.green, style: 'BOLD' }), { left: 24, top: 142 }));
  els.push(pos(txt('下一剂 晚上 8:00', { fs: 18, color: T.muted, align: 'right' }), { left: 200, top: 142, width: 166 }));
  DATA.today.forEach((slot, i) => {
    const y = 190 + i * 220;
    els.push(rect(24, y, 342, 200, T.white, `border="1 ${T.line}" borderRadius="16"`));
    els.push(rect(24, y, 6, 200, slot.taken ? T.green : T.amber, 'borderRadius="3"'));
    els.push(pos(txt(slot.slot, { fs: 22, style: 'BOLD' }), { left: 46, top: y + 16 }));
    els.push(rect(260, y + 14, 86, 32, slot.taken ? T.greenSoft : T.amberSoft, 'borderRadius="16"'));
    els.push(pos(txt(slot.taken ? '已服' : '待服', { fs: 16, color: slot.taken ? T.green : '#8A5A12', align: 'center' }), { left: 260, top: y + 20, width: 86 }));
    slot.items.forEach((it, j) => {
      els.push(...pill(58, y + 78 + j * 44, 26, 13));
      els.push(pos(txt(it, { fs: 18 }), { left: 84, top: y + 66 + j * 44 }));
    });
    if (!slot.taken) {
      els.push(rect(46, y + 152, 298, 36, T.green, 'borderRadius="18"'));
      els.push(pos(txt('标记已服', { fs: 18, color: T.white, style: 'BOLD', align: 'center' }), { left: 46, top: y + 160, width: 298 }));
    }
  });
  els.push(pos(txt('提示：用温水送服；如有不适请联系医生。', { fs: 16, color: T.muted }), { left: 24, top: 650 }));
  writeFileSync(`${dir}/today-${V}.snapshot`, wrap(390, 844, els, { background: T.paper }));
  console.log('case-02 ok | taken', takenItems, '/', totalItems);
}

// ---------- case-03 interaction ----------
{
  const dir = W('case-03');
  const els = phone({ title: '用药提醒', subtitle: '11 月 15 日 21:36', active: 0 });
  els.push(rect(24, 130, 342, 300, T.redSoft, `border="2 ${T.red}" borderRadius="16"`));
  els.push(circle(62, 172, 40, T.red));
  els.push(pos(txt('!', { fs: 26, style: 'BOLD', color: T.white, align: 'center' }), { left: 42, top: 158, width: 40 }));
  els.push(pos(txt('相互作用', { fs: 26, style: 'BOLD', color: T.red }), { left: 94, top: 156 }));
  els.push(pos(txt(`${DATA.interaction.pair[0]} + ${DATA.interaction.pair[1]}`, { fs: 22, style: 'BOLD' }), { left: 46, top: 214 }));
  els.push(pos(txt(DATA.interaction.risk, { fs: 18, color: T.red }), { left: 46, top: 248 }));
  els.push(pos(txt(DATA.interaction.detail, { fs: 16 }), { left: 46, top: 280, width: 296 }));
  els.push(pos(txt('不要自行停药；先咨询药师或医生。', { fs: 16, style: 'BOLD' }), { left: 46, top: 370, width: 296 }));
  els.push(rect(24, 452, 342, 1, T.line));
  els.push(pos(txt('涉及的药', { fs: 18, style: 'BOLD' }), { left: 24, top: 470 }));
  [['华法林 3 mg', '晚上 8:00 · 处方'], ['布洛芬 200 mg', '按需 · 非处方']].forEach(([n, d], i) => {
    const y = 504 + i * 64;
    els.push(rect(24, y, 342, 52, T.white, `border="1 ${T.line}" borderRadius="10"`));
    els.push(...pill(46, y + 26, 26, 13));
    els.push(pos(txt(n, { fs: 18, style: 'BOLD' }), { left: 70, top: y + 6 }));
    els.push(pos(txt(d, { fs: 16, color: T.muted }), { left: 70, top: y + 32 }));
  });
  els.push(rect(24, 648, 342, 48, T.green, 'borderRadius="24"'));
  els.push(pos(txt('联系药师', { fs: 20, color: T.white, style: 'BOLD', align: 'center' }), { left: 24, top: 660, width: 342 }));
  els.push(pos(txt(DATA.interaction.pharmacist, { fs: 16, color: T.muted, align: 'center' }), { left: 24, top: 702, width: 342 }));
  writeFileSync(`${dir}/interaction-${V}.snapshot`, wrap(390, 844, els, { background: T.paper }));
  console.log('case-03 ok');
}

// ---------- case-04 scan ----------
{
  const dir = W('case-04');
  const els = phone({ title: '扫描标签', subtitle: '对准药房标签的方框', active: 0 });
  els.push(rect(24, 130, 342, 330, '#101418', 'borderRadius="16"'));
  // corner brackets
  [[34, 140, 1, 1], [356, 140, -1, 1], [34, 450, 1, -1], [356, 450, -1, -1]].forEach(([x, y, sx, sy]) => {
    els.push(rect(sx > 0 ? x : x - 34, y, 34, 3, T.white));
    els.push(rect(sx > 0 ? x : x - 3, sy > 0 ? y : y - 34, 3, 34, T.white));
  });
  // label mock inside
  els.push(rect(70, 190, 250, 200, '#FFFDF6', 'borderRadius="4"'));
  els.push(pos(mono('临川药房 · 处方标签', { fs: 16, color: T.ink }), { left: 80, top: 200 }));
  els.push(pos(txt(DATA.scan.label.drug, { fs: 18, style: 'BOLD' }), { left: 80, top: 224 }));
  els.push(pos(txt(DATA.scan.label.dose, { fs: 16 }), { left: 80, top: 252 }));
  els.push(pos(txt(DATA.scan.label.usage, { fs: 16 }), { left: 80, top: 276 }));
  els.push(pos(txt(`数量 ${DATA.scan.label.qty}`, { fs: 16 }), { left: 80, top: 300 }));
  els.push(pos(txt(`有效期 ${DATA.scan.label.valid}`, { fs: 16 }), { left: 80, top: 322 }));
  els.push(rect(80, 348, 230, 30, T.ink));
  // parsed fields
  els.push(pos(txt('已识别', { fs: 18, style: 'BOLD', color: T.green }), { left: 24, top: 484 }));
  [[ '药名', DATA.scan.label.drug ], [ '剂量', DATA.scan.label.dose ], [ '用法', DATA.scan.label.usage ], [ '有效期', DATA.scan.label.valid ]].forEach(([k, v], i) => {
    const y = 520 + i * 44;
    els.push(pos(txt(k, { fs: 16, color: T.muted }), { left: 24, top: y }));
    els.push(pos(txt(v, { fs: 16, style: 'BOLD', align: 'right' }), { left: 120, top: y, width: 246 }));
    els.push(rect(24, y + 32, 342, 1, T.line));
  });
  els.push(rect(24, 712, 342, 48, T.green, 'borderRadius="24"'));
  els.push(pos(txt('加入药盒', { fs: 20, color: T.white, style: 'BOLD', align: 'center' }), { left: 24, top: 724, width: 342 }));
  writeFileSync(`${dir}/scan-${V}.snapshot`, wrap(390, 844, els, { background: T.paper }));
  console.log('case-04 ok');
}

// ---------- case-05 family ----------
{
  const dir = W('case-05');
  const w = 430, h = 932;
  const els = phone({ w, h, title: '家人', subtitle: '王蕾 · 女儿', tabs: ['今天', '历史', '家人', '设置'], active: 2 });
  els.push(circle(70, 160, 64, T.greenSoft, `border="2 ${T.green}"`));
  els.push(pos(txt('妈', { fs: 26, style: 'BOLD', color: T.green, align: 'center' }), { left: 38, top: 142, width: 64 }));
  els.push(pos(txt(DATA.patient.name, { fs: 24, style: 'BOLD' }), { left: 114, top: 140 }));
  els.push(pos(txt(`72 岁 · ${DATA.patient.id}`, { fs: 16, color: T.muted }), { left: 114, top: 172 }));
  els.push(rect(24, 230, 382, 150, T.white, `border="1 ${T.line}" borderRadius="16"`));
  els.push(pos(txt('今日', { fs: 18, color: T.muted }), { left: 44, top: 246 }));
  els.push(pos(txt('已服 2 · 未服 2', { fs: 26, style: 'BOLD' }), { left: 44, top: 274 }));
  els.push(pos(txt('下一剂 晚上 8:00', { fs: 16, color: T.muted }), { left: 44, top: 314 }));
  els.push(rect(44, 344, 300, 10, T.line, 'borderRadius="5"'));
  els.push(rect(44, 344, 150, 10, T.green, 'borderRadius="5"'));
  // week dots
  els.push(pos(txt('本周', { fs: 18, style: 'BOLD' }), { left: 24, top: 404 }));
  DATA.week.forEach((d, i) => {
    const x = 30 + i * 54;
    const ok = d.taken === d.planned;
    els.push(circle(x + 20, 456, 34, ok ? T.greenSoft : T.amberSoft, `border="1 ${ok ? T.green : T.amber}"`));
    els.push(pos(txt(`${d.taken}/${d.planned}`, { fs: 16, color: ok ? T.green : '#8A5A12', align: 'center' }), { left: x, top: 446, width: 40 }));
    els.push(pos(txt(d.day, { fs: 16, color: T.muted, align: 'center' }), { left: x, top: 478, width: 40 }));
  });
  els.push(rect(24, 530, 382, 1, T.line));
  els.push(pos(txt('晚上 8:00 的两粒还没服', { fs: 18 }), { left: 24, top: 552 }));
  els.push(pos(txt('阿托伐他汀 20 mg · 华法林 3 mg', { fs: 16, color: T.muted }), { left: 24, top: 582 }));
  els.push(rect(24, 620, 382, 52, T.green, 'borderRadius="26"'));
  els.push(pos(txt('打电话给妈妈', { fs: 20, color: T.white, style: 'BOLD', align: 'center' }), { left: 24, top: 634, width: 382 }));
  els.push(pos(txt(DATA.family.phone, { fs: 16, color: T.muted, align: 'center' }), { left: 24, top: 680, width: 382 }));
  els.push(rect(24, 716, 382, 48, T.white, `border="1 ${T.green}" borderRadius="24"`));
  els.push(pos(txt('发送提醒', { fs: 18, color: T.green, style: 'BOLD', align: 'center' }), { left: 24, top: 728, width: 382 }));
  writeFileSync(`${dir}/family-${V}.snapshot`, wrap(w, h, els, { background: T.paper }));
  console.log('case-05 ok');
}
