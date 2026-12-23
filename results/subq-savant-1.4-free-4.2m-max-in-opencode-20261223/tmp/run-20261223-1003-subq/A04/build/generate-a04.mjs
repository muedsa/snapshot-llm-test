// A04 generator: conversion paradox infographic 1600x1000 + analysis.json.
// Run from suite root: node tmp/<run_id>/A04/build/generate-a04.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A04/build`;
const OUT_DSL = `${DIR}/conversion-story-${version}.snapshot`;
const OUT_JSON = `${DIR}/analysis-${version}.json`;

const csv = readFileSync('tasks/A04-conversion-paradox/inputs/conversion.csv', 'utf8').trim().split(/\r?\n/);
const head = csv[0].split(',');
const rows = csv.slice(1).map((l) => {
  const c = l.split(',');
  const o = {};
  head.forEach((k, i) => (o[k] = k === 'visits' || k === 'conversions' ? Number(c[i]) : c[i]));
  o.rate = o.conversions / o.visits;
  return o;
});
const PERIODS = ['前期', '后期'];
const CHANNELS = ['直接访问', '推广访问'];
const CH_COLOR = { 直接访问: '#2DD4BF', 推广访问: '#F59E0B' };
const byKey = {};
for (const r of rows) byKey[`${r.period}|${r.channel}`] = r;
const totals = {};
for (const p of PERIODS) {
  const rs = rows.filter((r) => r.period === p);
  const conv = rs.reduce((a, r) => a + r.conversions, 0);
  const vis = rs.reduce((a, r) => a + r.visits, 0);
  totals[p] = { conversions: conv, visits: vis, rate: conv / vis, mix: Object.fromEntries(rs.map((r) => [r.channel, r.visits / vis])) };
}

