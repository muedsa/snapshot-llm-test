// B05 cases 06-10: visit summary (A4), night mode, history, refill, unboxing card.
import { writeFileSync, mkdirSync } from 'node:fs';
import { wrap } from './lib.mjs';
import { DATA, T } from './b05-data.mjs';
import { H, phone, pill } from './b05-lib.mjs';

const V = process.argv[2] || 'v1';
const ROOT = 'tmp/run-20261223-1003-subq/B05/build';
const W = (id) => { mkdirSync(`${ROOT}/${id}`, { recursive: true }); return `${ROOT}/${id}`; };
const { pos, txt, serif, mono, rect, circle } = H;

const planned = DATA.week.reduce((a, d) => a + d.planned, 0);
const taken = DATA.week.reduce((a, d) => a + d.taken, 0);
const adherence = taken / planned;
const adherenceText = `${(Math.floor(adherence * 10000 + 0.5) / 100).toFixed(2)}%`;

// ---------- case-06 visit summary ----------
{
  const dir = W('case-06');
  const w = 794, h = 1123, X = 56;
  const els = [rect(0, 0, w, h, '#FFFFFF')];
  els.push(pos(txt('临川市第一医院 · 老年医学科', { fs: 14, color: T.muted }), { left: X, top: 48 }));
  els.push(pos(serif('就诊摘要', { fs: 34, style: 'BOLD' }), { left: X - 2, top: 72 }));
  els.push(pos(txt('2026-11-15 · 王秀兰 · 72 岁 · P-2041', { fs: 14, color: T.muted }), { left: X, top: 122 }));
  els.push(pos(mono('由 分药灯 导出', { fs: 12, color: T.faint, align: 'right' }), { left: 500, top: 54, width: 238 }));
  els.push(rect(X, 152, 682, 1, T.line));
  // medication table
  els.push(pos(txt('用药清单', { fs: 20, style: 'BOLD' }), { left: X, top: 172 }));
  [['药物', 56], ['剂量', 300], ['用法', 400], ['类型', 620]].forEach(([s, dx]) => els.push(pos(txt(s, { fs: 12, color: T.muted }), { left: X + dx - 56 + 56, top: 206 })));
  els.push(rect(X, 228, 682, 1, T.line));
  DATA.meds.forEach((m, i) => {
    const y = 240 + i * 40;
    els.push(pos(txt(m.name, { fs: 14, style: 'BOLD' }), { left: X, top: y }));
    els.push(pos(txt(m.dose, { fs: 14 }), { left: 300, top: y }));
    els.push(pos(txt(m.schedule, { fs: 14 }), { left: 400, top: y }));
    els.push(pos(txt(m.kind, { fs: 14, color: T.muted }), { left: 620, top: y }));
    els.push(rect(X, y + 28, 682, 1, '#EEEAE2'));
  });
  // interaction
  els.push(rect(X, 476, 682, 104, T.redSoft, `border="1 ${T.red}" borderRadius="6"`));
  els.push(pos(txt('相互作用提示', { fs: 16, style: 'BOLD', color: T.red }), { left: X + 16, top: 488 }));
  els.push(pos(txt(`${DATA.interaction.pair[0]} + ${DATA.interaction.pair[1]}：${DATA.interaction.risk}。请咨询药师或医生。`, { fs: 14 }), { left: X + 16, top: 514, width: 650 }));
  els.push(pos(txt('示例内容 · 非医疗建议', { fs: 12, color: T.red }), { left: X + 16, top: 548 }));
  // adherence
  els.push(pos(txt('本周服药依从性', { fs: 20, style: 'BOLD' }), { left: X, top: 612 }));
  els.push(rect(X, 648, 460, 14, T.line, 'borderRadius="7"'));
  els.push(rect(X, 648, Math.round(460 * adherence), 14, T.green, 'borderRadius="7"'));
  els.push(pos(mono(`${taken} / ${planned} 次 · ${adherenceText}`, { fs: 14 }), { left: X + 480, top: 642, width: 200 }));
  // pharmacist note
  els.push(pos(txt('药师备注', { fs: 20, style: 'BOLD' }), { left: X, top: 700 }));
  els.push(pos(txt('华法林需定期监测凝血指标；新增任何非处方药前请先咨询。', { fs: 14 }), { left: X, top: 734, width: 682 }));
  els.push(pos(txt('下次复诊：2026-12-13 上午', { fs: 14, color: T.muted }), { left: X, top: 768 }));
  els.push(rect(X, 1060, 682, 1, T.line));
  els.push(pos(txt('本页为虚构示例，仅用于展示产品界面；不构成医疗建议。', { fs: 12, color: T.faint }), { left: X, top: 1074 }));
  els.push(pos(mono('Pillight · 分药灯 · 导出 2026-11-15 08:42', { fs: 12, color: T.faint, align: 'right' }), { left: 390, top: 1074, width: 348 }));
  writeFileSync(`${dir}/visit-summary-${V}.snapshot`, wrap(w, h, els, { background: '#FFFFFF' }));
  console.log('case-06 ok');
}

