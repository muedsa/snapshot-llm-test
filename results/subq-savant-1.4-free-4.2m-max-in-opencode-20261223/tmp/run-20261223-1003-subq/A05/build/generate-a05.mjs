// A05 generator: 1440x1000 three-panel sensor report + normalized-data.json.
// Run from suite root: node tmp/<run_id>/A05/build/generate-a05.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A05/build`;
const OUT_DSL = `${DIR}/sensor-report-${version}.snapshot`;
const OUT_JSON = `${DIR}/normalized-data-${version}.json`;

const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const csv = readFileSync('tasks/A05-irregular-sensors/inputs/readings.csv', 'utf8').trim().split(/\r?\n/);
const head = csv[0].split(',');
const samples = csv.slice(1).map((line, i) => {
  const c = line.split(',');
  const o = { id: `T${String(i + 1).padStart(2, '0')}`, time: c[0], minute_offset: toMin(c[0]) - toMin('08:00') };
  head.slice(1).forEach((k, j) => (o[k] = c[j + 1] === '' ? null : Number(c[j + 1])));
  return o;
});
const METRICS = [
  { key: 'temperature_c', label: '温度', unit: '°C', color: '#F472B6', domain: [18, 24], ticks: [18, 20, 22, 24], digits: 1 },
  { key: 'humidity_pct', label: '相对湿度', unit: '%', color: '#60A5FA', domain: [32, 42], ticks: [32, 34, 36, 38, 40, 42], digits: 0 },
  { key: 'pressure_kpa', label: '压差', unit: 'kPa', color: '#2DD4BF', domain: [-1.2, 1.6], ticks: [-1, 0, 1], digits: 1 },
];
const stats = Object.fromEntries(METRICS.map((m) => {
  const vals = samples.map((s) => s[m.key]).filter((v) => v != null);
  return [m.key, { unit: m.unit, valid_count: vals.length, total_count: samples.length, observed_min: Math.min(...vals), observed_max: Math.max(...vals) }];
}));
const segments = Object.fromEntries(METRICS.map((m) => {
  const segs = [];
  for (let i = 1; i < samples.length; i++) {
    if (samples[i - 1][m.key] != null && samples[i][m.key] != null) segs.push([samples[i - 1].id, samples[i].id]);
  }
  return [m.key, segs];
}));
const missing = Object.fromEntries(METRICS.map((m) => [m.key, samples.filter((s) => s[m.key] == null).map((s) => s.id)]));
const negativeSamples = samples.filter((s) => s.pressure_kpa != null && s.pressure_kpa < 0 && s.minute_offset >= 100 && s.minute_offset <= 170);

