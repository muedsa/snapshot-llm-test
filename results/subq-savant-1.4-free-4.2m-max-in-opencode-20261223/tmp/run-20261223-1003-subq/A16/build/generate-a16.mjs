// A16 generator: corrected 1280x900 quarterly report + corrected-data.json.
// Run from suite root: node tmp/<run_id>/A16/build/generate-a16.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A16/build`;
const OUT_DSL = `${DIR}/corrected-report-${version}.snapshot`;
const OUT_JSON = `${DIR}/corrected-data-${version}.json`;

const csv = readFileSync('tasks/A16-visual-data-forensics/inputs/source.csv', 'utf8').trim().split(/\r?\n/);
const rows = csv.slice(1).map((l) => { const [q, r, c] = l.split(','); return { quarter: q, revenue: Number(r), cost: Number(c), profit: Number(r) - Number(c) }; });
for (const r of rows) r.margin = r.profit / r.revenue;
const total = { revenue: rows.reduce((a, r) => a + r.revenue, 0), cost: rows.reduce((a, r) => a + r.cost, 0), profit: rows.reduce((a, r) => a + r.profit, 0) };
const bestProfit = rows.reduce((a, b) => (b.profit > a.profit ? b : a));
const bestMargin = rows.reduce((a, b) => (b.margin > a.margin ? b : a));

// ---------- helpers ----------
const FONT = 'Inter, Noto Sans CJK SC';
const esc = (s) => { const str = String(s); return /[<>&]/.test(str) ? `<![CDATA[${str.replace(/]]>/g, ']]]]><![CDATA[>')}]]>` : str; };
const text = (content, { size = 22, color = '#F2F7FF', style = null, spacing = null } = {}) => {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${FONT}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  return `<Text ${a.join(' ')}>${esc(content)}</Text>`;
};
const box = (children, { left, top, right, width, height } = {}) => {
  const a = [];
  if (left != null) a.push(`left="${left}"`);
  if (top != null) a.push(`top="${top}"`);
  if (right != null) a.push(`right="${right}"`);
  if (width != null) a.push(`width="${width}"`);
  if (height != null) a.push(`height="${height}"`);
  return `<Positioned ${a.join(' ')}>${children}</Positioned>`;
};
const rect = (left, top, width, height, color, extra = '') => box(`<Container color="${color}" ${extra}/>`, { left, top, width, height });

const W = 1280, H = 900, PAD = 40;
const els = [];
els.push(rect(0, 0, W, H, '#0B1220'));
// header
els.push(box(text(`季度复盘：${bestProfit.quarter} 利润 ${bestProfit.profit} 万元、利润率 ${(bestProfit.margin * 100).toFixed(0)}%，全年最高`, { size: 30, color: '#F2F7FF', style: 'BOLD' }), { left: PAD, top: 30, width: W - 2 * PAD }));
els.push(box(text(`全年收入 ${total.revenue} · 成本 ${total.cost} · 利润 ${total.profit} 万元 · 单位：万元 · 利润 = 收入 − 成本`, { size: 20, color: '#93A4BC' }), { left: PAD, top: 74, width: W - 2 * PAD }));

