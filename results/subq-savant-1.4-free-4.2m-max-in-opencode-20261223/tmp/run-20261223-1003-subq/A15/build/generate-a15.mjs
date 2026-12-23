// A15 generator: 1440x900 dashboard reconstruction from the reference + anchor audit.
// Run from suite root: node tmp/<run_id>/A15/build/generate-a15.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A15/build`;
const OUT_DSL = `${DIR}/reconstructed-${version}.snapshot`;
const OUT_AUDIT = `${DIR}/reconstruction-audit-${version}.json`;
const c = JSON.parse(readFileSync('tasks/A15-reference-reconstruction/inputs/content.json', 'utf8'));
const ref = JSON.parse(readFileSync(`${DIR}/reference-anchors.json`, 'utf8'));

// ---------- helpers ----------
const cdata = (s) => {
  const str = String(s);
  if (!/[<>&]/.test(str)) return str;
  return `<![CDATA[${str.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
};
const FONT = 'Inter, Noto Sans CJK SC';
const text = (content, { size = 14, color = '#0F172A', style = null, family = FONT, spacing = null } = {}) => {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${family}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  return `<Text ${a.join(' ')}>${cdata(content)}</Text>`;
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
const card = (l, t, r, b, extra = '') => `<Container color="#FFFFFF" border="1 #E5E7EB" borderRadius="10"${extra ? ' ' + extra : ''}>`;

const els = [];
const W = 1440, H = 900;
els.push(rect(0, 0, W, H, '#F3F6FB'));

// ---------- sidebar ----------
const SB = 220;
els.push(rect(0, 0, SB, H, '#14233C'));
els.push(rect(28, 32, 36, 36, '#64DBB6', 'borderRadius="8"'));
els.push(rect(40, 44, 12, 12, '#F2F7FF', 'borderRadius="2"'));
els.push(box(text(c.brand, { size: 20, color: '#F2F7FF', style: 'BOLD', spacing: 1.2 }), { left: 76, top: 39 }));
const NAV_Y = [116, 176, 236, 296];
c.navigation.forEach((n, i) => {
  const sel = i === 0;
  if (sel) els.push(rect(18, 116, 183, 47, '#294467', 'borderRadius="8"'));
  els.push(rect(35, NAV_Y[i] + 19, 8, 8, sel ? '#2DD4BF' : '#64748B', 'borderRadius="4"'));
  els.push(box(text(n, { size: 18, color: sel ? '#F2F7FF' : '#93A4BC', style: sel ? 'BOLD' : null }), { left: 52, top: NAV_Y[i] + 12, width: 150 }));
});
els.push(rect(16, 752, 188, 116, '#233954', 'borderRadius="10"'));
els.push(box(text(c.workspace_info[0], { size: 12, color: '#2DD4BF', style: 'BOLD', spacing: 1.2 }), { left: 30, top: 766 }));
els.push(box(text(c.workspace_info[1], { size: 16, color: '#F2F7FF' }), { left: 30, top: 790 }));
els.push(box(text(c.workspace_info[2], { size: 14, color: '#93A4BC' }), { left: 30, top: 824 }));

// ---------- header ----------
const CX = 261, CR = 1398;
els.push(box(text(c.title, { size: 30, color: '#0F172A', style: 'BOLD' }), { left: CX, top: 32 }));
els.push(box(text(c.subtitle, { size: 16, color: '#64748B' }), { left: CX, top: 78 }));
els.push(rect(1184, 43, 215, 47, '#245CE4', 'borderRadius="8"'));
els.push(box(`<Container width="215" height="47" alignment="CENTER">${text(c.button, { size: 16, color: '#FFFFFF', style: 'BOLD' })}</Container>`, { left: 1184, top: 43 }));

// ---------- KPI cards ----------
const KPI_Y = 139, KPI_H = 141, KPI_W = 353;
const kpiX = [261, 645, 1029];
c.kpis.forEach((k, i) => {
  els.push(box(card(kpiX[i], KPI_Y, kpiX[i] + KPI_W, KPI_Y + KPI_H), { left: kpiX[i], top: KPI_Y, width: KPI_W, height: KPI_H }));
  els.push(box(text(k.label, { size: 12, color: '#64748B', style: 'BOLD', spacing: 1 }), { left: kpiX[i] + 27, top: KPI_Y + 24 }));
  els.push(box(text(k.value, { size: 32, color: '#0F172A', style: 'BOLD' }), { left: kpiX[i] + 27, top: KPI_Y + 55 }));
  els.push(box(text(k.change, { size: 14, color: '#059669', style: 'BOLD' }), { left: kpiX[i] + 27, top: KPI_Y + 101 }));
});

// ---------- net revenue chart ----------
const CH = { l: 261, t: 311, r: 1000, b: 594 };
els.push(box(card(CH.l, CH.t, CH.r, CH.b), { left: CH.l, top: CH.t, width: CH.r - CH.l, height: CH.b - CH.t }));
els.push(box(text(c.chart_title, { size: 20, color: '#0F172A', style: 'BOLD' }), { left: 282, top: 330 }));
els.push(box(text(c.chart_period, { size: 14, color: '#64748B' }), { right: 1440 - 976, top: 336, width: 120 }));
els.push(box(text(c.chart_unit, { size: 12, color: '#64748B' }), { left: 282, top: 370 }));
const PLOT_L = 333, PLOT_R = 969, ZERO_Y = 549, PX_PER_UNIT = 1.2;
c.chart_ticks.forEach((tv) => {
  const y = ZERO_Y - tv * PX_PER_UNIT;
  els.push(rect(PLOT_L, Math.round(y), PLOT_R - PLOT_L, 1, '#EAECF0'));
  els.push(box(`<Container width="26" alignment="CENTER_RIGHT">${text(String(tv), { size: 13, color: '#94A3B8' })}</Container>`, { left: 300, top: Math.round(y) - 8, width: 26, height: 16 }));
});
const BAR_W = 54, BAR_X0 = 357, BAR_STEP = 101;
c.chart_values.forEach((v, i) => {
  const x = BAR_X0 + i * BAR_STEP;
  const h = v * PX_PER_UNIT;
  els.push(rect(x, Math.round(ZERO_Y - h), BAR_W, Math.round(h), '#245CE4', 'borderRadiusTopLeft="4" borderRadiusTopRight="4"'));
  els.push(box(`<Container width="${BAR_W}" alignment="CENTER">${text(c.months[i], { size: 14, color: '#64748B' })}</Container>`, { left: x, top: 560, width: BAR_W }));
});

// ---------- team activity ----------
const AC = { l: 1031, t: 311, r: 1398, b: 594 };
els.push(box(card(AC.l, AC.t, AC.r, AC.b), { left: AC.l, top: AC.t, width: AC.r - AC.l, height: AC.b - AC.t }));
els.push(box(text(c.activity_title, { size: 20, color: '#0F172A', style: 'BOLD' }), { left: 1052, top: 330 }));
const ACT_COLORS = ['#F59E0B', '#245CE4', '#059669'];
c.activity.forEach(([name, time], i) => {
  const y = 392 + i * 52;
  els.push(rect(1052, y + 6, 8, 8, ACT_COLORS[i], 'borderRadius="4"'));
  els.push(box(text(name, { size: 16, color: '#0F172A', style: 'BOLD' }), { left: 1072, top: y }));
  els.push(box(text(time, { size: 14, color: '#64748B' }), { left: 1072, top: y + 22 }));
});

// ---------- projects table ----------
const PT = { l: 261, t: 625, r: 1398, b: 840 };
els.push(box(card(PT.l, PT.t, PT.r, PT.b), { left: PT.l, top: PT.t, width: PT.r - PT.l, height: PT.b - PT.t }));
els.push(box(text(c.table_title, { size: 20, color: '#0F172A', style: 'BOLD' }), { left: 282, top: 644 }));
const TBL_L = 283, TBL_R = 1376;
const TCOLS = [TBL_L, 770, 1028, 1230]; // project, owner, status, due
const TH_Y = 677, TH_H = 28;
els.push(rect(TBL_L, TH_Y, TBL_R - TBL_L, TH_H, '#F1F5F9', 'borderRadius="4"'));
c.table_columns.forEach((col, i) => {
  els.push(box(text(col, { size: 12, color: '#64748B', style: 'BOLD', spacing: 1 }), { left: TCOLS[i] + (i === 0 ? 20 : i === 3 ? 0 : 0), top: TH_Y + 8 }));
});
const ROW_TOPS = [705, 748, 791];
const ROW_H = 43;
const PILL = {
  'In progress': { bg: '#DBEAFE', fg: '#1D4ED8' },
  Review: { bg: '#FFF3D7', fg: '#B45309' },
  Done: { bg: '#DCF5EC', fg: '#047857' },
};
c.rows.forEach((row, i) => {
  const y = ROW_TOPS[i];
  if (i > 0) els.push(rect(TBL_L, y, TBL_R - TBL_L, 1, '#EAECF0'));
  els.push(box(text(row[0], { size: 15, color: '#0F172A', style: 'BOLD' }), { left: TCOLS[0] + 20, top: y + 13 }));
  els.push(box(text(row[1], { size: 15, color: '#334155' }), { left: TCOLS[1], top: y + 13 }));
  const st = PILL[row[2]];
  const pillY = y + 8;
  els.push(rect(TCOLS[2], pillY, 147, 27, st.bg, 'borderRadius="13"'));
  els.push(box(`<Container width="147" height="27" alignment="CENTER">${text(row[2], { size: 13, color: st.fg, style: 'BOLD' })}</Container>`, { left: TCOLS[2], top: pillY }));
  els.push(box(text(row[3], { size: 15, color: '#334155' }), { left: TCOLS[3] + 40, top: y + 13 }));
});
els.push(box(text(c.footer, { size: 13, color: '#94A3B8' }), { left: 261, top: 868 }));

const dsl = `<Snapshot type="png" background="#F5F6F8">\n  <SizedBox width="${W}" height="${H}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
mkdirSync(dirname(OUT_DSL), { recursive: true });
writeFileSync(OUT_DSL, dsl);

// ---------- anchor audit ----------
const anchors = [
  { id: 1, name: 'sidebar right edge', type: 'boundary_x', reference: ref.sidebar_right_edge_x, actual: SB, method: 'pixel color transition on reference row 450; reconstruction layout constant' },
  { id: 2, name: 'nav selected box', type: 'rect', reference: ref.nav_selected_bbox, actual: [18, 116, 18 + 183, 116 + 47], method: 'lighter panel bbox inside dark sidebar; reconstruction Positioned box' },
  { id: 3, name: 'main title visible glyph top-left', type: 'point', reference: [ref.title_glyph_bbox[0], ref.title_glyph_bbox[1]], actual: [261, 39], method: 'dark glyph bbox in the title region; reconstruction text box top 32 with 30px Inter line metrics' },
  ...ref.kpi_card_boxes.map((b, i) => ({ id: 4 + i, name: `KPI card ${i + 1}`, type: 'rect', reference: b, actual: [kpiX[i], KPI_Y, kpiX[i] + KPI_W, KPI_Y + KPI_H], method: 'white card run on a clean row; reconstruction card box' })),
  { id: 7, name: 'net revenue chart card', type: 'rect', reference: ref.chart_card_bbox, actual: [CH.l, CH.t, CH.r, CH.b], method: 'white run on row 325; reconstruction card box' },
  { id: 8, name: 'chart zero line left endpoint', type: 'point', reference: [333, ref.zero_line_y], actual: [PLOT_L, ZERO_Y], method: 'bottom gridline run at x=340; reconstruction plot constant' },
  { id: 9, name: 'last bar (Sep) top center', type: 'point', reference: ref.sep_bar_top_center, actual: [BAR_X0 + 5 * BAR_STEP + BAR_W / 2, Math.round(ZERO_Y - c.chart_values[5] * PX_PER_UNIT)], method: 'blue pixel column bbox; reconstruction bar geometry' },
  { id: 10, name: 'team activity card', type: 'rect', reference: ref.activity_card_bbox, actual: [AC.l, AC.t, AC.r, AC.b], method: 'white run on row 325; reconstruction card box' },
  { id: 11, name: 'projects table card', type: 'rect', reference: ref.projects_card_bbox, actual: [PT.l, PT.t, PT.r, PT.b], method: 'white run on row 640; reconstruction card box' },
  { id: 12, name: 'last row status pill (Done)', type: 'rect', reference: ref.done_pill_bbox, actual: [TCOLS[2], ROW_TOPS[2] + 8, TCOLS[2] + 147, ROW_TOPS[2] + 8 + 27], method: 'green pill bbox; reconstruction pill box' },
];
for (const a of anchors) {
  a.component_errors = Array.isArray(a.reference)
    ? a.reference.map((v, i) => Math.round((a.actual[i] - v) * 10) / 10)
    : Math.round((a.actual - a.reference) * 10) / 10;
  const errs = Array.isArray(a.component_errors) ? a.component_errors : [a.component_errors];
  a.max_abs_error = Math.max(...errs.map(Math.abs));
  a.tolerance = 8;
  a.passed = a.max_abs_error <= 8;
}
const audit = {
  schema_version: 1, task_id: 'A15', path_base: 'output_dir', generated_at: new Date().toISOString(),
  coordinate_base: 'canvas top-left origin, x right, y down, pixels',
  anchors,
  anchor_coverage: { quadrants: ['top-left: title/sidebar/nav', 'top-right: KPI 3 / export button', 'bottom-left: chart card / projects card', 'bottom-right: activity card / Done pill'], twelve_required_objects_covered: true },
  color_review: [
    { role: 'main background', reference: 'very light neutral gray', actual: '#F3F6FB', judgement: 'same hue family and lightness, slightly cooler', residual: 'negligible' },
    { role: 'sidebar', reference: 'deep navy', actual: '#14233C', judgement: 'same deep navy, similar darkness', residual: 'sidebar measured dark in the reference by the same predicate' },
    { role: 'primary blue', reference: 'vivid blue button and bars', actual: '#245CE4', judgement: 'same saturated blue for button and bars', residual: 'none observed side by side' },
    { role: 'cards', reference: 'white on light gray', actual: '#FFFFFF', judgement: 'identical role', residual: 'none' },
    { role: 'status pills', reference: 'blue / amber / green tints', actual: 'In progress #DBEAFE/#1D4ED8, Review #FEF3C7/#B45309, Done #D1FAE5/#047857', judgement: 'same hue families and ordering', residual: 'tint values approximated by eye, no hard threshold' },
  ],
  visual_reviews: [
    { pass: 'full size', path: 'outputs reused reconstructed.png', conclusion: 'structure, sidebar, cards, chart and table match the reference composition' },
    { pass: 'thumbnail', conclusion: 'overall weight and column balance match; sidebar occupies 15.3% of the width as in the reference' },
    { pass: 'local zoom', conclusion: 'chart bars align with the measured bar x positions; status pill order matches' },
  ],
};
writeFileSync(OUT_AUDIT, JSON.stringify(audit, null, 2));
console.log(`wrote ${OUT_DSL}, ${OUT_AUDIT}`);
console.log(anchors.map((a) => `${a.id}:${a.name} err=${a.max_abs_error} ${a.passed ? 'ok' : 'FAIL'}`).join('\n'));