const nf = new Intl.NumberFormat('en-US');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = (s) => esc(s).replace(/"/g, '&quot;');
const FONT = 'Inter, Noto Sans CJK SC';
function text(content, { size = 20, color = '#E6EDF7', style = null, spacing = null, extra = '' } = {}) {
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

const W = 1440, H = 1000, PAD = 32;
const CARD_X = PAD, CARD_W = W - PAD * 2;
const PLOT_L = 160, PLOT_R = W - 50;
const MIN_START = 0, MIN_END = 270;
const xMin = (m) => PLOT_L + (m / (MIN_END - MIN_START)) * (PLOT_R - PLOT_L);
const PANEL_TOP0 = 118, PANEL_H = 180, PANEL_GAP = 8;
const panelTop = (i) => PANEL_TOP0 + i * (PANEL_H + PANEL_GAP);
const PLOT_T_OFF = 46, PLOT_B_OFF = 150;
const plotT = (i) => panelTop(i) + PLOT_T_OFF;
const plotB = (i) => panelTop(i) + PLOT_B_OFF;
const plotH = PLOT_B_OFF - PLOT_T_OFF;
const yOf = (v, m, i) => plotB(i) - ((v - m.domain[0]) / (m.domain[1] - m.domain[0])) * plotH;

// shared hour grid + labels
const HOURS = [8, 9, 10, 11, 12];
const hourXs = HOURS.map((h) => xMin((h - 8) * 60));

const panels = METRICS.map((m, i) => {
  const top = panelTop(i);
  const grid = hourXs.map((x) => rect(x, PLOT_T_OFF, 1, plotH, '#1B2941')).join('');
  const ticks = m.ticks.map((v) => {
    const y = yOf(v, m, i) - top;
    const isZero = m.key === 'pressure_kpa' && v === 0;
    return rect(PLOT_L, Math.round(y), PLOT_R - PLOT_L, isZero ? 2 : 1, isZero ? '#F2F7FF55' : '#17253C') +
      box(`<Container alignment="CENTER_RIGHT">${text(m.digits ? v.toFixed(m.digits) : String(v), { size: 18, color: isZero ? '#F2F7FF' : '#6F829C' })}</Container>`, { left: 8, top: Math.round(y) - 10, width: 140, height: 20 });
  }).join('');
  // segments
  const segs = segments[m.key].map(([a, b]) => {
    const sa = samples.find((s) => s.id === a), sb = samples.find((s) => s.id === b);
    const x1 = xMin(sa.minute_offset), y1 = yOf(sa[m.key], m, i) - top;
    const x2 = xMin(sb.minute_offset), y2 = yOf(sb[m.key], m, i) - top;
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return box(
      `<Transform matrix="rotate(${ang.toFixed(3)}deg)" alignment="CENTER"><Container width="${len.toFixed(1)}" height="3" color="${m.color}"/></Transform>`,
      { left: ((x1 + x2) / 2 - len / 2).toFixed(1), top: ((y1 + y2) / 2 - 1.5).toFixed(1) },
    );
  }).join('');
  // dots
  const dots = samples.filter((s) => s[m.key] != null).map((s) => {
    const x = xMin(s.minute_offset), y = yOf(s[m.key], m, i) - top;
    return rect(Math.round(x - 5), Math.round(y - 5), 10, 10, m.color, 'borderRadius="5" border="2 #0F1A2B"');
  }).join('');
  // missing markers
  const miss = missing[m.key].map((id) => {
    const s = samples.find((q) => q.id === id);
    const x = xMin(s.minute_offset);
    return rect(Math.round(x), PLOT_T_OFF, 1, plotH, '#F8717133') +
      box(text('×', { size: 20, color: '#F87171', style: 'BOLD' }), { left: Math.round(x - 7), top: PLOT_B_OFF - 28, width: 20 });
  }).join('');
  // pressure negative band
  const negBand = m.key === 'pressure_kpa'
    ? rect(Math.round(xMin(100)), PLOT_T_OFF, Math.round(xMin(170) - xMin(100)), plotH, '#F8717110', 'border="1 #F8717130"') +
      box(text('09:40–10:50 · 3 个负值采样', { size: 18, color: '#FCA5A5' }), { left: Math.round(xMin(100)) + 8, top: PLOT_T_OFF + 6, width: 240 })
    : '';
  const statLine = `有效 ${stats[m.key].valid_count}/${stats[m.key].total_count} · 最小 ${stats[m.key].observed_min.toFixed(m.digits)} · 最大 ${stats[m.key].observed_max.toFixed(m.digits)} ${m.unit}`;
  return box(
    `<Container color="#0F1A2B" border="1 #1E2C44" borderRadius="12">` +
      `<Stack alignment="TOP_LEFT">` +
        grid + ticks + negBand + segs + dots + miss +
        box(
          `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
            text(m.label, { size: 22, color: '#F2F7FF', style: 'BOLD' }) +
            `<Container width="8"/>` +
            text(m.unit, { size: 18, color: m.color, style: 'BOLD' }) +
          `</Row>`,
          { left: 16, top: 12 },
        ) +
        box(text(statLine, { size: 18, color: '#8CA0BA' }), { right: 16, top: 15 }) +
      `</Stack>` +
    `</Container>`,
    { left: CARD_X, top, width: CARD_W, height: PANEL_H },
  );
});

// shared x labels under the bottom panel
const xLabels = HOURS.map((h) => box(
  `<Container alignment="CENTER">${text(`${String(h).padStart(2, '0')}:00`, { size: 18, color: '#8CA0BA' })}</Container>`,
  { left: xMin((h - 8) * 60) - 40, top: panelTop(2) + PLOT_B_OFF + 8, width: 80 },
)).join('') + box(
  `<Container alignment="CENTER_RIGHT">${text('12:30', { size: 18, color: '#8CA0BA' })}</Container>`,
  { left: PLOT_R - 80, top: panelTop(2) + PLOT_B_OFF + 8, width: 80 },
);

// table
const TBL_TOP = 692, TBL_H = 180;
const COL0 = 160;
const COLW = (CARD_W - 32 - COL0) / 12;
const tblCell = (content, w, align = 'CENTER') => `<Container width="${w}" alignment="${align === 'CENTER' ? 'CENTER' : 'CENTER_RIGHT'}">${content}</Container>`;
const timeHeader = `<Row>` + tblCell(text('时间', { size: 18, color: '#7E90A8', style: 'BOLD' }), COL0, 'LEFT') +
  samples.map((s) => tblCell(text(s.time, { size: 18, color: '#A9B8CC', style: 'BOLD' }), COLW)).join('') + `</Row>`;
const metricRows = METRICS.map((m) => `<Row>` +
  tblCell(text(`${m.label} ${m.unit}`, { size: 18, color: m.color, style: 'BOLD' }), COL0, 'LEFT') +
  samples.map((s) => tblCell(text(s[m.key] == null ? '—' : s[m.key].toFixed(m.digits), { size: 18, color: s[m.key] == null ? '#F87171' : '#DCE7F5' }), COLW)).join('') +
  `</Row>`).join('<Container height="1" color="#16233A"/>');
const table = box(
  `<Container color="#0F1A2B" border="1 #1E2C44" borderRadius="12" padding="10 16">` +
    `<Column>` +
      timeHeader +
      `<Container height="1" color="#16233A"/>` +
      metricRows +
    `</Column>` +
  `</Container>`,
  { left: CARD_X, top: TBL_TOP, width: CARD_W, height: TBL_H },
);

// legend
const legendItems = [
  ['dot', '#2DD4BF', '实测采样点（独立标记）'],
  ['line', '#2DD4BF', '连接段：仅相邻有效采样'],
  ['cross', '#F87171', '缺测：不补值、不连线'],
  ['band', '#F8717155', '负压差采样区段'],
];
const legend = box(
  `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
    legendItems.map(([kind, color, label], i) => {
      const glyph = kind === 'dot' ? `<Container width="10" height="10" borderRadius="5" color="${color}"/>`
        : kind === 'line' ? `<Container width="26" height="3" color="${color}"/>`
        : kind === 'cross' ? text('×', { size: 20, color, style: 'BOLD' })
        : `<Container width="20" height="12" color="${color}" border="1 #F87171"/>`;
      return glyph + `<Container width="7"/>` + text(label, { size: 18, color: '#A9B8CC' }) + (i < legendItems.length - 1 ? `<Container width="26"/>` : '');
    }).join('') +
  `</Row>`,
  { left: CARD_X, top: 882 },
);

const header = [
  box(text('实验舱 · 08:00–12:30', { size: 40, color: '#F2F7FF', style: 'BOLD' }), { left: PAD, top: 26 }),
  box(text('三联趋势报告 · 温度 / 相对湿度 / 压差 · 不规则采样与缺测 · 单位：°C / % / kPa', { size: 22, color: '#93A4BC' }), { left: PAD, top: 76 }),
  box(text('数据：readings.csv · 12 个采样时点', { size: 18, color: '#6F829C' }), { right: PAD, top: 36 }),
];

const dsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${[...header, ...panels, xLabels, table, legend,
  box(text('横轴：08:00–12:30 真实时间比例（270 分钟）· 三图共用并对齐小时参考线 · 各图纵轴独立刻度', { size: 18, color: '#5E7089' }), { left: PAD, top: 930 }),
  box(text('缺测按 null 处理，不当作 0；负压差只标注实际采样到的读数，不推断采样之间的时刻。', { size: 18, color: '#5E7089' }), { left: PAD, top: 956 }),
].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

mkdirSync(dirname(OUT_DSL), { recursive: true });
writeFileSync(OUT_DSL, dsl);
const normalized = {
  schema_version: 1,
  task_id: 'A05',
  path_base: 'output_dir',
  generated_at: new Date().toISOString(),
  source: 'inputs/readings.csv',
  samples: samples.map((s) => ({ id: s.id, time: s.time, minute_offset: s.minute_offset, temperature_c: s.temperature_c, humidity_pct: s.humidity_pct, pressure_kpa: s.pressure_kpa })),
  statistics: stats,
  missing_samples: missing,
  segments,
  negative_samples: negativeSamples.map((s) => ({ id: s.id, time: s.time, pressure_kpa: s.pressure_kpa })),
  negative_note: 'Only these actual samples in 09:40–10:50 are negative; values between samples are unknown and are not claimed continuous.',
  axes: {
    x: { start: '08:00', end: '12:30', minutes: 270, pixel_left: PLOT_L, pixel_right: PLOT_R, px_per_minute: (PLOT_R - PLOT_L) / 270, mapping: 'x = 160 + minute_offset * 4.5556 (canvas coordinates)' },
    y: Object.fromEntries(METRICS.map((m, i) => [m.key, { unit: m.unit, domain: m.domain, ticks: m.ticks, plot_top: plotT(i), plot_bottom: plotB(i), pixels_per_unit: plotH / (m.domain[1] - m.domain[0]), zero_line_y: m.key === 'pressure_kpa' ? yOf(0, m, i) : null }])),
  },
};
writeFileSync(OUT_JSON, JSON.stringify(normalized, null, 2));
console.log(`wrote ${OUT_DSL}, ${OUT_JSON}`);
console.log(JSON.stringify(stats));
console.log('segments', JSON.stringify(segments));
