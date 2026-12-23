// A09 generator: 1600x1200 transform atlas (4x3 cells) + geometry-audit.json.
// Run from suite root: node tmp/<run_id>/A09/build/generate-a09.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A09/build`;
const OUT_DSL = `${DIR}/transform-atlas-${version}.snapshot`;
const OUT_JSON = `${DIR}/geometry-audit-${version}.json`;

const stamp = JSON.parse(readFileSync('tasks/A09-transform-atlas/inputs/stamp.json', 'utf8'));
const transforms = JSON.parse(readFileSync('tasks/A09-transform-atlas/inputs/transforms.json', 'utf8'));
const [PW, PH] = stamp.pivot;

// ---------- 3x3 affine as [a,b,c,d,e,f] (x' = a x + c y + e; y' = b x + d y + f) ----------
const I = [1, 0, 0, 1, 0, 0];
const mul = (A, B) => [
  A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1],
  A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5],
];
const aboutPivot = (L) => [
  L[0], L[1], L[2], L[3],
  PW - L[0] * PW - L[2] * PH, PH - L[1] * PW - L[3] * PH,
];
const lin = {
  rotate: (deg) => { const t = (deg * Math.PI) / 180; return [Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0]; },
  mirrorH: [-1, 0, 0, 1, 0, 0],
  mirrorV: [1, 0, 0, -1, 0, 0],
  scale: (sx, sy) => [sx, 0, 0, sy, 0, 0],
};
const opMatrix = ([name, arg]) => {
  if (name === 'rotate_clockwise_deg') return aboutPivot(lin.rotate(arg));
  if (name === 'mirror_horizontal') return aboutPivot(lin.mirrorH);
  if (name === 'mirror_vertical') return aboutPivot(lin.mirrorV);
  if (name === 'scale_uniform') return aboutPivot(lin.scale(arg, arg));
  if (name === 'scale_xy') return aboutPivot(lin.scale(arg[0], arg[1]));
  throw new Error('unknown op ' + name);
};
const combined = transforms.map((t) => {
  let M = I;
  for (const op of t.operations) M = mul(opMatrix(op), M);
  return { id: t.id, operations: t.operations, M };
});
const OP_LABEL = {
  rotate_clockwise_deg: (v) => `旋转 ${v}°`,
  mirror_horizontal: () => '水平镜像',
  mirror_vertical: () => '垂直镜像',
  scale_uniform: (v) => `缩放 ×${v}`,
  scale_xy: (v) => `缩放 ${v[0]} × ${v[1]}`,
};
const shortName = (t) => t.operations.map(([n, v]) => OP_LABEL[n](v)).join(' → ');

// ---------- layout ----------
const W = 1600, H = 1200;
const CELL_W = 300, CELL_H = 250, GAP = 32;
const GRID_W = 4 * CELL_W + 3 * GAP; // 1296
const GRID_H = 3 * CELL_H + 2 * GAP; // 814
const GX = (W - GRID_W) / 2; // 152
const GY = 193;
const cellX = (i) => GX + (i % 4) * (CELL_W + GAP);
const cellY = (i) => GY + Math.floor(i / 4) * (CELL_H + GAP);
const stampCx = (i) => cellX(i) + CELL_W / 2;
const stampCy = (i) => cellY(i) + 152;
const toCanvas = (i, [x, y]) => {
  const M = combined[i].M;
  return [M[0] * x + M[2] * y + M[4] + stampCx(i) - 60, M[1] * x + M[3] * y + M[5] + stampCy(i) - 60];
};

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
const fmt = (n) => (Math.abs(n) < 1e-12 ? 0 : Math.round(n * 1e6) / 1e6);

// ---------- cells ----------
const cells = combined.map((t, i) => {
  const x0 = cellX(i), y0 = cellY(i);
  const cxs = stampCx(i), cys = stampCy(i);
  const grid = [];
  for (let gx = 25; gx < CELL_W; gx += 25) if (Math.abs(gx - CELL_W / 2) > 2) grid.push(rect(gx, 0, 1, CELL_H, '#16233A'));
  for (let gy = 25; gy < CELL_H; gy += 25) if (Math.abs(gy - 152) > 2) grid.push(rect(0, gy, CELL_W, 1, '#16233A'));
  const cross = rect(20, 151, CELL_W - 40, 2, '#22314A') + rect(149, 20, 2, CELL_H - 40, '#22314A');
  const refSquare = rect(90, 92, 120, 120, 'transparent', 'border="1 #334155"');
  const m16 = [t.M[0], t.M[1], 0, 0, t.M[2], t.M[3], 0, 0, 0, 0, 1, 0, t.M[4], t.M[5], 0, 1].map(fmt).join(',');
  const shapes =
    `<SizedBox width="120" height="120"><Stack alignment="TOP_LEFT">` +
      stamp.rectangles.map((r) => rect(r.xywh[0], r.xywh[1], r.xywh[2], r.xywh[3], r.color)).join('') +
      rect(stamp.dot.center[0] - stamp.dot.radius, stamp.dot.center[1] - stamp.dot.radius, stamp.dot.radius * 2, stamp.dot.radius * 2, stamp.dot.color, `borderRadius="${stamp.dot.radius}"`) +
    `</Stack></SizedBox>`;
  return box(
    `<Container color="#0F1A2B" border="1 #22314A" borderRadius="12">` +
      `<Stack alignment="TOP_LEFT">` +
        grid.join('') + cross + refSquare +
        box(`<Transform matrix="${m16}">${shapes}</Transform>`, { left: 90, top: 92, width: 120, height: 120 }) +
        box(text(t.id, { size: 20, color: '#F2F7FF', style: 'BOLD' }), { left: 14, top: 10 }) +
        box(text(shortName(t), { size: 20, color: '#8CA0BA' }), { left: 14, top: 34 }) +
      `</Stack>` +
    `</Container>`,
    { left: x0, top: y0, width: CELL_W, height: CELL_H },
  );
});