// chart card
const CH = { l: PAD, t: 116, r: W - PAD, b: 596 };
els.push(box(`<Container color="#0F1A2B" border="1 #22314A" borderRadius="14"/>`, { left: CH.l, top: CH.t, width: CH.r - CH.l, height: CH.b - CH.t }));
els.push(box(text('四季收入与成本', { size: 24, color: '#F2F7FF', style: 'BOLD' }), { left: 64, top: 136 }));
els.push(box(text('单位：万元 · 两系列共用零起点与同一比例', { size: 18, color: '#7E90A8' }), { left: 64, top: 168 }));
els.push(box(
  `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
    `<Container width="14" height="14" borderRadius="3" color="#2DD4BF"/><Container width="7"/>${text('收入', { size: 18, color: '#A9B8CC' })}<Container width="22"/>` +
    `<Container width="14" height="14" borderRadius="3" color="#F59E0B"/><Container width="7"/>${text('成本', { size: 18, color: '#A9B8CC' })}` +
  `</Row>`,
  { left: 1010, top: 142 },
));
const PL = 130, PR = 1200, PT = 210, PB = 530;
const MAXV = 200, PXU = (PB - PT) / MAXV;
const yv = (v) => PB - v * PXU;
const ticks = [0, 40, 80, 120, 160, 200];
els.push(ticks.map((tv) => {
  const y = Math.round(yv(tv));
  return (tv === 0 ? rect(PL, y - 1, PR - PL, 2, '#8CA0BA') : rect(PL, y, PR - PL, 1, '#1B2941')) +
    box(`<Container alignment="CENTER_RIGHT">${text(String(tv), { size: 18, color: '#6F829C' })}</Container>`, { left: 84, top: y - 10, width: 38, height: 20 });
}).join(''));
const slot = (PR - PL) / 4;
const barW = 72;
const barPos = [];
rows.forEach((r, i) => {
  const cx = PL + slot * (i + 0.5);
  const rx = cx - barW - 6, cx2 = cx + 6;
  barPos.push({ quarter: r.quarter, revenue: [rx, Math.round(yv(r.revenue)), barW, Math.round(r.revenue * PXU)], cost: [cx2, Math.round(yv(r.cost)), barW, Math.round(r.cost * PXU)] });
  els.push(rect(rx, Math.round(yv(r.revenue)), barW, Math.round(r.revenue * PXU), '#2DD4BF', 'borderRadiusTopLeft="4" borderRadiusTopRight="4"'));
  els.push(rect(cx2, Math.round(yv(r.cost)), barW, Math.round(r.cost * PXU), '#F59E0B', 'borderRadiusTopLeft="4" borderRadiusTopRight="4"'));
  els.push(box(`<Container alignment="CENTER">${text(String(r.revenue), { size: 18, color: '#5EEAD4', style: 'BOLD' })}</Container>`, { left: rx, top: Math.round(yv(r.revenue)) - 26, width: barW }));
  els.push(box(`<Container alignment="CENTER">${text(String(r.cost), { size: 18, color: '#FCD34D', style: 'BOLD' })}</Container>`, { left: cx2, top: Math.round(yv(r.cost)) - 26, width: barW }));
  els.push(box(`<Container alignment="CENTER">${text(r.quarter, { size: 22, color: '#DCE7F5', style: 'BOLD' })}</Container>`, { left: Math.round(cx - slot / 2), top: PB + 10, width: Math.round(slot) }));
});

// profit cards
const PTOP = 626, PH = 132, PW = (W - 2 * PAD - 3 * 16) / 4;
rows.forEach((r, i) => {
  const x = PAD + i * (PW + 16);
  const focus = r.quarter === bestProfit.quarter;
  els.push(rect(x, PTOP, PW, PH, '#0F1A2B', `border="${focus ? 2 : 1} ${focus ? '#2DD4BF' : '#22314A'}" borderRadius="14"`));
  els.push(box(text(`${r.quarter} · 利润明细`, { size: 18, color: '#93A4BC', style: 'BOLD' }), { left: x + 20, top: PTOP + 14 }));
  els.push(box(text(`${r.profit} 万元`, { size: 32, color: focus ? '#5EEAD4' : '#F2F7FF', style: 'BOLD' }), { left: x + 20, top: PTOP + 40 }));
  els.push(box(text(`收入 ${r.revenue} − 成本 ${r.cost}`, { size: 18, color: '#7E90A8' }), { left: x + 20, top: PTOP + 82 }));
  els.push(box(text(`利润率 ${(r.margin * 100).toFixed(1)}%`, { size: 18, color: focus ? '#5EEAD4' : '#7E90A8' }), { left: x + 20, top: PTOP + 106 }));
});

// insight strip
const q3 = rows.find((r) => r.quarter === 'Q3'), q2 = rows.find((r) => r.quarter === 'Q2');
els.push(box(
  `<Container color="#0F1D2F" border="1 #22314A" borderLeft="3 SOLID #2DD4BF" borderRadius="10" padding="12 20">` +
    `<Column crossAxisAlignment="START">` +
      text(`重点季度：${bestProfit.quarter}（利润 ${bestProfit.profit} 万元、利润率 ${(bestProfit.margin * 100).toFixed(1)}%、收入 ${bestProfit.revenue} 万元，均为全年最高）`, { size: 22, color: '#DCE7F5', style: 'BOLD' }) +
      `<Container height="5"/>` +
      text(`Q3 收入环比 Q2 ${q3.revenue - q2.revenue} 万元，但成本 ${q3.cost - q2.cost} 万元，利润由 ${q2.profit} 升至 ${q3.profit} 万元；不能只看收入方向。`, { size: 20, color: '#93A4BC' }) +
    `</Column>` +
  `</Container>`,
  { left: PAD, top: 782, width: W - 2 * PAD, height: 78 },
));
els.push(box(text('数据：source.csv（唯一可信原始数据）· 修正图仅使用该数据 · 无外部图像', { size: 18, color: '#5E7089' }), { left: PAD, top: 872 }));

const dsl = `<Snapshot type="png" background="#0B1220">\n  <SizedBox width="${W}" height="${H}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
mkdirSync(DIR, { recursive: true });
writeFileSync(OUT_DSL, dsl);
const data = {
  schema_version: 1, task_id: 'A16', path_base: 'output_dir', generated_at: new Date().toISOString(),
  source: 'inputs/source.csv', unit: '万元',
  quarters: rows.map((r) => ({ quarter: r.quarter, revenue_wan: r.revenue, cost_wan: r.cost, profit_wan: r.profit, margin: r.margin })),
  totals: total,
  axes: {
    chart: 'grouped bars, revenue and cost', common_zero: true, zero_baseline_y_px: PB, max_value: MAXV, pixels_per_wan: PXU,
    ticks, tick_y_px: Object.fromEntries(ticks.map((t) => [t, Math.round(yv(t))])),
    bar_positions: barPos,
    mapping: `y_px = ${PB} - value * ${PXU.toFixed(4)}; both series share it`,
  },
  conclusion: {
    text: `${bestProfit.quarter} has the highest profit (${bestProfit.profit}), the highest margin (${(bestProfit.margin * 100).toFixed(1)}%) and the highest revenue (${bestProfit.revenue}); Q3 revenue fell but cost fell more, so profit rose.`,
    focus_quarter: bestProfit.quarter,
    references: { profit: bestProfit.profit, margin: bestProfit.margin, revenue: bestProfit.revenue, q3_revenue_delta: q3.revenue - q2.revenue, q3_cost_delta: q3.cost - q2.cost, q3_profit: q3.profit, q2_profit: q2.profit },
  },
};
writeFileSync(OUT_JSON, JSON.stringify(data, null, 2));
console.log(`wrote ${OUT_DSL}, ${OUT_JSON}`);
console.log(rows.map((r) => `${r.quarter} rev ${r.revenue} cost ${r.cost} profit ${r.profit} margin ${(r.margin * 100).toFixed(1)}%`).join(' | '));