// ---------- case-07 night ----------
{
  const dir = W('case-07');
  const D = { bg: '#0F1214', ink: '#F2EFE8', muted: '#9AA3AD', panel: '#1A1F24', border: '#2A3138', amber: '#E8A23A', green: '#4FD08A' };
  const els = [rect(0, 0, 390, 844, D.bg)];
  els.push(pos(txt('21:40', { fs: 18, color: D.muted }), { left: 24, top: 16 }));
  els.push(pos(txt('夜间', { fs: 30, style: 'BOLD', color: D.ink }), { left: 24, top: 56 }));
  els.push(pos(txt('低亮度 · 大字号', { fs: 18, color: D.muted }), { left: 24, top: 98 }));
  els.push(rect(24, 140, 342, 300, D.panel, `border="1 ${D.border}" borderRadius="18"`));
  els.push(pos(txt('下一剂', { fs: 22, color: D.muted }), { left: 44, top: 160 }));
  els.push(pos(txt('晚上 8:00', { fs: 56, style: 'BOLD', color: D.ink }), { left: 40, top: 190 }));
  els.push(pos(txt('已超过 1 小时 40 分', { fs: 20, color: D.amber }), { left: 44, top: 264 }));
  els.push(...pill(64, 320, 30, 15));
  els.push(pos(txt('阿托伐他汀 20 mg', { fs: 20, color: D.ink }), { left: 90, top: 308 }));
  els.push(...pill(64, 366, 30, 15));
  els.push(pos(txt('华法林 3 mg', { fs: 20, color: D.ink }), { left: 90, top: 354 }));
  els.push(pos(txt('共 2 粒', { fs: 18, color: D.muted }), { left: 44, top: 400 }));
  els.push(rect(24, 470, 342, 64, D.green, 'borderRadius="32"'));
  els.push(pos(txt('已服', { fs: 24, style: 'BOLD', color: '#06120B', align: 'center' }), { left: 24, top: 488, width: 342 }));
  els.push(rect(24, 552, 342, 60, 'transparent', `border="2 ${D.border}" borderRadius="30"`));
  els.push(pos(txt('稍后提醒（10 分钟）', { fs: 20, color: D.ink, align: 'center' }), { left: 24, top: 572, width: 342 }));
  els.push(pos(txt('早上 8:00 的剂量已服', { fs: 18, color: D.muted }), { left: 24, top: 646 }));
  els.push(pos(txt('夜间模式降低蓝光与亮度；可长按电源键退出。', { fs: 18, color: D.muted }), { left: 24, top: 690, width: 342 }));
  writeFileSync(`${dir}/night-${V}.snapshot`, wrap(390, 844, els, { background: D.bg }));
  console.log('case-07 ok');
}

// ---------- case-08 history ----------
{
  const dir = W('case-08');
  const w = 800, h = 600, X = 48;
  const els = [rect(0, 0, w, h, T.paper)];
  els.push(pos(serif('服药历史', { fs: 34, style: 'BOLD' }), { left: X, top: 36 }));
  els.push(pos(txt('本周 · 11 月 9 日 – 11 月 15 日', { fs: 18, color: T.muted }), { left: X + 1, top: 82 }));
  els.push(pos(txt(`依从率 ${adherenceText}`, { fs: 30, style: 'BOLD', color: T.green }), { left: 520, top: 40 }));
  els.push(pos(mono(`${taken} / ${planned} 次`, { fs: 18, color: T.muted, align: 'right' }), { left: 560, top: 80, width: 192 }));
  // bars
  const baseY = 420, maxH = 220;
  DATA.week.forEach((d, i) => {
    const x = X + 40 + i * 96;
    const hp = (d.planned / 4) * maxH;
    const ht = (d.taken / 4) * maxH;
    els.push(rect(x, baseY - hp, 44, hp, T.line, 'borderRadius="6"'));
    els.push(rect(x, baseY - ht, 44, ht, d.taken === d.planned ? T.green : T.amber, 'borderRadius="6"'));
    els.push(pos(txt(d.day, { fs: 16, color: T.muted, align: 'center' }), { left: x, top: baseY + 10, width: 44 }));
    els.push(pos(mono(`${d.taken}/${d.planned}`, { fs: 14, color: T.muted, align: 'center' }), { left: x, top: baseY - hp - 24, width: 44 }));
  });
  els.push(rect(X, baseY, 700, 1, T.line));
  // missed list
  els.push(pos(txt('漏服', { fs: 18, style: 'BOLD', color: T.amber }), { left: X, top: 470 }));
  els.push(pos(txt('周三 晚上 1 粒 · 周日 早上与晚上各 1 粒（共 3 粒）', { fs: 18, color: T.muted }), { left: X + 60, top: 470 }));
  els.push(pos(txt('提示：漏服后不要加倍补服，按说明或咨询药师。', { fs: 16, color: T.faint }), { left: X, top: 508 }));
  writeFileSync(`${dir}/history-${V}.snapshot`, wrap(w, h, els, { background: T.paper }));
  console.log('case-08 ok | adherence', adherenceText, taken, planned);
}

