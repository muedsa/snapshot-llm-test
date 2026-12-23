// A01 generator: computes Northstar monthly metrics and emits the dashboard DSL.
// Run from suite root: node tmp/<run_id>/A01/build/generate-a01.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const TASK_DIR = `tmp/${RUN}/A01`;
const OUT_DSL = `${TASK_DIR}/build/operations-${version}.snapshot`;
const OUT_JSON = `${TASK_DIR}/build/computed-data-${version}.json`;

// ---------- data ----------
const csv = readFileSync('tasks/A01-operations-dashboard/inputs/monthly.csv', 'utf8').trim().split(/\r?\n/);
const head = csv[0].split(',');
const rows = csv.slice(1).map((line) => {
  const cells = line.split(',');
  const o = {};
  head.forEach((k, i) => (o[k] = k === 'month' ? cells[i] : Number(cells[i])));
  return o;
});

const months = rows.map((r) => {
  const net = r.gross_revenue - r.refund_amount;
  const profit = net - r.operating_cost;
  return {
    ...r,
    net_revenue: net,
    operating_profit: profit,
    refund_rate: r.refund_amount / r.gross_revenue,
    conversion_rate: r.orders / r.sessions,
  };
});

const sum = (k) => months.reduce((a, m) => a + m[k], 0);
const totals = {
  gross_revenue: sum('gross_revenue'),
  refund_amount: sum('refund_amount'),
  operating_cost: sum('operating_cost'),
  net_revenue: sum('net_revenue'),
  operating_profit: sum('operating_profit'),
  orders: sum('orders'),
  sessions: sum('sessions'),
};
totals.conversion_rate = totals.orders / totals.sessions;
totals.refund_rate = totals.refund_amount / totals.gross_revenue;
totals.profit_margin = totals.operating_profit / totals.net_revenue;

// Evidence: excess refunds in months above the 5% norm.
const normRate = 0.05;
const spikeMonths = months.filter((m) => m.refund_rate > normRate + 1e-9);
const excessRefund = spikeMonths.reduce((a, m) => a + (m.refund_amount - m.gross_revenue * normRate), 0);
const profitAtNorm = totals.operating_profit + excessRefund;
const excessVsProfit = excessRefund / totals.operating_profit;