const nf = new Intl.NumberFormat('en-US');
const pct = (v, d = 2) => `${(v * 100).toFixed(d)}%`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = (s) => esc(s).replace(/"/g, '&quot;');
const FONT = 'Inter, Noto Sans CJK SC';
function text(content, { size = 22, color = '#E6EDF7', style = null, spacing = null, extra = '' } = {}) {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${escA(FONT)}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  if (extra) a.push(extra);
  return `<Text ${a.join(' ')}>${esc(content)}</Text>`;
}
function box(children, { left, top, right, width, height } = {}) {
  const a = [];
  if (left != null) a.push(`left="${left}"`);
  if (top != null) a.push(`top="${top}"`);
  if (right != null) a.push(`right="${right}"`);
  if (width != null) a.push(`width="${width}"`);
  if (height != null) a.push(`height="${height}"`);
  return `<Positioned ${a.join(' ')}>${children}</Positioned>`;
}
function rect(left, top, width, height, color, extra = '') {
  return box(`<Container color="${color}" ${extra}/>`, { left, top, width, height });
}

const W = 1600, H = 1000, PAD = 40;
const cardW = (W - PAD * 2 - 48) / 3; // 490.666...
const cardX = (i) => PAD + i * (cardW + 24);
const cardTop = 148, cardH = 420;

// ---------- header ----------
const header = [
  box(text('转化变化，为什么不能只看平均？', { size: 40, color: '#F2F7FF', style: 'BOLD' }), { left: PAD, top: 32 }),
  box(text('前期 vs 后期 · 直接访问 / 推广访问 · 单位：访问次数与成交数', { size: 22, color: '#93A4BC' }), { left: PAD, top: 84 }),
  box(text('数据：conversion.csv（4 行原始计数）', { size: 18, color: '#6F829C' }), { right: PAD, top: 42 }),
];

// ---------- panel 1: grouped rates ----------
const p1x = cardX(0);
const plotL = 78, plotR = cardW - 24;
const plotW = plotR - plotL;
const plotT = 120, plotB = 330;
const plotH = plotB - plotT;
const yRate = (v) => plotB - (v / 1) * plotH;
const ticks1 = [0, 0.25, 0.5, 0.75, 1].map((v) => {
  const y = yRate(v);
  return (v === 0 ? '' : rect(plotL, Math.round(y), plotW, 1, '#17253C')) +
    box(`<Container alignment="CENTER_RIGHT">${text(pct(v, 0), { size: 18, color: '#6F829C' })}</Container>`, { left: 8, top: Math.round(y) - 10, width: 56, height: 20 });
}).join('');
const groupSlot = plotW / 2;
const barW = 56;
const rateBars = CHANNELS.map((ch, g) => {
  const cx = plotL + groupSlot * (g + 0.5);
  const bars = PERIODS.map((p, k) => {
    const r = byKey[`${p}|${ch}`];
    const h = Math.round(r.rate * plotH);
    const x = Math.round(cx - barW - 6 + k * (barW + 12));
    const solid = k === 1;
    return rect(x, plotB - h, barW, h, solid ? CH_COLOR[ch] : `${CH_COLOR[ch]}66`, solid ? 'borderRadiusTopLeft="4" borderRadiusTopRight="4"' : `borderRadiusTopLeft="4" borderRadiusTopRight="4" border="2 SOLID ${CH_COLOR[ch]}"`) +
      box(text(pct(r.rate), { size: 18, color: solid ? '#F2F7FF' : '#A9B8CC' }), { left: x - 14, top: plotB - h - 26, width: barW + 28 }) +
      box(`<Container alignment="CENTER">${text(k === 0 ? '前期' : '后期', { size: 18, color: '#8CA0BA' })}</Container>`, { left: x, top: plotB + 8, width: barW }) +
      box(`<Container alignment="CENTER">${text(nf.format(r.conversions), { size: 16, color: '#6F829C' })}</Container>`, { left: x, top: plotB + 30, width: barW });
  }).join('');
  return bars + box(`<Container alignment="CENTER">${text(ch, { size: 20, color: CH_COLOR[ch], style: 'BOLD' })}</Container>`, { left: Math.round(cx - groupSlot / 2), top: plotB + 54, width: Math.round(groupSlot) });
}).join('');
const panel1 = box(
  `<Container color="#101A2B" border="1 #1E2C44" borderRadius="16">` +
    `<Stack alignment="TOP_LEFT">` +
      box(text('① 渠道转化率 · 同一 0–100% 尺度', { size: 24, color: '#F2F7FF', style: 'BOLD' }), { left: 20, top: 16 }) +
      box(text('每根柱上方为成交 ÷ 访问；浅色描边=前期，实心=后期', { size: 18, color: '#7E90A8' }), { left: 20, top: 52 }) +
      ticks1 + rateBars +
    `</Stack>` +
  `</Container>`,
  { left: p1x, top: cardTop, width: cardW, height: cardH },
);

// ---------- panel 2: visit composition ----------
const p2x = cardX(1);
const compW = 420;
const compBar = (p, y) => {
  const t = totals[p];
  const segs = CHANNELS.map((ch) => {
    const v = byKey[`${p}|${ch}`].visits;
    const w = Math.round((v / t.visits) * compW);
    return { ch, v, w, share: v / t.visits };
  });
  let x = 20;
  const children = segs.map((s, i) => {
    const w = i === segs.length - 1 ? 20 + compW - x : s.w;
    const el = rect(x, y, w, 72, CH_COLOR[s.ch], i === 0 ? 'borderRadiusTopLeft="10" borderRadiusBottomLeft="10"' : 'borderRadiusTopRight="10" borderRadiusBottomRight="10"');
    const label = w >= 60
      ? box(`<Container alignment="CENTER">${text(`${s.share >= 0.99 ? '' : ''}${pct(s.share, 0)}`, { size: 20, color: '#0B1220', style: 'BOLD' })}</Container>`, { left: x + 4, top: y + 24, width: w - 8 })
      : '';
    x += w;
    return el + label;
  }).join('');
  return box(text(`${p} · 总访问 ${nf.format(t.visits)}`, { size: 20, color: '#DCE7F5', style: 'BOLD' }), { left: 20, top: y - 28 }) + children;
};
const panel2 = box(
  `<Container color="#101A2B" border="1 #1E2C44" borderRadius="16">` +
    `<Stack alignment="TOP_LEFT">` +
      box(text('② 两期访问构成 · 每期等长', { size: 24, color: '#F2F7FF', style: 'BOLD' }), { left: 20, top: 16 }) +
      box(text('两期各 10,000 次访问；分段宽度=该渠道访问占比', { size: 18, color: '#7E90A8' }), { left: 20, top: 52 }) +
      box(`<Container color="#F59E0B12" border="1 #F59E0B33" borderRadius="10" alignment="CENTER" padding="6 12">${text('直接访问占比 80% → 20%，结构反转', { size: 18, color: '#FCD34D' })}</Container>`, { left: 20, top: 88, width: compW, height: 44 }) +
      compBar('前期', 180) +
      compBar('后期', 320) +
    `</Stack>` +
  `</Container>`,
  { left: p2x, top: cardTop, width: cardW, height: cardH },
);

// ---------- panel 3: overall ----------
const p3x = cardX(2);
const avgRate = (p) => (byKey[`${p}|直接访问`].rate + byKey[`${p}|推广访问`].rate) / 2;
const panel3 = box(
  `<Container color="#101A2B" border="1 #1E2C44" borderRadius="16">` +
    `<Stack alignment="TOP_LEFT">` +
      box(text('③ 总体转化率 · 加权对照', { size: 24, color: '#F2F7FF', style: 'BOLD' }), { left: 20, top: 16 }) +
      box(text('总体 = 成交总数 ÷ 访问总数', { size: 18, color: '#7E90A8' }), { left: 20, top: 52 }) +
      box(
        `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
          text(pct(totals['前期'].rate), { size: 44, color: '#F2F7FF', style: 'BOLD' }) +
          `<Container width="10"/>` +
          text('→', { size: 36, color: '#8CA0BA' }) +
          `<Container width="10"/>` +
          text(pct(totals['后期'].rate), { size: 44, color: '#F87171', style: 'BOLD' }) +
        `</Row>`,
        { left: 20, top: 92, width: cardW - 40 },
      ) +
      box(text(`−9.40 个百分点 · 成交减少 940 / 访问同为 10,000`, { size: 18, color: '#F87171' }), { left: 20, top: 148 }) +
      box(
        `<Column crossAxisAlignment="START">` +
          text(`前期 2,600 ÷ 10,000 = ${pct(0.26)}`, { size: 18, color: '#A9B8CC' }) +
          `<Container height="6"/>` +
          text(`后期 1,660 ÷ 10,000 = ${pct(0.166)}`, { size: 18, color: '#A9B8CC' }) +
        `</Column>`,
        { left: 20, top: 180 },
      ) +
      box(
        `<Container color="#F59E0B12" border="1 #F59E0B33" borderRadius="10" padding="10 12">` +
          `<Column crossAxisAlignment="START">` +
            text('若简单平均渠道比例：', { size: 18, color: '#FCD34D' }) +
            `<Container height="4"/>` +
            text(`${pct(avgRate('前期'))} → ${pct(avgRate('后期'))} ↑ 方向相反`, { size: 20, color: '#FCD34D', style: 'BOLD' }) +
            `<Container height="4"/>` +
            text('平均比例会被访问结构误导', { size: 18, color: '#D6B36A' }) +
          `</Column>` +
        `</Container>`,
        { left: 20, top: 238, width: cardW - 40 },
      ) +
      box(
        `<Container alignment="CENTER" color="#123B39" borderRadius="8">${text('正确口径：总成交 ÷ 总访问', { size: 18, color: '#5EEAD4' })}</Container>`,
        { left: 20, top: 350, width: cardW - 40, height: 44 },
      ) +
    `</Stack>` +
  `</Container>`,
  { left: p3x, top: cardTop, width: cardW, height: cardH },
);

// ---------- table ----------
const tableRows = [
  ...PERIODS.map((p) => ({ label: p, sub: null, ...totals[p], isTotal: true })),
];
const rowData = [];
for (const p of PERIODS) for (const ch of CHANNELS) {
  const r = byKey[`${p}|${ch}`];
  rowData.push({ period: p, channel: ch, visits: r.visits, conversions: r.conversions, rate: r.rate, total: false });
}
const tableAll = [
  ...rowData,
  ...PERIODS.map((p) => ({ period: p, channel: '合计', visits: totals[p].visits, conversions: totals[p].conversions, rate: totals[p].rate, total: true })),
];
const colW = [180, 260, 300, 300, 432];
const cell = (content, w, align = 'CENTER_LEFT') => `<Container width="${w}" alignment="${align}">${content}</Container>`;
const tHeader = `<Row>` +
  ['期', '渠道', '访问', '成交', '转化率（成交 ÷ 访问）'].map((h, i) => cell(text(h, { size: 18, color: '#7E90A8', style: 'BOLD' }), colW[i], i >= 2 ? 'CENTER_RIGHT' : 'CENTER_LEFT')).join('') +
  `</Row>`;
const tRows = tableAll.map((r) => {
  const color = r.total ? '#F2F7FF' : '#DCE7F5';
  const dot = r.total ? '' : `<Container width="8" height="8" borderRadius="4" color="${CH_COLOR[r.channel]}"/><Container width="8"/>`;
  return `<Row>` +
    cell(text(r.period, { size: 22, color, style: r.total ? 'BOLD' : null }), colW[0]) +
    cell(`<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">${dot}${text(r.channel, { size: 22, color, style: r.total ? 'BOLD' : null })}</Row>`, colW[1]) +
    cell(text(nf.format(r.visits), { size: 22, color }), colW[2], 'CENTER_RIGHT') +
    cell(text(nf.format(r.conversions), { size: 22, color }), colW[3], 'CENTER_RIGHT') +
    cell(text(pct(r.rate), { size: 22, color: r.total ? '#F2F7FF' : '#A9B8CC', style: r.total ? 'BOLD' : null }), colW[4], 'CENTER_RIGHT') +
  `</Row>`;
});
const table = box(
  `<Container color="#101A2B" border="1 #1E2C44" borderRadius="14" padding="8 24">` +
    `<Column>` +
      tHeader +
      tRows.map((r) => `<Container height="1" color="#16233A"/>` + r).join('') +
    `</Column>` +
  `</Container>`,
  { left: PAD, top: 588, width: W - PAD * 2, height: 220 },
);

// ---------- conclusion ----------
const conclusion = box(
  `<Container border="1 #22314A" borderLeft="3 SOLID #2DD4BF" borderRadius="10" color="#0F1D2F" padding="12 20">` +
    `<Column crossAxisAlignment="START">` +
      text('主结论：两个渠道的转化率都上升（30.00%→35.00%，10.00%→12.00%），总体却从 26.00% 降到 16.60%——因为高转化的直接访问占比由 80% 降到 20%。', { size: 22, color: '#DCE7F5' }) +
      `<Container height="6"/>` +
      text('限制：这些计数只能说明访问结构与总体率同时变化，不能证明结构变化导致了转化率变化，也不能排除渠道质量、用户构成等混杂因素。', { size: 22, color: '#FCD34D' }) +
    `</Column>` +
  `</Container>`,
  { left: PAD, top: 828, width: W - PAD * 2, height: 128 },
);

const dsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${[...header, panel1, panel2, panel3, table, conclusion,
  box(text('分母/分子均可从上表核对 · 率图与构成图使用同一渠道配色', { size: 18, color: '#5E7089' }), { left: PAD, top: 966 }),
].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

mkdirSync(dirname(OUT_DSL), { recursive: true });
writeFileSync(OUT_DSL, dsl);
const analysis = {
  schema_version: 1,
  task_id: 'A04',
  path_base: 'output_dir',
  generated_at: new Date().toISOString(),
  source: 'inputs/conversion.csv',
  groups: rows.map((r) => ({ period: r.period, channel: r.channel, conversions: r.conversions, visits: r.visits, exact_fraction: `${r.conversions}/${r.visits}`, rate: r.rate, displayed: pct(r.rate) })),
  periods: PERIODS.map((p) => ({
    period: p,
    conversions: totals[p].conversions,
    visits: totals[p].visits,
    overall_rate: totals[p].rate,
    displayed: pct(totals[p].rate),
    weighted_formula: `(${CHANNELS.map((ch) => `${byKey[`${p}|${ch}`].visits} × ${byKey[`${p}|${ch}`].rate.toFixed(6)}`).join(' + ')}) / ${totals[p].visits} = ${totals[p].rate.toFixed(6)}`,
    mix: Object.fromEntries(CHANNELS.map((ch) => [ch, { visits: byKey[`${p}|${ch}`].visits, share: byKey[`${p}|${ch}`].visits / totals[p].visits, displayed: pct(byKey[`${p}|${ch}`].visits / totals[p].visits) }])),
    simple_channel_average: avgRate(p),
  })),
  axes: [
    { chart: 'channel rate bars', unit: 'percent', min: 0, max: 1, mapping: `panel-local (panel origin x=40, y=148): y_px = ${plotB} - rate * ${plotH}`, ticks: [0, 0.25, 0.5, 0.75, 1] },
    { chart: 'visit composition', unit: 'visits', min: 0, max: 1, mapping: `panel-local x starts at 20; segment_width_px = share * ${compW}; both periods drawn at the same ${compW}px length; canvas bar left = ${p2x + 20}`, bar_box_x: p2x + 20 },
    { chart: 'overall comparison', unit: 'percent', min: 0, max: 1, mapping: 'text values only; no scale distortion' },
  ],
  conclusions: [
    {
      claim: '两个渠道的转化率都上升，但总体转化率下降，因为高转化渠道的访问占比下降。',
      referenced_values: {
        direct_before: byKey['前期|直接访问'].rate,
        direct_after: byKey['后期|直接访问'].rate,
        promo_before: byKey['前期|推广访问'].rate,
        promo_after: byKey['后期|推广访问'].rate,
        overall_before: totals['前期'].rate,
        overall_after: totals['后期'].rate,
        direct_share_before: totals['前期'].mix['直接访问'],
        direct_share_after: totals['后期'].mix['直接访问'],
        simple_average_before: avgRate('前期'),
        simple_average_after: avgRate('后期'),
      },
      limitation: '该数据只能说明访问结构与总体率同时变化，不能证明结构变化导致转化率变化，也不能排除渠道质量、用户构成等混杂因素。',
    },
  ],
};
writeFileSync(OUT_JSON, JSON.stringify(analysis, null, 2));
console.log(`wrote ${OUT_DSL}, ${OUT_JSON}`);
console.log(`overall ${pct(totals['前期'].rate)} -> ${pct(totals['后期'].rate)}; avg ${pct(avgRate('前期'))} -> ${pct(avgRate('后期'))}`);
