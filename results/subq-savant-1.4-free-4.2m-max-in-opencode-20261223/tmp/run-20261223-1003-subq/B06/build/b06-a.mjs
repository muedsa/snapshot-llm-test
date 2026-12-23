// B06 cases 01-05: med leaflet, power bill, lease terms, transfer card, nutrition.
import { writeFileSync, mkdirSync } from 'node:fs';
import { wrap } from './lib.mjs';
import { makeHelpers } from './lib.mjs';

const V = process.argv[2] || 'v1';
const ROOT = 'tmp/run-20261223-1003-subq/B06/build';
const W = (id) => { mkdirSync(`${ROOT}/${id}`, { recursive: true }); return `${ROOT}/${id}`; };

// ---------- case-01 med leaflet ----------
{
  const dir = W('case-01');
  const C = { bg: '#F4F7F6', ink: '#18302C', muted: '#5C726C', faint: '#8CA19A', green: '#2F6B4A', blue: '#2C6E8F', line: '#D6E2DD', panel: '#FFFFFF', amber: '#B4720A', red: '#B23A3A' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 900, hh = 1200, X = 56;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(rect(0, 0, w, 12, C.green));
  els.push(pos(serif('药品说明 · 一看就懂', { fs: 40, style: 'BOLD' }), { left: X, top: 48 }));
  els.push(pos(txt('氨氯地平片 5 mg · 降压药（示例）', { fs: 20, color: C.muted }), { left: X + 1, top: 104 }));
  els.push(pos(mono('示例作品，非真实说明书', { fs: 16, color: C.faint, align: 'right' }), { left: 540, top: 60, width: 304 }));
  const sections = [
    ['这是什么药', '地平类降压药，帮助降低血压。需每天规律服用。', C.green],
    ['怎么吃', '每天 1 次，每次 1 片；固定时间，饭前饭后均可。', C.blue],
    ['常见副作用', '踝部水肿、头痛、面部潮红；多数会减轻。', C.amber],
    ['什么时候找医生', '严重头晕、心跳异常、皮疹或水肿加重时。', C.red],
  ];
  sections.forEach(([t, d, color], i) => {
    const y = 180 + i * 220;
    els.push(rect(X, y, 788, 190, C.panel, `border="1 ${C.line}" borderRadius="14"`));
    els.push(rect(X, y, 8, 190, color, 'borderRadius="4"'));
    els.push(pos(txt(t, { fs: 28, style: 'BOLD', color }), { left: X + 28, top: y + 20 }));
    els.push(pos(txt(d, { fs: 20, color: C.ink }), { left: X + 28, top: y + 70, width: 720 }));
    if (i === 1) els.push(pos(txt('漏服：想起时若接近下次服药，跳过即可，不要加倍。', { fs: 16, color: C.muted }), { left: X + 28, top: y + 120, width: 720 }));
    if (i === 3) els.push(pos(txt('紧急情况（胸痛、呼吸困难）请立即就医或拨打急救电话。', { fs: 16, color: C.muted }), { left: X + 28, top: y + 120, width: 720 }));
  });
  els.push(pos(txt('请以官方说明书与医生意见为准。本图仅作信息设计示例。', { fs: 16, color: C.faint }), { left: X, top: 1100 }));
  writeFileSync(`${dir}/med-leaflet-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-01 ok');
}

// ---------- case-02 power bill ----------
{
  const dir = W('case-02');
  const C = { bg: '#FBF8EE', ink: '#2A2A24', muted: '#6E6A5C', faint: '#948F7E', line: '#E0D9C6', panel: '#F3EDDC', yellow: '#E8B84B', green: '#2F6B4A', red: '#B23A3A' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1000, hh = 1300, X = 56;
  // exact cents arithmetic
  const kwh = 218, prev = 182;
  const tier1 = Math.min(kwh, 200) * 55;      // 0.55 yuan/kWh in cents
  const tier2 = Math.max(0, kwh - 200) * 62;  // 0.62
  const base = 3000;                          // fixed fee
  const total = base + tier1 + tier2;
  if (total !== 3000 + 200 * 55 + 18 * 62) throw new Error('bill total');
  const yuan = (c) => (c / 100).toFixed(2);
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(txt('临川电力 · 电费账单', { fs: 20, color: C.muted, spacing: 1 }), { left: X, top: 40 }));
  els.push(pos(serif('2026 年 10 月', { fs: 40, style: 'BOLD' }), { left: X - 2, top: 70 }));
  els.push(pos(mono('户号 00-4821-33 · 江岸路 18 号', { fs: 16, color: C.muted }), { left: X, top: 126 }));
  els.push(rect(X, 170, 888, 1, C.line));
  els.push(pos(txt('应付金额', { fs: 22, color: C.muted }), { left: X, top: 196 }));
  els.push(pos(txt(`¥ ${yuan(total)}`, { fs: 92, style: 'BOLD' }), { left: X - 4, top: 226 }));
  els.push(pos(txt('缴费截止 2026-11-25 · 逾期加收滞纳金', { fs: 16, color: C.muted }), { left: X, top: 352 }));
  // month comparison bars
  const maxK = Math.max(kwh, prev);
  [[ '上月 9 月', prev, C.line ], [ '本月 10 月', kwh, C.yellow ]].forEach(([label, v, color], i) => {
    const x = 120 + i * 220;
    const bh = Math.round((v / maxK) * 300);
    els.push(rect(x, 760 - bh, 130, bh, color, 'borderRadius="8"'));
    els.push(pos(txt(String(v), { fs: 28, style: 'BOLD', align: 'center' }), { left: x, top: 720 - bh, width: 130 }));
    els.push(pos(txt(label, { fs: 18, color: C.muted, align: 'center' }), { left: x - 10, top: 776, width: 150 }));
  });
  els.push(pos(txt('本期用电', { fs: 22, color: C.muted }), { left: 600, top: 420 }));
  els.push(pos(txt(`${kwh} kWh`, { fs: 56, style: 'BOLD' }), { left: 596, top: 450 }));
  els.push(pos(txt('上月对比', { fs: 22, color: C.muted }), { left: 600, top: 540 }));
  els.push(pos(txt(`${prev} kWh · +${(((kwh - prev) / prev) * 100).toFixed(1)}%`, { fs: 28, color: C.red, style: 'BOLD' }), { left: 600, top: 570 }));
  els.push(rect(X, 820, 888, 1, C.line));
  // tier table
  els.push(pos(txt('阶梯电价（元 / kWh）', { fs: 20, style: 'BOLD' }), { left: X, top: 840 }));
  [['第一档 0–200', '0.55', '200 × 0.55'], ['第二档 201–400', '0.62', '18 × 0.62'], ['基本费', '—', '固定 30.00']].forEach(([a, b, c], i) => {
    const y = 880 + i * 40;
    els.push(pos(txt(a, { fs: 18 }), { left: X, top: y }));
    els.push(pos(mono(b, { fs: 18, color: C.muted }), { left: 300, top: y }));
    els.push(pos(mono(c, { fs: 18, color: C.muted }), { left: 430, top: y }));
    els.push(pos(mono(yuan(i === 0 ? tier1 : i === 1 ? tier2 : base), { fs: 18, align: 'right' }), { left: 760, top: y, width: 180 }));
  });
  els.push(rect(X, 1010, 888, 1, C.line));
  els.push(pos(txt('为什么变了', { fs: 20, style: 'BOLD' }), { left: X, top: 1030 }));
  els.push(pos(txt('• 空调使用增加，本月多 36 kWh（来源：自家电表）。', { fs: 18 }), { left: X, top: 1068 }));
  els.push(pos(txt('• 电价未变，仍为 0.55 / 0.62 元每度。', { fs: 18 }), { left: X, top: 1102 }));
  els.push(pos(txt('• 固定基本费 30.00 元每月不变。', { fs: 18 }), { left: X, top: 1136 }));
  els.push(pos(txt('缴费：便利店 / 银行转账（户号见上方）。', { fs: 16, color: C.muted }), { left: X, top: 1190 }));
  els.push(pos(txt('示例账单 · 虚构机构与数据。', { fs: 14, color: C.faint }), { left: X, top: 1230 }));
  writeFileSync(`${dir}/power-bill-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-02 ok | total cents', total);
}

// ---------- case-03 lease terms ----------
{
  const dir = W('case-03');
  const C = { bg: '#F7F3EA', ink: '#241F1A', muted: '#6B6257', faint: '#918879', line: '#D9CFBE', panel: '#FFFFFF', accent: '#8C3B2E' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1200, hh = 900, X = 60;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(serif('租约要点 · 五条看懂', { fs: 42, style: 'BOLD' }), { left: X, top: 44 }));
  els.push(pos(txt('示例租约（住宅）· 条款为虚构示例，不构成法律意见', { fs: 18, color: C.muted }), { left: X + 1, top: 102 }));
  els.push(rect(X, 140, 1080, 1, C.line));
  const clauses = [
    ['押金', '押金为两个月租金，退租后 7 个工作日内退还（扣除损坏）。', '退租时拍照留存。'],
    ['维修', '非人为损坏由房东维修；200 元以下小修由租客承担。', '维修先书面通知房东。'],
    ['提前解约', '需提前 30 天书面通知，违约金为一个月租金。', '微信也留书面记录。'],
    ['续租', '到期前 60 天协商；租金涨幅不超过 5%。', '到期前发确认邮件。'],
    ['宠物', '需房东书面同意，额外押金 1000 元。', '口头同意不算。'],
  ];
  clauses.forEach(([t, original, tip], i) => {
    const x = X + (i % 2) * 560, y = 180 + Math.floor(i / 2) * 232;
    els.push(rect(x, y, 520, 200, C.panel, `border="1 ${C.line}" borderRadius="10"`));
    els.push(pos(serif(t, { fs: 30, style: 'BOLD', color: C.accent }), { left: x + 22, top: y + 16 }));
    els.push(pos(txt('原文', { fs: 14, color: C.faint }), { left: x + 22, top: y + 64 }));
    els.push(pos(serif(original, { fs: 17, color: C.ink }), { left: x + 22, top: y + 86, width: 476 }));
    els.push(pos(txt(`注意：${tip}`, { fs: 16, color: C.muted }), { left: x + 22, top: y + 164, width: 476 }));
  });
  els.push(pos(txt('签前核对：押金收据、维修责任、解约通知期、续租涨幅上限。', { fs: 18, color: C.muted }), { left: X, top: 866 }));
  writeFileSync(`${dir}/lease-terms-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-03 ok');
}

// ---------- case-04 transfer card ----------
{
  const dir = W('case-04');
  const C = { bg: '#0E1220', ink: '#F2F3F7', muted: '#9AA3BD', faint: '#66708C', line: '#232B44', panel: '#161C2E', l2: '#38BDF8', l7: '#F59E0B', green: '#34D399' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 800, hh = 1100, X = 48;
  const walk = 6, wait = 3, buffer = walk + wait;
  if (buffer !== 9) throw new Error('transfer math');
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(txt('换乘 · 2 号线 → 7 号线', { fs: 20, color: C.muted, spacing: 1 }), { left: X, top: 44 }));
  els.push(pos(serif('去机场 T2', { fs: 48, style: 'BOLD' }), { left: X - 2, top: 76 }));
  els.push(pos(txt('当前 14:32 · 下一班 14:41 · 缓冲 9 分钟', { fs: 20, color: C.green }), { left: X, top: 146 }));
  const steps = [
    ['第 1 步', '下车', '2 号线 · 站台 3 · 14:32', C.l2],
    ['第 2 步', `步行 ${walk} 分钟`, '跟随 7 号线 指示牌，上两层扶梯', C.muted],
    ['第 3 步', '上车', '7 号线 · 站台 1 · 往 机场 · 14:41', C.l7],
  ];
  steps.forEach(([n, t, d, color], i) => {
    const y = 230 + i * 210;
    els.push(rect(X, y, 704, 170, C.panel, `border="1 ${C.line}" borderRadius="14"`));
    els.push(rect(X, y, 8, 170, color, 'borderRadius="4"'));
    els.push(pos(mono(n, { fs: 18, color }), { left: X + 28, top: y + 20 }));
    els.push(pos(txt(t, { fs: 38, style: 'BOLD' }), { left: X + 28, top: y + 50 }));
    els.push(pos(txt(d, { fs: 20, color: C.muted }), { left: X + 28, top: y + 108 }));
    if (i < 2) els.push(pos(txt('↓', { fs: 30, color: C.faint, align: 'center' }), { left: 380, top: y + 176, width: 60 }));
  });
  els.push(rect(X, 900, 704, 1, C.line));
  els.push(pos(txt('提示：赶时间也要看清站台；7 号线另有一个反方向站台。', { fs: 18, color: C.muted }), { left: X, top: 920, width: 704 }));
  els.push(pos(txt('示例线路与时间 · 虚构。', { fs: 16, color: C.faint }), { left: X, top: 990 }));
  writeFileSync(`${dir}/transfer-card-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-04 ok | buffer', buffer);
}

// ---------- case-05 nutrition ----------
{
  const dir = W('case-05');
  const C = { bg: '#FFFFFF', ink: '#1B1B1B', muted: '#6A6A6A', faint: '#9A9A9A', line: '#E0E0E0', red: '#C0392B', green: '#2E7D32', amber: '#B4720A', panel: '#F6F6F4' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 900, hh = 900, X = 60;
  const serving = 150;
  const rows = [
    { name: '能量', unit: 'kJ', per100: 380, kind: 'mid' },
    { name: '蛋白质', unit: 'g', per100: 3.2, kind: 'mid' },
    { name: '脂肪', unit: 'g', per100: 3.5, kind: 'mid' },
    { name: '钠', unit: 'mg', per100: 48, kind: 'low' },
    { name: '糖', unit: 'g', per100: 12, kind: 'high' },
  ];
  rows.forEach((r) => { r.perServing = Math.round(r.per100 * serving / 100 * 10) / 10; });
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(serif('营养标签 · 两种看法', { fs: 40, style: 'BOLD' }), { left: X, top: 40 }));
  els.push(pos(txt('同一杯酸奶：每 100 g 与每份（150 g）并排比较', { fs: 18, color: C.muted }), { left: X + 1, top: 96 }));
  els.push(rect(X, 140, 780, 1, C.ink));
  els.push(pos(txt('每 100 g', { fs: 24, style: 'BOLD' }), { left: 300, top: 152 }));
  els.push(pos(txt('每份 150 g', { fs: 24, style: 'BOLD' }), { left: 560, top: 152 }));
  els.push(rect(X, 192, 780, 1, C.ink));
  rows.forEach((r, i) => {
    const y = 210 + i * 84;
    els.push(pos(txt(r.name, { fs: 22 }), { left: X, top: y }));
    els.push(pos(mono(`${r.per100} ${r.unit}`, { fs: 22, align: 'right' }), { left: 240, top: y, width: 160 }));
    els.push(pos(mono(`${r.perServing} ${r.unit}`, { fs: 22, align: 'right' }), { left: 500, top: y, width: 170 }));
    const flag = r.kind === 'high' ? ['高', C.red, '#FBEAE8'] : r.kind === 'low' ? ['低', C.green, '#E8F2E8'] : ['中', C.amber, '#FBF0DC'];
    els.push(rect(720, y - 2, 56, 30, flag[2], `border="1 ${flag[1]}" borderRadius="6"`));
    els.push(pos(txt(flag[0], { fs: 18, color: flag[1], style: 'BOLD', align: 'center' }), { left: 720, top: y + 2, width: 56 }));
    els.push(rect(X, y + 50, 780, 1, C.line));
  });
  els.push(pos(txt('阅读方式：先看“每份”，再和 100 g 对照；高钠/高糖用红字提示。', { fs: 18, color: C.muted }), { left: X, top: 660 }));
  els.push(pos(txt('高/中/低的阈值由本作品自定（示例）：钠 ≤120 mg 为低；糖 ≥10 g 为高。', { fs: 16, color: C.faint }), { left: X, top: 700 }));
  [['高', C.red, '#FBEAE8', '偏高，注意少吃'], ['中', C.amber, '#FBF0DC', '一般水平'], ['低', C.green, '#E8F2E8', '较低，可放心']].forEach(([k, col, bgc, d], i) => {
    const x = X + i * 260;
    els.push(rect(x, 770, 44, 28, bgc, `border=\"1 ${col}\" borderRadius=\"6\"`));
    els.push(pos(txt(k, { fs: 17, color: col, style: 'BOLD', align: 'center' }), { left: x, top: 774, width: 44 }));
    els.push(pos(txt(d, { fs: 15, color: C.muted }), { left: x + 54, top: 776, width: 190 }));
  });
  els.push(pos(txt('数值示例 · 非真实产品；每份 = 每 100 g × 1.5（一位小数）。', { fs: 16, color: C.faint }), { left: X, top: 736 }));
  writeFileSync(`${dir}/nutrition-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-05 ok | rows', rows.map((r) => `${r.name} ${r.per100}/${r.perServing}`).join(', '));
}