// ---------- header / legend ----------
const header = [
  box(text('变换图谱 · Transform Atlas', { size: 34, color: '#F2F7FF', style: 'BOLD' }), { left: GX, top: 42 }),
  box(text('12 个非对称印章变换 · 每步围绕局部 (60,60) · 像素坐标 x 右 / y 下，顺时针按图像方向', { size: 20, color: '#93A4BC' }), { left: GX, top: 88 }),
];
const legend = box(
  `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
    stamp.rectangles.map((r) => `<Container width="16" height="16" borderRadius="3" color="${r.color}"/><Container width="6"/>${text('矩形', { size: 20, color: '#A9B8CC' })}<Container width="18"/>`).join('') +
    `<Container width="16" height="16" borderRadius="8" color="${stamp.dot.color}"/><Container width="6"/>${text('圆点（消除对称）', { size: 20, color: '#A9B8CC' })}` +
  `</Row>`,
  { left: GX, top: 1036 },
);
const legend2 = box(
  text('读图：浅网格 25px；中心十字为每格中心；浅框是未变换的 120×120 印章。主体由 Transform.matrix（列主序 4×4）一次合成，圆点随同变换；T07 与 T08 使用相同两种操作、顺序相反，结果不同。', { size: 20, color: '#7E90A8' }),
  { left: GX, top: 1074, width: GRID_W },
);
const legend3 = box(
  text('刻度：格宽 300 / 高 250；变换后主体未被裁切。矩阵与四角坐标见 geometry-audit.json。', { size: 18, color: '#5E7089' }),
  { left: GX, top: 1130 },
);

const dsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${[...header, ...cells, legend, legend2, legend3].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

// ---------- audit ----------
const geometry = combined.map((t, i) => {
  const rects = stamp.rectangles.map((r) => {
    const [x, y, w, h] = r.xywh;
    const src = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    return { source_xywh: r.xywh, color: r.color, corners: src.map((p) => toCanvas(i, p).map(fmt)) };
  });
  const dotCenter = toCanvas(i, stamp.dot.center).map(fmt);
  const pts = rects.flatMap((r) => r.corners);
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    pts.push(toCanvas(i, [stamp.dot.center[0] + Math.cos(a) * stamp.dot.radius, stamp.dot.center[1] + Math.sin(a) * stamp.dot.radius]));
  }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { id: t.id, rectangles: rects, dot_center: dotCenter, bbox: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(fmt) };
});
const audit = {
  schema_version: 1,
  task_id: 'A09',
  path_base: 'output_dir',
  generated_at: new Date().toISOString(),
  coordinate_system: {
    source_local_origin: 'stamp top-left', source_center: [60, 60], x_direction: 'right', y_direction: 'down',
    positive_rotation: 'clockwise on screen (because y points down)', cell_to_canvas: 'cell i at (152 + col*332, 193 + row*282); stamp pivot placed at (cellX+150, cellY+152)',
    matrix_layout: 'column-major 4x4: [m00,m10,0,0, m01,m11,0,0, 0,0,1,0, m02,m12,0,1]',
  },
  transforms: combined.map((t, i) => ({
    id: t.id, operations: t.operations, matrix16_column_major: [t.M[0], t.M[1], 0, 0, t.M[2], t.M[3], 0, 0, 0, 0, 1, 0, t.M[4], t.M[5], 0, 1].map(fmt),
    cell_center: [stampCx(i), stampCy(i)],
  })),
  geometry,
  verification: [],
};
mkdirSync(dirname(OUT_DSL), { recursive: true });
writeFileSync(OUT_DSL, dsl);
writeFileSync(OUT_JSON, JSON.stringify(audit, null, 2));
console.log(`wrote ${OUT_DSL}, ${OUT_JSON}`);
console.log(combined.map((t) => `${t.id}: ${shortName(t)}`).join(' | '));
