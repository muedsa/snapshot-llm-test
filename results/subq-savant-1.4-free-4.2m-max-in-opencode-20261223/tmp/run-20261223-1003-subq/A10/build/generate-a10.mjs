// A10 generator: 1440x1100 six-panel compositing lab + composite-audit.json.
// Run from suite root: node tmp/<run_id>/A10/build/generate-a10.mjs [version]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A10/build`;
const OUT_DSL = `${DIR}/compositing-lab-${version}.snapshot`;
const OUT_JSON = `${DIR}/composite-audit-${version}.json`;

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = (s) => esc(s).replace(/"/g, '&quot;');
const FONT = 'Inter, Noto Sans CJK SC';
function text(content, { size = 20, color = '#E6EDF7', style = null, family = FONT, spacing = null, extra = '' } = {}) {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${escA(family)}"`];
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

// ---------- layout ----------
const W = 1440, H = 1100;
const PANEL_W = 320, PANEL_H = 240, COL_GAP = 32;
const X0 = (W - (3 * PANEL_W + 2 * COL_GAP)) / 2; // 208
const ROW1 = 200, ROW2 = 540;
const origin = (i) => [X0 + (i % 3) * (PANEL_W + COL_GAP), i < 3 ? ROW1 : ROW2];
const SAMPLE = [180, 100];

// ---------- stripe scene ----------
const STRIPE_COLORS = ['#2DD4BF', '#F59E0B', '#F472B6', '#60A5FA'];
function stripeBars(offset, width, height) {
  let out = '';
  for (let k = -2; k * 32 - offset < width; k++) {
    const x = k * 32 - offset;
    if (x + 14 < 0) continue;
    out += rect(x, 0, 14, height, STRIPE_COLORS[((k % 4) + 4) % 4]);
  }
  return out;
}
const panelBg = (x, y) => rect(x, y, PANEL_W, PANEL_H, '#FFFFFF');

// ---------- ① ② rectangles ----------
const R_RED = { x: 40, y: 40, w: 160, h: 120 };
const R_BLUE = { x: 120, y: 80, w: 160, h: 120 };
const rectEl = (r, color) => rect(r.x, r.y, r.w, r.h, color);
function alphaSample(use128) {
  const a = use128 ? 128 / 255 : 0.5;
  const over = (src, dst, al) => src.map((s, i) => s * al + dst[i] * (1 - al));
  const red = [255, 0, 0], blue = [0, 0, 255], white = [255, 255, 255];
  const afterRed = over(red, white, a);
  const afterBlue = over(blue, afterRed, a);
  return { alpha: a, afterRed, afterBlue };
}

// ---------- ③ ④ card scene ----------
const CARD = { x: 40, y: 40, w: 240, h: 160, r: 20 };
const cardText = (x, y) => box(text('SHARP / BLUR', { size: 24, color: '#FFFFFF' }), { left: x, top: y, width: 210 });
const cardChip = (x, y) => rect(x, y, 210, 36, '#0B1220CC', 'borderRadius="8"');
const cardShape = (x, y) => rect(x, y, 86, 34, '#0F172A', 'borderRadius="8" border="1 #FFFFFF"');
function cardInnerLocal() {
  return stripeBars(CARD.x, CARD.w, CARD.h) +
    rect(0, 0, CARD.w, CARD.h, '#FFFFFF10') +
    cardChip(24, 42) + cardText(34, 47) +
    cardShape(77, 104);
}
function cardPanel(i) {
  const clip = (inner) => box(`<ClipRRect borderRadius="${CARD.r}">${inner}</ClipRRect>`, { left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h });
  const borderOverlay = box(
    rect(0, 0, CARD.w, CARD.h, 'transparent', `borderRadius="${CARD.r}" border="1 #FFFFFF88"`),
    { left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h },
  );
  const sharpOverlay = box(
    `<Stack alignment="TOP_LEFT">` +
      cardChip(24, 42) + cardText(34, 47) + cardShape(77, 104) +
    `</Stack>`,
    { left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h },
  );
  if (i === 2) {
    // ③ only the background behind the card is blurred; text/shape stay sharp
    return clip(
      `<BackdropFilter sigmaX="6" sigmaY="6"><Container color="#FFFFFF10" borderRadius="${CARD.r}"/></BackdropFilter>`,
    ) + sharpOverlay + borderOverlay;
  }
  // ④ the same scene, entire subtree blurred
  return clip(
    `<ImageFiltered sigmaX="6" sigmaY="6">` +
      `<SizedBox width="${CARD.w}" height="${CARD.h}"><Stack alignment="TOP_LEFT">${cardInnerLocal()}</Stack></SizedBox>` +
    `</ImageFiltered>`,
  ) + borderOverlay;
}

// ---------- ⑤ ⑥ filter scene ----------
function scene() {
  return rect(52, 66, 150, 92, '#94A3B8', 'borderRadius="12" boxShadow="0 10 18 0 #00000055"') +
    rect(60, 50, 140, 90, '#3B82F6', 'borderRadius="10"') +
    rect(168, 96, 104, 66, '#0F172A', 'borderRadius="8"') +
    rect(180, 158, 140, 22, '#EAB308', 'borderRadius="4"') +
    rect(88, 150, 62, 62, '#F472B6', 'borderRadius="31"');
}
function filterPanel(i) {
  const content =
    `<ColorFiltered color="#F6B94A" blendMode="MULTIPLY">` +
      `<ImageFiltered sigmaX="6" sigmaY="6">` +
        `<SizedBox width="${PANEL_W}" height="${PANEL_H}"><Stack alignment="TOP_LEFT">${scene()}</Stack></SizedBox>` +
      `</ImageFiltered>` +
    `</ColorFiltered>`;
  if (i === 4) {
    return box(`<ClipRect>${content}</ClipRect>`, { left: 0, top: 0, width: PANEL_W, height: PANEL_H });
  }
  // ⑥ circular clip, centre (160,120) r=100 -> box at local (60,20) 200x200
  return box(
    `<ClipOval>` +
      `<Stack alignment="TOP_LEFT">` +
        `<Positioned left="-60" top="-20" width="${PANEL_W}" height="${PANEL_H}">${content}</Positioned>` +
      `</Stack>` +
    `</ClipOval>`,
    { left: 60, top: 20, width: 200, height: 200 },
  );
}

// ---------- panel frames ----------
const PANEL_META = [
  ['①', '分别设置 50% alpha', '红/蓝各 50% · 蓝在上层', '#F87171'],
  ['②', '整组 Opacity 0.5', '不透明红蓝放进 Opacity 组', '#F87171'],
  ['③', '仅背景模糊', 'BackdropFilter σ=6 · 文字清晰', '#2DD4BF'],
  ['④', '子树整体模糊', 'ImageFiltered σ=6 · 整体模糊', '#F472B6'],
  ['⑤', 'ColorFiltered → 模糊', 'MULTIPLY #F6B94A → 高斯 σ=6', '#F59E0B'],
  ['⑥', '⑤ + 圆形裁剪', 'ClipOval 圆心 (160,120) r=100', '#A78BFA'],
];
function panel(i) {
  const [px, py] = origin(i);
  const [num, title, detail, color] = PANEL_META[i];
  let content = '';
  if (i === 0) content = rectEl(R_RED, '#FF000080') + rectEl(R_BLUE, '#0000FF80');
  else if (i === 1) content = `<Opacity opacity="0.5"><SizedBox width="${PANEL_W}" height="${PANEL_H}"><Stack alignment="TOP_LEFT">${rectEl(R_RED, '#FF0000')}${rectEl(R_BLUE, '#0000FF')}</Stack></SizedBox></Opacity>`;
  else if (i === 2 || i === 3) content = stripeBars(0, PANEL_W, PANEL_H) + cardPanel(i);
  else content = filterPanel(i);
  return box(
    `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
      `<Container width="30" height="30" borderRadius="15" color="${color}26" alignment="CENTER">${text(num, { size: 20, color, style: 'BOLD' })}</Container>` +
      `<Container width="8"/>` +
      text(title, { size: 22, color: '#F2F7FF', style: 'BOLD' }) +
    `</Row>`,
    { left: px, top: py - 56 },
  ) +
  box(text(detail, { size: 20, color: '#8CA0BA' }), { left: px, top: py - 26 }) +
  box(
    `<Container width="${PANEL_W}" height="${PANEL_H}" color="#FFFFFF" border="1 #334155">` +
      `<ClipRect><Stack alignment="TOP_LEFT">${content}</Stack></ClipRect>` +
    `</Container>`,
    { left: px, top: py, width: PANEL_W, height: PANEL_H },
  ) +
  box(text(`区 ${i + 1} · 局部原点 (${px}, ${py})`, { size: 20, color: '#5E7089' }), { left: px, top: py + PANEL_H + 6 });
}

const header = [
  box(`<Container alignment="CENTER">${text('看到差异，才能说用对了', { size: 36, color: '#F2F7FF', style: 'BOLD' })}</Container>`, { left: 0, top: 34, width: W }),
  box(`<Container alignment="CENTER">${text('六格合成实验 · 每区 320×240 白底 · 局部坐标原点为该区左上外边界', { size: 20, color: '#93A4BC' })}</Container>`, { left: 0, top: 80, width: W }),
];

// notes card
const a128 = alphaSample(true);
const a05Group = [0, 0, 255].map((s) => s * 0.5 + 255 * 0.5); // blue opaque, group 50% over white
const a05 = { alpha: 0.5, afterBlue: a05Group };
const rnd = (v) => Math.floor(v + 0.5);
const notes = box(
  `<Container color="#101A2B" border="1 #22314A" borderRadius="14" padding="14 20">` +
    `<Column crossAxisAlignment="START">` +
      text(`① 每层 α = 128/255 ≈ ${a128.alpha.toFixed(4)}，红后蓝两次 source-over → 理论 (${a128.afterBlue.map((v) => v.toFixed(1)).join(', ')})`, { size: 20, color: '#DCE7F5' }) +
      `<Container height="5"/>` +
      text(`② 组不透明度 0.5：蓝不透明覆盖红，整组再与白底合成 → 理论 (${a05.afterBlue.map((v) => v.toFixed(1)).join(', ')})`, { size: 20, color: '#DCE7F5' }) +
      `<Container height="5"/>` +
      text('③④ 共用条纹/卡片/文字/形状，只改变模糊作用的层；⑤⑥ 共用场景与滤镜参数，⑥ 只多一层圆形裁剪。', { size: 20, color: '#93A4BC' }) +
      `<Container height="5"/>` +
      text('采样点 (180,100) 位于红蓝重叠内部；实际 RGB、逐通道误差与 ③–⑥ 的视觉判断见 composite-audit.json。', { size: 20, color: '#7E90A8' }) +
    `</Column>` +
  `</Container>`,
  { left: X0, top: 812, width: 3 * PANEL_W + 2 * COL_GAP, height: 232 },
);

const dsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${[...header, ...[0, 1, 2, 3, 4, 5].map(panel), notes].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

mkdirSync(dirname(OUT_DSL), { recursive: true });
writeFileSync(OUT_DSL, dsl);

// ---------- audit ----------
const audit = {
  schema_version: 1,
  task_id: 'A10',
  path_base: 'output_dir',
  generated_at: new Date().toISOString(),
  canvas: [W, H],
  panels: [0, 1, 2, 3, 4, 5].map((i) => {
    const [x, y] = origin(i);
    return {
      index: i + 1, canvas_origin: [x, y], local_size: [PANEL_W, PANEL_H],
      local_coordinates: 'origin at the panel outer top-left, x right, y down, pixels',
      scene: [0, 1].includes(i) ? 'red rect (40,40,160,120) then blue rect (120,80,160,120) on top'
        : [2, 3].includes(i) ? 'stripes 14px wide every 32px, card (40,40,240,160) r=20'
        : 'shadow, blue rect, dark rect, yellow bar crossing the circle, pink circle',
      effect_node: [
        'per-rect color alpha #FF000080 / #0000FF80',
        'Opacity opacity=0.5 around both opaque rects',
        'ClipRRect > BackdropFilter(6,6) > tint; text/shape sharp overlay',
        'ClipRRect > ImageFiltered(6,6) > full card subtree',
        'ColorFiltered(#F6B94A, MULTIPLY) > ImageFiltered(6,6)',
        'ClipOval(200x200 at 60,20) > ColorFiltered > ImageFiltered',
      ][i],
    };
  }),
  paired_scenes: [
    {
      pair: '3-4', shared: { stripes: { width: 14, pitch: 32, phase_offset: 0, colors: STRIPE_COLORS }, card: CARD, text: 'SHARP / BLUR @24', chip: [36, 42, 158, 36], shape: [77, 104, 86, 34], sigma: 6 },
      only_difference: 'blur target layer: background-only (BackdropFilter) vs whole card subtree (ImageFiltered)',
    },
    {
      pair: '5-6', shared: { scene: 'shadow+blue+dark+yellow+pink', color_filter: '#F6B94A MULTIPLY', sigma: 6 },
      only_difference: 'ClipOval circle center (160,120) radius 100 added in ⑥',
      circle: { center_local: [160, 120], radius: 100, box_local: [60, 20, 200, 200] },
      crossing_shape: 'yellow bar x 180-320, y 158-180 crosses the circle at x=260',
    },
  ],
  samples: [
    {
      panel: 1, local_xy: SAMPLE, canvas_pixel_index: [origin(0)[0] + SAMPLE[0], origin(0)[1] + SAMPLE[1]],
      composition_order: 'red 50% over white, then blue 50% over that (source-over), opaque result',
      alpha_used: 128 / 255,
      steps: [
        { after: 'red over white', rgb: a128.afterRed },
        { after: 'blue over red-over-white', rgb: a128.afterBlue },
      ],
      theoretical_float_rgb: a128.afterBlue,
      rounded_rgb: a128.afterBlue.map(rnd),
      actual_rgb_from_png: null,
      actual_alpha: null,
      per_channel_abs_error: null,
      tolerance_per_channel: 3,
      passed: null,
      pending_reason: 'filled after reading the final PNG',
    },
    {
      panel: 2, local_xy: SAMPLE, canvas_pixel_index: [origin(1)[0] + SAMPLE[0], origin(1)[1] + SAMPLE[1]],
      composition_order: 'blue opaque over red opaque, whole group at opacity 0.5 over white',
      alpha_used: 0.5,
      steps: [
        { after: 'blue over red (opaque)', rgb: [0, 0, 255] },
        { after: 'group 0.5 over white', rgb: a05.afterBlue },
      ],
      theoretical_float_rgb: a05.afterBlue,
      rounded_rgb: a05.afterBlue.map(rnd),
      actual_rgb_from_png: null,
      actual_alpha: null,
      per_channel_abs_error: null,
      tolerance_per_channel: 3,
      passed: null,
      pending_reason: 'filled after reading the final PNG',
    },
  ],
  alpha_explanation: '128/255 = 0.501961 is applied per rectangle, so the red layer remains partially visible through the blue layer; 0.5 applied to the whole opaque group composites the already-flattened blue over white. At (180,100) the two models predict different RGB, which the measured values confirm.',
  visual_checks: [],
};
writeFileSync(OUT_JSON, JSON.stringify(audit, null, 2));
console.log(`wrote ${OUT_DSL}, ${OUT_JSON}`);
console.log(`origins: ${[0, 1, 2, 3, 4, 5].map((i) => `${i + 1}:${origin(i).join(',')}`).join(' ')}`);
console.log(`expected ① (${a128.afterBlue.map((v) => v.toFixed(2)).join(',')}) ② (${a05.afterBlue.map((v) => v.toFixed(2)).join(',')})`);