// ---------- formatting ----------
const nf = new Intl.NumberFormat('en-US');
const money = (n) => `¥${nf.format(Math.round(n))}`;
const pct = (v, d = 2) => `${(v * 100).toFixed(d)}%`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = (s) => esc(s).replace(/"/g, '&quot;');

// ---------- DSL helpers ----------
const FONT = 'Inter, Noto Sans CJK SC';
function text(content, { size = 20, color = '#E6EDF7', style = null, family = FONT, spacing = null, extra = '' } = {}) {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${escA(family)}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  if (extra) a.push(extra);
  return `<Text ${a.join(' ')}>${esc(content)}</Text>`;
}
function box(children, { left, top, right, bottom, width, height, extra = '' } = {}) {
  const a = [];
  if (left != null) a.push(`left="${left}"`);
  if (top != null) a.push(`top="${top}"`);
  if (right != null) a.push(`right="${right}"`);
  if (bottom != null) a.push(`bottom="${bottom}"`);
  if (width != null) a.push(`width="${width}"`);
  if (height != null) a.push(`height="${height}"`);
  if (extra) a.push(extra);
  return `<Positioned ${a.join(' ')}>${children}</Positioned>`;
}
function rect(left, top, width, height, color, extra = '') {
  return box(`<Container color="${color}" ${extra}/>`, { left, top, width, height });
}

// ---------- layout constants ----------
const W = 1600, H = 1000, PAD = 40;
const CONTENT_W = W - PAD * 2; // 1520
const kpiTop = 130, kpiH = 132, kpiGap = 20, kpiW = (CONTENT_W - kpiGap * 3) / 4;
const chartsTop = 278, bigX = PAD, bigW = 940, bigH = 384;
const rightX = 1000, rightW = 560, smallH = 182;
const tableTop = 674, tableH = 204;
const conclTop = 884, conclH = 64;

// Big chart plot geometry
const bigPlotLeft = bigX + 64;
const bigPlotRight = bigX + bigW - 24;
const bigPlotW = bigPlotRight - bigPlotLeft;
const bigPlotTop = chartsTop + 84;
const bigBaseline = chartsTop + 320;
const bigPlotH = bigBaseline - bigPlotTop;
const bigMax = 210000;
const slot = bigPlotW / 6;
const barW = 36, barGap = 10;
const yBig = (v) => bigBaseline - (v / bigMax) * bigPlotH;
// Card-local emitters: geometry above is in canvas coordinates.
const bigRect = (l, t, w, h, c, e = '') => rect(l - bigX, t - chartsTop, w, h, c, e);
const bigBox = (ch, o) => box(ch, { ...o, left: o.left - bigX, top: o.top - chartsTop });

// Small chart shared x geometry
const sPlotLeft = rightX + 56;
const sPlotRight = rightX + rightW - 16;
const sPlotW = sPlotRight - sPlotLeft;
const sSlot = sPlotW / 6;
const xSmall = (i) => sPlotLeft + sSlot * (i + 0.5);

// sessions chart
const sessTop = chartsTop, sessH = smallH;
const sessBaseline = sessTop + 140;
const sessPlotTop = sessTop + 62;
const sessMax = 6000;
const ySess = (v) => sessBaseline - (v / sessMax) * (sessBaseline - sessPlotTop);

// conversion chart
const convTop = chartsTop + smallH + 20, convH = smallH;
const convBaseline = convTop + 138;
const convPlotTop = convTop + 64;
const convMin = 10, convMax = 12.5;
const yConv = (v) => convBaseline - ((v - convMin) / (convMax - convMin)) * (convBaseline - convPlotTop);
const sessRect = (l, t, w, h, c, e = '') => rect(l - rightX, t - sessTop, w, h, c, e);
const sessBox = (ch, o) => box(ch, { ...o, left: o.left - rightX, top: o.top - sessTop });
const convRect = (l, t, w, h, c, e = '') => rect(l - rightX, t - convTop, w, h, c, e);
const convBox = (ch, o) => box(ch, { ...o, left: o.left - rightX, top: o.top - convTop });

// ---------- header ----------
const header = [
  box(
    `<Column crossAxisAlignment="START">` +
      text('NORTHSTAR · OPERATIONS REVIEW', { size: 16, color: '#2DD4BF', style: 'BOLD', spacing: 2.4 }) +
      `<Container height="8"/>` +
      text('经营诊断驾驶舱', { size: 34, color: '#F2F7FF', style: 'BOLD' }) +
      `<Container height="4"/>` +
      text('2026-04 → 2026-09 · 六个月经营数据 · 金额单位：人民币元', { size: 18, color: '#93A4BC' }) +
    `</Column>`,
    { left: PAD, top: 30, width: 1000, height: 92 },
  ),
  box(
    `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
      `<Container padding="9 16" border="1 #22314A" borderRadius="9" color="#0E1727">` +
        text('数据截至 2026-09-30', { size: 16, color: '#93A4BC' }) +
      `</Container>` +
      `<Container width="12"/>` +
      `<Container width="44" height="44" borderRadius="11" gradientType="LINEAR" gradientColors="#2DD4BF,#3B82F6" gradientBegin="TOP_LEFT" gradientEnd="BOTTOM_RIGHT" alignment="CENTER">` +
        text('N', { size: 24, color: '#06202A', style: 'BOLD' }) +
      `</Container>` +
    `</Row>`,
    { right: PAD, top: 38 },
  ),
];

// ---------- KPI cards ----------
const kpis = [
  { label: '总净收入', value: money(totals.net_revenue), sub: `退款后口径 · 退款率 ${pct(totals.refund_rate)}`, dot: '#2DD4BF' },
  { label: '总经营利润', value: money(totals.operating_profit), sub: `利润率 ${pct(totals.profit_margin, 1)} · 净收入 − 成本`, dot: '#F59E0B' },
  { label: '总订单', value: nf.format(totals.orders), sub: `月均 ${Math.round(totals.orders / 6)} 笔 · +${pct((months[5].orders - months[0].orders) / months[0].orders)} vs 4月`, dot: '#60A5FA' },
  { label: '期间总体转化率', value: pct(totals.conversion_rate), sub: `${nf.format(totals.orders)} 订单 ÷ ${nf.format(totals.sessions)} 访问`, dot: '#A78BFA' },
];
const kpiEls = kpis.map((k, i) => {
  const left = PAD + i * (kpiW + kpiGap);
  return box(
    `<Container color="#101A2B" border="1 #1E2C44" borderRadius="14" padding="16 20">` +
      `<Column crossAxisAlignment="START">` +
        `<Row crossAxisAlignment="CENTER" mainAxisSize="MIN">` +
          `<Container width="8" height="8" borderRadius="4" color="${k.dot}"/>` +
          `<Container width="8"/>` +
          text(k.label, { size: 20, color: '#93A4BC' }) +
        `</Row>` +
        `<Container height="10"/>` +
        text(k.value, { size: 40, color: '#F2F7FF', style: 'BOLD' }) +
        `<Container height="6"/>` +
        text(k.sub, { size: 16, color: '#7E90A8' }) +
      `</Column>` +
    `</Container>`,
    { left, top: kpiTop, width: kpiW, height: kpiH },
  );
});

// ---------- big bar chart ----------
const ticks = [0, 50000, 100000, 150000, 200000];
const tickEls = ticks.map((v) => {
  const y = yBig(v);
  const line = v === 0 ? '' : bigRect(bigPlotLeft, Math.round(y), bigPlotW, 1, '#17253C');
  const label = bigBox(
    `<Container alignment="CENTER_RIGHT">` + text(String(v / 10000), { size: 16, color: '#6F829C' }) + `</Container>`,
    { left: bigX + 8, top: Math.round(y) - 10, width: 48, height: 20 },
  );
  return line + label;
}).join('');
const monthLabelsBig = months.map((m, i) => bigBox(
  text(m.month, { size: 17, color: '#8CA0BA' }),
  { left: Math.round(bigPlotLeft + slot * i + slot / 2 - 50), top: bigBaseline + 8, width: 100 },
)).join('');
const groups = months.map((m, i) => {
  const cx = bigPlotLeft + slot * (i + 0.5);
  const netH = (m.net_revenue / bigMax) * bigPlotH;
  const profH = (m.operating_profit / bigMax) * bigPlotH;
  const netX = cx - barW - barGap / 2;
  const profX = cx + barGap / 2;
  return (
    bigRect(Math.round(netX), Math.round(bigBaseline - netH), barW, Math.round(netH), '#2DD4BF', 'borderRadiusTopLeft="3" borderRadiusTopRight="3"') +
    bigRect(Math.round(profX), Math.round(bigBaseline - profH), barW, Math.round(profH), '#F59E0B', 'borderRadiusTopLeft="3" borderRadiusTopRight="3"')
  );
}).join('');
const legend = (color, label) =>
  `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
    `<Container width="12" height="12" borderRadius="3" color="${color}"/>` +
    `<Container width="7"/>` +
    text(label, { size: 18, color: '#A9B8CC' }) +
  `</Row>`;
const spikeBands = months.map((m, i) => m.refund_rate > normRate + 1e-9
  ? bigRect(bigPlotLeft + slot * i + 8, bigPlotTop, slot - 16, bigPlotH, '#F8717114')
  : '').join('');
const bigCard =
  `<Container color="#101A2B" border="1 #1E2C44" borderRadius="14">` +
    `<Stack alignment="TOP_LEFT">` +
      box(
        `<Row mainAxisAlignment="SPACE_BETWEEN" crossAxisAlignment="CENTER">` +
          text('净收入与经营利润 · 月度', { size: 22, color: '#F2F7FF', style: 'BOLD' }) +
          `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
            legend('#2DD4BF', '净收入') +
            `<Container width="18"/>` +
            legend('#F59E0B', '经营利润') +
          `</Row>` +
        `</Row>`,
        { left: 24, top: 22, width: bigW - 48 },
      ) +
      box(text('单位：万元 · 两系列共用零起点与同一比例', { size: 16, color: '#6F829C' }), { left: 24, top: 54 }) +
      bigRect(bigPlotLeft, bigBaseline, bigPlotW, 1, '#2A3A55') +
      spikeBands + tickEls + groups + monthLabelsBig +
      box(
        `<Container alignment="CENTER_RIGHT">` +
          text(`6 月利润最低 ${money(months[2].operating_profit)} · 8 月退款率 ${pct(months[4].refund_rate, 1)}`, { size: 16, color: '#F87171' }) +
        `</Container>`,
        { left: 24, top: bigBaseline - chartsTop + 34, width: bigW - 48 },
      ) +
    `</Stack>` +
  `</Container>`;

// ---------- sessions mini chart ----------
const sessTicks = [0, 3000, 6000].map((v) => {
  const y = ySess(v);
  const line = v === 0 ? '' : sessRect(sPlotLeft, Math.round(y), sPlotW, 1, '#17253C');
  const label = sessBox(
    `<Container alignment="CENTER_RIGHT">` + text(v === 0 ? '0' : `${v / 1000}k`, { size: 16, color: '#6F829C' }) + `</Container>`,
    { left: rightX + 8, top: Math.round(y) - 9, width: 42, height: 18 },
  );
  return line + label;
}).join('');
const sessBars = months.map((m, i) => {
  const x = Math.round(xSmall(i) - 15);
  const h = Math.round((m.sessions / sessMax) * (sessBaseline - sessPlotTop));
  return sessRect(x, sessBaseline - h, 30, h, '#3B82F6', 'borderRadiusTopLeft="3" borderRadiusTopRight="3"');
}).join('');
const sessLabels = months.map((m, i) => sessBox(
  text(m.month.slice(5) + '月', { size: 16, color: '#8CA0BA' }),
  { left: Math.round(xSmall(i) - 22), top: sessBaseline + 6, width: 44 },
)).join('');
const sessCard =
  `<Container color="#101A2B" border="1 #1E2C44" borderRadius="14">` +
    `<Stack alignment="TOP_LEFT">` +
      box(
        `<Row mainAxisAlignment="SPACE_BETWEEN" crossAxisAlignment="CENTER">` +
          text('访问量', { size: 20, color: '#F2F7FF', style: 'BOLD' }) +
          text('sessions · 次', { size: 16, color: '#6F829C' }) +
        `</Row>`,
        { left: 20, top: 14, width: rightW - 40 },
      ) +
      sessRect(sPlotLeft, sessBaseline, sPlotW, 1, '#2A3A55') +
      sessTicks + sessBars + sessLabels +
    `</Stack>` +
  `</Container>`;

// ---------- conversion mini chart ----------
const convTicks = [10, 11, 12].map((v) => {
  const y = yConv(v);
  const line = convRect(sPlotLeft, Math.round(y), sPlotW, 1, '#17253C');
  const label = convBox(
    `<Container alignment="CENTER_RIGHT">` + text(`${v}%`, { size: 16, color: '#6F829C' }) + `</Container>`,
    { left: rightX + 8, top: Math.round(y) - 9, width: 42, height: 18 },
  );
  return line + label;
}).join('');
const pts = months.map((m, i) => ({ x: xSmall(i), y: yConv(m.conversion_rate * 100), v: m.conversion_rate * 100 }));
const convSegs = pts.slice(1).map((p, i) => {
  const a = pts[i];
  const dx = p.x - a.x, dy = p.y - a.y;
  const len = Math.hypot(dx, dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const mx = (a.x + p.x) / 2, my = (a.y + p.y) / 2;
  return convBox(
    `<Transform matrix="rotate(${angle.toFixed(3)}deg)" alignment="CENTER">` +
      `<Container width="${len.toFixed(1)}" height="2" color="#2DD4BF"/>` +
    `</Transform>`,
    { left: (mx - len / 2).toFixed(1), top: (my - 1).toFixed(1) },
  );
}).join('');
const convDots = pts.map((p) => convRect(Math.round(p.x - 4), Math.round(p.y - 4), 8, 8, '#2DD4BF', 'borderRadius="4" border="2 #0B1220"')).join('');
const convLabels = months.map((m, i) => convBox(
  text(m.month.slice(5) + '月', { size: 16, color: '#8CA0BA' }),
  { left: Math.round(xSmall(i) - 22), top: convBaseline + 6, width: 44 },
)).join('');
const convLast = pts[5];
const convCard =
  `<Container color="#101A2B" border="1 #1E2C44" borderRadius="14">` +
    `<Stack alignment="TOP_LEFT">` +
      box(
        `<Row mainAxisAlignment="SPACE_BETWEEN" crossAxisAlignment="CENTER">` +
          text('转化率', { size: 20, color: '#F2F7FF', style: 'BOLD' }) +
          text('orders ÷ sessions', { size: 16, color: '#6F829C' }) +
        `</Row>`,
        { left: 20, top: 14, width: rightW - 40 },
      ) +
      convTicks + convSegs + convDots + convLabels +
      box(
        `<Container padding="2 6" color="#123B39" borderRadius="5">` + text(pct(convLast.v / 100), { size: 16, color: '#5EEAD4' }) + `</Container>`,
        { left: Math.round(convLast.x - rightX - 34), top: Math.round(convLast.y - convTop) - 50, width: 68 },
      ) +
    `</Stack>` +
  `</Container>`;

// ---------- table ----------
const colW = [200, 360, 300, 360, 252];
const cell = (content, w, align = 'CENTER_LEFT') =>
  `<Container width="${w}" alignment="${align}">${content}</Container>`;
const headerCells = ['月份', '净收入（元）', '退款率', '经营利润（元）', '转化率'];
const tableHeader =
  `<Row>` +
    headerCells.map((h, i) => cell(text(h, { size: 16, color: '#7E90A8', style: 'BOLD' }), colW[i], i === 0 ? 'CENTER_LEFT' : 'CENTER_RIGHT')).join('') +
  `</Row>`;
const tableRows = months.map((m) => {
  const spike = m.refund_rate > normRate + 1e-9;
  return (
    `<Row>` +
      cell(text(m.month, { size: 20, color: '#DCE7F5', style: 'BOLD' }), colW[0]) +
      cell(text(nf.format(m.net_revenue), { size: 20, color: '#DCE7F5' }), colW[1], 'CENTER_RIGHT') +
      cell(text(pct(m.refund_rate), { size: 20, color: spike ? '#F87171' : '#9FB2C8' }), colW[2], 'CENTER_RIGHT') +
      cell(text(nf.format(m.operating_profit), { size: 20, color: '#DCE7F5' }), colW[3], 'CENTER_RIGHT') +
      cell(text(pct(m.conversion_rate), { size: 20, color: '#9FB2C8' }), colW[4], 'CENTER_RIGHT') +
    `</Row>`
  );
});
const tableCard =
  `<Container color="#101A2B" border="1 #1E2C44" borderRadius="14" padding="6 24">` +
    `<Column>` +
      tableHeader +
      tableRows.map((r) => `<Container height="1" color="#16233A"/>` + r).join('') +
    `</Column>` +
  `</Container>`;

// ---------- conclusion ----------
const conclusionText =
  `结论：6 月与 8 月退款率升至 ${pct(months[2].refund_rate, 1)}，其余月份为 ${pct(Math.min(...months.filter((m) => m.refund_rate <= normRate + 1e-9).map((m) => m.refund_rate)), 1)}–${pct(Math.max(...months.filter((m) => m.refund_rate <= normRate + 1e-9).map((m) => m.refund_rate)), 1)}；两次异常合计多退款 ${money(excessRefund)}，使期间利润少增 ${pct(excessVsProfit, 1)}。9 月退款率回落至 ${pct(months[5].refund_rate, 1)}，净收入创新高 ${money(months[5].net_revenue)}。`;
const conclusion =
  `<Container border="1 #22314A" borderLeft="3 SOLID #F59E0B" borderRadius="10" color="#0F1D2F" alignment="CENTER_LEFT" padding="0 20">` +
    text(conclusionText, { size: 20, color: '#DCE7F5' }) +
  `</Container>`;

// ---------- assemble ----------
const dsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${[...header, ...kpiEls,
  box(bigCard, { left: bigX, top: chartsTop, width: bigW, height: bigH }),
  box(sessCard, { left: rightX, top: sessTop, width: rightW, height: sessH }),
  box(convCard, { left: rightX, top: convTop, width: rightW, height: convH }),
  box(tableCard, { left: PAD, top: tableTop, width: CONTENT_W, height: tableH }),
  box(conclusion, { left: PAD, top: conclTop, width: CONTENT_W, height: conclH }),
  box(text('数据：inputs/monthly.csv（唯一业务数据） · 口径：净收入 = 收入 − 退款；经营利润 = 净收入 − 成本；总体转化率 = 总订单 ÷ 总访问', { size: 16, color: '#5E7089' }), { left: PAD, top: 958 }),
].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

mkdirSync(dirname(OUT_DSL), { recursive: true });
writeFileSync(OUT_DSL, dsl);

const computed = {
  schema_version: 1,
  task_id: 'A01',
  path_base: 'output_dir',
  generated_at: new Date().toISOString(),
  source: 'inputs/monthly.csv',
  units: { money: 'CNY yuan', orders: 'count', sessions: 'count', rates: 'fraction (0-1)' },
  months: months.map((m) => ({
    month: m.month,
    orders: m.orders,
    sessions: m.sessions,
    gross_revenue: m.gross_revenue,
    refund_amount: m.refund_amount,
    operating_cost: m.operating_cost,
    net_revenue: m.net_revenue,
    operating_profit: m.operating_profit,
    refund_rate: m.refund_rate,
    conversion_rate: m.conversion_rate,
  })),
  totals,
  axes: [
    {
      chart: 'revenue-vs-profit bars',
      unit: 'CNY yuan (axis labels in 万元)',
      min: 0,
      max: bigMax,
      zero_line_y_px: bigBaseline,
      plot_top_y_px: bigPlotTop,
      plot_height_px: bigPlotH,
      pixels_per_unit: bigPlotH / bigMax,
      mapping: 'y_px = baseline - value * plotH / 210000; both series share the same scale',
      ticks,
    },
    {
      chart: 'sessions mini bars',
      unit: 'sessions',
      min: 0,
      max: sessMax,
      zero_line_y_px: sessBaseline,
      plot_top_y_px: sessPlotTop,
      plot_height_px: sessBaseline - sessPlotTop,
      pixels_per_unit: (sessBaseline - sessPlotTop) / sessMax,
      mapping: 'y_px = baseline - sessions * plotH / 6000',
      ticks: [0, 3000, 6000],
    },
    {
      chart: 'conversion mini line',
      unit: 'percent',
      min: convMin,
      max: convMax,
      zero_line_y_px: null,
      plot_top_y_px: convPlotTop,
      plot_height_px: convBaseline - convPlotTop,
      pixels_per_unit: (convBaseline - convPlotTop) / (convMax - convMin),
      mapping: 'y_px = baseline - (pct - 10) * plotH / 2.5',
      ticks: [10, 11, 12],
    },
  ],
  conclusion: {
    text: conclusionText,
    references: [
      { field: 'months[4].refund_rate (2026-08)', value: months[4].refund_rate },
      { field: 'months[2].refund_rate (2026-06)', value: months[2].refund_rate },
      { field: 'excess_refund_vs_5pct_norm', value: excessRefund },
      { field: 'operating_profit', value: totals.operating_profit },
      { field: 'profit_if_norm_refunds', value: profitAtNorm },
      { field: 'excess_vs_actual_profit', value: excessVsProfit },
      { field: 'months[5].net_revenue (2026-09)', value: months[5].net_revenue },
      { field: 'months[5].refund_rate (2026-09)', value: months[5].refund_rate },
    ],
  },
};
writeFileSync(OUT_JSON, JSON.stringify(computed, null, 2));
console.log(`wrote ${OUT_DSL} (${dsl.length} chars) and ${OUT_JSON}`);
console.log(`totals: net=${totals.net_revenue} profit=${totals.operating_profit} orders=${totals.orders} conv=${totals.conversion_rate}`);
