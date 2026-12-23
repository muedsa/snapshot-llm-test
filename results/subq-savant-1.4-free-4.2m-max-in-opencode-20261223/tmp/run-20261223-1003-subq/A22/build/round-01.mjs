// A22 round-01: 1600x1000 business cockpit from tasks/A22-staged-data-correction/inputs/monthly.csv
// Run from suite root: node tmp/<run_id>/A22/build/round-01.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A22/build/round-01`;
mkdirSync(DIR, { recursive: true });

// ---------- data ----------
const csv = readFileSync('tasks/A22-staged-data-correction/inputs/monthly.csv', 'utf8').trim().split(/\r?\n/);
const header = csv[0].split(',');
const rows = csv.slice(1).map((line) => {
  const v = line.split(',');
  return Object.fromEntries(header.map((h, i) => [h, h === 'month' ? v[i] : Number(v[i])]));
});

// decimal half-up helpers on exact integer ratios
const halfUpHundredths = (num, den) => Math.floor((2 * num * 10000 + den) / (2 * den)); // percent * 100
const pct = (num, den) => {
  const h = halfUpHundredths(num, den);
  return `${Math.floor(h / 100)}.${String(h % 100).padStart(2, '0')}%`;
};
const int = (n) => String(n);

const months = rows.map((r) => {
  const net = r.gross_revenue - r.refund_amount;
  const profit = net - r.operating_cost;
  return {
    month: r.month,
    raw: { orders: r.orders, gross_revenue: r.gross_revenue, refund_amount: r.refund_amount, operating_cost: r.operating_cost, sessions: r.sessions },
    net_revenue: net,
    operating_profit: profit,
    refund_rate: { numerator: r.refund_amount, denominator: r.gross_revenue, unrounded: r.refund_amount / r.gross_revenue, display: pct(r.refund_amount, r.gross_revenue) },
    conversion_rate: { numerator: r.orders, denominator: r.sessions, unrounded: r.orders / r.sessions, display: pct(r.orders, r.sessions) },
  };
});
const sum = (arr, f) => arr.reduce((a, b) => a + f(b), 0);
const totals = {
  period: `${rows[0].month}..${rows[rows.length - 1].month}`,
  month_count: rows.length,
  gross_revenue: sum(months, (m) => m.raw.gross_revenue),
  refund_amount: sum(months, (m) => m.raw.refund_amount),
  operating_cost: sum(months, (m) => m.raw.operating_cost),
  net_revenue: sum(months, (m) => m.net_revenue),
  operating_profit: sum(months, (m) => m.operating_profit),
  orders: sum(months, (m) => m.raw.orders),
  sessions: sum(months, (m) => m.raw.sessions),
};
totals.overall_conversion = { numerator: totals.orders, denominator: totals.sessions, unrounded: totals.orders / totals.sessions, display: pct(totals.orders, totals.sessions) };
totals.overall_refund_rate = { numerator: totals.refund_amount, denominator: totals.gross_revenue, unrounded: totals.refund_amount / totals.gross_revenue, display: pct(totals.refund_amount, totals.gross_revenue) };

const by = (key) => [...months].sort((a, b) => a[key] - b[key]);
const netMax = by('net_revenue').at(-1), netMin = by('net_revenue')[0];
const proMax = by('operating_profit').at(-1), proMin = by('operating_profit')[0];
const conclusionText = `净收入与经营利润均在 ${netMax.month} 最高（${int(netMax.net_revenue)} / ${int(proMax.operating_profit)} 元）；净收入最低为 ${netMin.month}（${int(netMin.net_revenue)} 元），利润最低为 ${proMin.month}（${int(proMin.operating_profit)} 元）；六个月总体转化率 ${totals.overall_conversion.display}。`;