// ---------- case-09 refill ----------
{
  const dir = W('case-09');
  const els = phone({ title: '补货', subtitle: '库存不足的药品', active: 1 });
  DATA.refill.forEach((r, i) => {
    const y = 140 + i * 120;
    els.push(rect(24, y, 342, 104, T.white, `border="1 ${T.line}" borderRadius="14"`));
    els.push(rect(24, y, 6, 104, T.amber, 'borderRadius="3"'));
    els.push(pos(txt(r.med, { fs: 22, style: 'BOLD' }), { left: 44, top: y + 14 }));
    els.push(pos(txt(`剩余 ${r.left} 粒 · 约 ${r.days} 天`, { fs: 18, color: T.muted }), { left: 44, top: y + 48 }));
    els.push(rect(44, y + 78, 200, 8, T.line, 'borderRadius="4"'));
    els.push(rect(44, y + 78, Math.round(200 * Math.min(1, r.days / 14)), 8, T.amber, 'borderRadius="4"'));
    els.push(pos(mono(`${r.days} 天`, { fs: 16, color: T.muted, align: 'right' }), { left: 250, top: y + 70, width: 96 }));
  });
  els.push(rect(24, 400, 342, 1, T.line));
  els.push(pos(txt('药房', { fs: 20, style: 'BOLD' }), { left: 24, top: 420 }));
  els.push(pos(txt('临川药房 · 江岸路店', { fs: 18 }), { left: 24, top: 452 }));
  els.push(pos(txt('08:30–20:00 · 电话 0577-000-1234', { fs: 16, color: T.muted }), { left: 24, top: 482 }));
  els.push(pos(txt('预计 11 月 17 日可取', { fs: 18, color: T.green }), { left: 24, top: 516 }));
  els.push(rect(24, 560, 342, 48, T.green, 'borderRadius="24"'));
  els.push(pos(txt('联系药房补货', { fs: 20, color: T.white, style: 'BOLD', align: 'center' }), { left: 24, top: 572, width: 342 }));
  els.push(rect(24, 620, 342, 44, T.white, `border="1 ${T.green}" borderRadius="22"`));
  els.push(pos(txt('家属代取', { fs: 18, color: T.green, style: 'BOLD', align: 'center' }), { left: 24, top: 632, width: 342 }));
  writeFileSync(`${dir}/refill-${V}.snapshot`, wrap(390, 844, els, { background: T.paper }));
  console.log('case-09 ok');
}

// ---------- case-10 unboxing ----------
{
  const dir = W('case-10');
  const w = 1000, h = 700, X = 60;
  const els = [rect(0, 0, w, h, T.paper)];
  els.push(pos(serif('开箱', { fs: 44, style: 'BOLD' }), { left: X, top: 44 }));
  els.push(pos(txt('三步开始 · 大约 10 分钟', { fs: 20, color: T.muted }), { left: X + 1, top: 102 }));
  els.push(rect(X, 146, 880, 1, T.line));
  const steps = [
    ['充电', '用 USB-C 线充电约 2 小时；指示灯转绿即可。'],
    ['装药', '打开七格药仓，按周一至周日放入药片。'],
    ['家属绑定', '在 App 里输入邀请码，家人即可收到提醒。'],
  ];
  steps.forEach(([t, d], i) => {
    const x = X + i * 300;
    els.push(circle(x + 40, 250, 80, T.greenSoft, `border="2 ${T.green}"`));
    els.push(pos(txt(String(i + 1), { fs: 34, style: 'BOLD', color: T.green, align: 'center' }), { left: x, top: 228, width: 80 }));
    els.push(pos(txt(t, { fs: 24, style: 'BOLD' }), { left: x, top: 312 }));
    els.push(pos(txt(d, { fs: 18, color: T.muted }), { left: x, top: 348, width: 250 }));
  });
  els.push(rect(X, 470, 880, 1, T.line));
  els.push(pos(txt('包装内含：药盒 ×1 · 充电底座 ×1 · USB-C 线 ×1 · 说明书 ×1', { fs: 18 }), { left: X, top: 494 }));
  els.push(pos(txt('支持：support@pillight.example.org · 400-000-0000', { fs: 16, color: T.muted }), { left: X, top: 530 }));
  els.push(pos(txt('产品、机构与电话均为虚构示例。', { fs: 14, color: T.faint }), { left: X, top: 620 }));
  writeFileSync(`${dir}/unboxing-${V}.snapshot`, wrap(w, h, els, { background: T.paper }));
  console.log('case-10 ok');
}