// ---------- DSL helpers ----------
const C = { bg: '#0B1220', panel: '#111B2E', border: '#22314A', text: '#E6EDF7', muted: '#93A4BC', faint: '#6F829C', sky: '#38BDF8', green: '#34D399', amber: '#F59E0B', violet: '#A78BFA', grid: '#1B2A44' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pos = (children, a) => `<Positioned ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}>${children}</Positioned>`;
const text = (s, { size, color = C.text, style = null, family = 'Inter, Noto Sans CJK SC', align = null, spacing = null }) => {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${family}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (align) a.push(`textAlign="${align}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  return `<Text ${a.join(' ')}>${esc(s)}</Text>`;
};
const box = (children, a) => pos(children, a);
const rect = (x, y, w, h, color, extra = '') => pos(`<Container color="${color}" ${extra}/>`, { left: x, top: y, width: w, height: h });

// ---------- layout constants ----------
const W = 1600, H = 1000, M = 80;
const REG = {};
const els = [];
els.push(rect(0, 0, W, H, C.bg));

// title
REG['title'] = { box: [M, 40, 1000, 130], style: { font: 'Noto Serif CJK SC BOLD', sizes: [36, 22], color: C.text } };
els.push(box(text('经营驾驶舱 · 叠光 Layerlight', { size: 36, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: M, top: 44 }));
els.push(box(text('2026-04 至 2026-09 · 6 个月 · 金额单位：元 · 比率由未舍入值计算后保留两位小数', { size: 22, color: C.muted }), { left: M, top: 94 }));

// KPI cards
const kpiData = [
  { id: 'kpi-net-revenue', label: '总净收入（元）', value: int(totals.net_revenue), color: C.sky },
  { id: 'kpi-profit', label: '总经营利润（元）', value: int(totals.operating_profit), color: C.green },
  { id: 'kpi-orders', label: '总订单（笔）', value: int(totals.orders), color: C.amber },
  { id: 'kpi-conversion', label: '总体转化率（%）', value: totals.overall_conversion.display.replace('%', ''), color: C.violet },
];
const cardW = 342, cardGap = 24, cardY = 150, cardH = 140;
kpiData.forEach((k, i) => {
  const x = M + i * (cardW + cardGap);
  REG[k.id] = { box: [x, cardY, x + cardW, cardY + cardH], style: { font: 'Inter/Noto Sans CJK SC', sizes: [22, 46], color: C.text, accent: k.color } };
  els.push(rect(x, cardY, cardW, cardH, C.panel, `border="1 ${C.border}" borderRadius="10"`));
  els.push(rect(x, cardY, cardW, 4, k.color, 'borderRadius="2"'));
  els.push(box(text(k.label, { size: 22, color: C.muted }), { left: x + 24, top: cardY + 22, width: cardW - 48 }));
  els.push(box(text(k.value, { size: 46, style: 'BOLD' }), { left: x + 24, top: cardY + 56, width: cardW - 48 }));
});

// chart panel
const CH = { x: 80, y: 330, w: 920, h: 440 };
REG['chart'] = { box: [CH.x, CH.y, CH.x + CH.w, CH.y + CH.h], style: { font: 'Inter/Noto Sans CJK SC', sizes: [24, 22], axis: 'shared zero baseline, 0.0015 px per yuan' } };
els.push(rect(CH.x, CH.y, CH.w, CH.h, C.panel, `border="1 ${C.border}" borderRadius="10"`));
els.push(box(text('净收入与经营利润 · 共用零起点柱图', { size: 24, style: 'BOLD' }), { left: CH.x + 24, top: CH.y + 18 }));
// legend
els.push(rect(CH.x + CH.w - 300, CH.y + 26, 12, 12, C.sky, 'borderRadius="2"'));
els.push(box(text('净收入', { size: 22, color: C.muted }), { left: CH.x + CH.w - 282, top: CH.y + 16 }));
els.push(rect(CH.x + CH.w - 180, CH.y + 26, 12, 12, C.green, 'borderRadius="2"'));
els.push(box(text('经营利润', { size: 22, color: C.muted }), { left: CH.x + CH.w - 162, top: CH.y + 16 }));

const PLOT = { x0: 140, x1: 960, top: 400, base: 700 };
const pxPerYuan = 0.0015;
const ticks = [0, 50000, 100000, 150000, 200000];
for (const tk of ticks) {
  const y = PLOT.base - tk * pxPerYuan;
  if (tk > 0) els.push(rect(PLOT.x0, y, PLOT.x1 - PLOT.x0, 1, C.grid));
  els.push(box(text(String(tk), { size: 22, color: C.faint, align: 'right' }), { left: 24, top: y - 14, width: 104 }));
}
els.push(box(text('单位：元', { size: 22, color: C.faint }), { left: PLOT.x0, top: PLOT.base + 44 }));
els.push(box(text('月份（2026 年）', { size: 22, color: C.faint, align: 'right' }), { left: PLOT.x1 - 200, top: PLOT.base + 44, width: 200 }));
els.push(rect(PLOT.x0, PLOT.base, PLOT.x1 - PLOT.x0, 1, C.border));

const groupW = (PLOT.x1 - PLOT.x0) / months.length;
const barW = 46;
months.forEach((m, i) => {
  const cx = PLOT.x0 + groupW * (i + 0.5);
  const hNet = m.net_revenue * pxPerYuan;
  const hPro = m.operating_profit * pxPerYuan;
  els.push(rect(cx - barW - 3, PLOT.base - hNet, barW, hNet, C.sky, 'borderRadius="3"'));
  els.push(rect(cx + 3, PLOT.base - hPro, barW, hPro, C.green, 'borderRadius="3"'));
  els.push(box(text(m.month.slice(5), { size: 22, color: C.muted, align: 'center' }), { left: cx - 40, top: PLOT.base + 10, width: 80 }));
});

// table panel
const TB = { x: 1024, y: 330, w: 496, h: 440 };
REG['table'] = { box: [TB.x, TB.y, TB.x + TB.w, TB.y + TB.h], style: { font: 'Inter/Noto Sans CJK SC', sizes: [24, 22] } };
els.push(rect(TB.x, TB.y, TB.w, TB.h, C.panel, `border="1 ${C.border}" borderRadius="10"`));
els.push(box(text('月度明细', { size: 24, style: 'BOLD' }), { left: TB.x + 24, top: TB.y + 18 }));
const cols = [
  { key: 'month', header: '月份', x: TB.x + 24, w: 96, align: 'left' },
  { key: 'net', header: '净收入', x: TB.x + 124, w: 84, align: 'right' },
  { key: 'profit', header: '利润', x: TB.x + 212, w: 76, align: 'right' },
  { key: 'refund', header: '退款率', x: TB.x + 292, w: 80, align: 'right' },
  { key: 'conv', header: '转化率', x: TB.x + 376, w: 90, align: 'right' },
];
const rowY = TB.y + 64, rowH = 56;
cols.forEach((c) => els.push(box(text(c.header, { size: 22, color: C.muted, style: 'BOLD', align: c.align }), { left: c.x, top: rowY, width: c.w })));
els.push(rect(TB.x + 24, rowY + 34, TB.w - 48, 1, C.border));
months.forEach((m, i) => {
  const y = rowY + 40 + i * rowH;
  const vals = { month: m.month, net: int(m.net_revenue), profit: int(m.operating_profit), refund: m.refund_rate.display, conv: m.conversion_rate.display };
  cols.forEach((c) => els.push(box(text(vals[c.key], { size: 22, color: c.key === 'month' ? C.text : C.text, align: c.align }), { left: c.x, top: y, width: c.w })));
  if (i < months.length - 1) els.push(rect(TB.x + 24, y + 38, TB.w - 48, 1, '#182640'));
});

// conclusion
const CO = { x: 80, y: 802, w: 1440, h: 132 };
REG['conclusion'] = { box: [CO.x, CO.y, CO.x + CO.w, CO.y + CO.h], style: { font: 'Inter/Noto Sans CJK SC', sizes: [24, 26], accent: C.amber } };
els.push(rect(CO.x, CO.y, CO.w, CO.h, C.panel, `border="1 ${C.border}" borderRadius="10"`));
els.push(rect(CO.x, CO.y, 6, CO.h, C.amber, 'borderRadius="3"'));
els.push(box(text('主结论（仅依据上图实际数值）', { size: 24, color: C.amber, style: 'BOLD' }), { left: CO.x + 28, top: CO.y + 16 }));
els.push(box(text(conclusionText, { size: 26 }), { left: CO.x + 28, top: CO.y + 54, width: CO.w - 56 }));

// footer
REG['footer'] = { box: [M, 944, 1520, 984], style: { font: 'Inter/Noto Sans CJK SC', sizes: [22], color: C.muted } };
els.push(box(text('数据源 tasks/A22-staged-data-correction/inputs/monthly.csv · 汇总先分别求和，再计算加权比率 · 图表比例与汇总均用未舍入值', { size: 22, color: C.muted }), { left: M, top: 948 }));

const dsl = `<Snapshot type="png" background="${C.bg}">\n  <SizedBox width="${W}" height="${H}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
writeFileSync(`${DIR}/dashboard.snapshot`, dsl);

// ---------- computed-data.json ----------
const computed = {
  schema_version: 1, task_id: 'A22', path_base: 'output_dir', round: 1,
  source: { path_base: 'suite_root', path: 'tasks/A22-staged-data-correction/inputs/monthly.csv', untouched: true },
  applied_changes: [],
  months: months.map((m) => ({
    month: m.month,
    raw: m.raw,
    net_revenue: m.net_revenue,
    operating_profit: m.operating_profit,
    refund_rate: m.refund_rate,
    conversion_rate: m.conversion_rate,
  })),
  totals: {
    ...totals,
    weighted: { overall_conversion: totals.overall_conversion, overall_refund_rate: totals.overall_refund_rate, note: 'sums first, then ratio; monthly percentages are never averaged' },
  },
  axes: {
    shared_scale: true, series: ['net_revenue', 'operating_profit'], zero_baseline_y_px: PLOT.base,
    px_per_yuan: pxPerYuan, ticks, unit: '元',
    negative_axis: 'not needed: every plotted value is positive', value_range: [Math.min(...months.map((m) => m.operating_profit)), Math.max(...months.map((m) => m.net_revenue))],
  },
  conclusion: {
    title: '主结论（仅依据实际数值）', text: conclusionText,
    referenced_values: {
      net_max: { month: netMax.month, value: netMax.net_revenue }, net_min: { month: netMin.month, value: netMin.net_revenue },
      profit_max: { month: proMax.month, value: proMax.operating_profit }, profit_min: { month: proMin.month, value: proMin.operating_profit },
      overall_conversion: { numerator: totals.overall_conversion.numerator, denominator: totals.overall_conversion.denominator, unrounded: totals.overall_conversion.unrounded, display: totals.overall_conversion.display },
    },
  },
  display_rules: { money: 'integer yuan, no decimals', counts: 'integers', percent: 'two decimals, decimal half-up from exact ratios', thousands_separator: 'none' },
};
writeFileSync(`${DIR}/computed-data.json`, JSON.stringify(computed, null, 2));

// ---------- layout-map.json ----------
const layout = {
  schema_version: 1, task_id: 'A22', path_base: 'output_dir', round: 1,
  canvas: [W, H],
  regions: Object.entries(REG).map(([id, r]) => ({ id, box: r.box, style: r.style })),
  comparison: [],
};
writeFileSync(`${DIR}/layout-map.json`, JSON.stringify(layout, null, 2));
console.log('wrote round-01 dashboard.snapshot, computed-data.json, layout-map.json');
console.log('KPIs', kpiData.map((k) => `${k.label}=${k.value}`).join(' | '));
console.log('conclusion:', conclusionText);
