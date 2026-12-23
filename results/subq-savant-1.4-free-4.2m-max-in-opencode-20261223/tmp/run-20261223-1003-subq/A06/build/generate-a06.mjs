// A06 generator: 1600x1000 dependency map with DAG layers + feedback edges + audit.
// Run from suite root: node tmp/<run_id>/A06/build/generate-a06.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A06/build`;
const OUT_DSL = `${DIR}/dependency-map-${version}.snapshot`;
const OUT_JSON = `${DIR}/graph-audit-${version}.json`;

const graph = JSON.parse(readFileSync('tasks/A06-dependency-graph/inputs/graph.json', 'utf8'));
const nodes = graph.nodes;
const solid = graph.solid_edges;
const feedback = graph.feedback_edges;

// ---------- DAG layers (longest path from sources) ----------
const outMap = Object.fromEntries(nodes.map((n) => [n.id, []]));
const inMap = Object.fromEntries(nodes.map((n) => [n.id, []]));
for (const [a, b] of solid) { outMap[a].push(b); inMap[b].push(a); }
const layer = {};
const indeg = Object.fromEntries(nodes.map((n) => [n.id, inMap[n.id].length]));
const queue = nodes.filter((n) => indeg[n.id] === 0).map((n) => n.id);
for (const id of nodes.map((n) => n.id)) layer[id] = 0;
while (queue.length) {
  const cur = queue.shift();
  for (const nb of outMap[cur]) {
    layer[nb] = Math.max(layer[nb], layer[cur] + 1);
    if (--indeg[nb] === 0) queue.push(nb);
  }
}
const layers = [];
for (const n of nodes) (layers[layer[n.id]] ||= []).push(n.id);
const ORDER = { N01: 0, N02: 1, N03: 2, N04: 3, N05: 4, N06: 5, N07: 6, N08: 7, N09: 8, N10: 9, N11: 10, N12: 11, N13: 12, N14: 13 };
for (const l of layers) l.sort((a, b) => ORDER[a] - ORDER[b]);

// longest path by node count
const best = {};
for (const n of nodes) best[n.id] = { len: 1, prev: null };
const topo = [...nodes].sort((a, b) => layer[a.id] - layer[b.id] || ORDER[a.id] - ORDER[b.id]);
for (const n of topo) for (const nb of outMap[n.id]) if (best[n.id].len + 1 > best[nb].len) best[nb] = { len: best[n.id].len + 1, prev: n.id };
const endId = nodes.map((n) => n.id).reduce((a, b) => (best[a].len >= best[b].len ? a : b));
const longestPath = [];
for (let cur = endId; cur; cur = best[cur].prev) longestPath.unshift(cur);

// ---------- helpers ----------
const nf = new Intl.NumberFormat('en-US');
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
function box(children, { left, top, right, bottom, width, height } = {}) {
  const a = [];
  if (left != null) a.push(`left="${left}"`);
  if (top != null) a.push(`top="${top}"`);
  if (right != null) a.push(`right="${right}"`);
  if (bottom != null) a.push(`bottom="${bottom}"`);
  if (width != null) a.push(`width="${width}"`);
  if (height != null) a.push(`height="${height}"`);
  return `<Positioned ${a.join(' ')}>${children}</Positioned>`;
}
function rect(left, top, width, height, color, extra = '') {
  return box(`<Container color="${color}" ${extra}/>`, { left, top, width, height });
}
const ARROW = {
  right: 'M0 0 L10 5 L0 10 Z',
  down: 'M0 0 L10 0 L5 10 Z',
  up: 'M0 10 L10 10 L5 0 Z',
  left: 'M10 0 L10 10 L0 5 Z',
};
function arrow(x, y, dir, color) {
  return box(
    `<Container width="10" height="10"><ClipPath path="${ARROW[dir]}" viewBox="0 0 10 10"><Container color="${color}"/></ClipPath></Container>`,
    { left: Math.round(x), top: Math.round(y), width: 10, height: 10 },
  );
}
function hLine(x1, x2, y, color, t = 2) {
  const a = Math.min(x1, x2), w = Math.abs(x2 - x1);
  return rect(Math.round(a), Math.round(y - t / 2), Math.round(w), t, color);
}
function vLine(y1, y2, x, color, t = 2) {
  const a = Math.min(y1, y2), h = Math.abs(y2 - y1);
  return rect(Math.round(x - t / 2), Math.round(a), t, Math.round(h), color);
}
function dashesH(x1, x2, y, color, dash = 8, gap = 7) {
  let out = '';
  const dir = x2 >= x1 ? 1 : -1;
  for (let x = x1; dir > 0 ? x < x2 : x > x2; x += dir * (dash + gap)) {
    const w = Math.min(dash, Math.abs(x2 - x));
    out += rect(Math.round(dir > 0 ? x : x - w), Math.round(y - 1), Math.round(w), 2, color);
  }
  return out;
}
function dashesV(y1, y2, x, color, dash = 8, gap = 7) {
  let out = '';
  const dir = y2 >= y1 ? 1 : -1;
  for (let y = y1; dir > 0 ? y < y2 : y > y2; y += dir * (dash + gap)) {
    const h = Math.min(dash, Math.abs(y2 - y));
    out += rect(Math.round(x - 1), Math.round(dir > 0 ? y : y - h), 2, Math.round(h), color);
  }
  return out;
}

// ---------- layout ----------
const W = 1600, H = 1000, PAD = 40;
const NODE_W = 120, NODE_H = 56;
const COL_GAP = 140;
const COL_X = (i) => 40 + i * COL_GAP;
const CENTER_Y = 500, ROW_GAP = 88;
const nodeBox = {};
for (let l = 0; l < layers.length; l++) {
  const ids = layers[l];
  ids.forEach((id, r) => {
    const cy = CENTER_Y + (r - (ids.length - 1) / 2) * ROW_GAP;
    nodeBox[id] = [COL_X(l), cy - NODE_H / 2, COL_X(l) + NODE_W, cy + NODE_H / 2];
  });
}
const nC = (id) => [(nodeBox[id][0] + nodeBox[id][2]) / 2, (nodeBox[id][1] + nodeBox[id][3]) / 2];
const STAGE_COLOR = ['#38BDF8', '#38BDF8', '#A78BFA', '#2DD4BF', '#F59E0B', '#F59E0B', '#F472B6', '#F472B6', '#34D399', '#34D399', '#34D399'];
const nodeColor = (id) => STAGE_COLOR[layer[id]];

const edgePaths = [];
const edgeEls = [];
// adjacent-column solid edges
const gapCount = {};
for (const [a, b] of solid) {
  const la = layer[a], lb = layer[b];
  if (la === lb || lb - la > 1) continue;
  const [ax, ay] = nC(a), [bx, by] = nC(b);
  const gy = Math.round(by);
  if (Math.abs(ay - by) < 1) {
    hLine(ax + NODE_W / 2, bx - NODE_W / 2 - 10, ay, '#8CA0BA');
    edgeEls.push(hLine(ax + NODE_W / 2, bx - NODE_W / 2 - 10, ay, '#8CA0BA'), arrow(bx - NODE_W / 2 - 10, ay - 5, 'right', '#8CA0BA'));
    edgePaths.push({ from: a, to: b, kind: 'solid', points: [[ax + NODE_W / 2, ay], [bx - NODE_W / 2, by]], arrow: { x: bx - NODE_W / 2, y: by, dir: 'right' } });
  } else {
    const k = gapCount[la] = (gapCount[la] || 0) + 1;
    const midX = COL_X(la) + NODE_W + 4 + (k - 1) * 5;
    const path = [[ax + NODE_W / 2, ay], [midX, ay], [midX, by], [bx - NODE_W / 2 - 10, by]];
    edgeEls.push(hLine(ax + NODE_W / 2, midX, ay, '#8CA0BA'), vLine(ay, by, midX, '#8CA0BA'), hLine(midX, bx - NODE_W / 2 - 10, by, '#8CA0BA'), arrow(bx - NODE_W / 2 - 10, by - 5, 'right', '#8CA0BA'));
    edgePaths.push({ from: a, to: b, kind: 'solid', points: path, arrow: { x: bx - NODE_W / 2, y: by, dir: 'right' } });
  }
}
// same-layer solid edges (vertical between stacked nodes)
for (const [a, b] of solid) {
  if (layer[a] !== layer[b]) continue;
  const [ax] = nC(a);
  const topA = nodeBox[a][3], botB = nodeBox[b][1];
  edgeEls.push(vLine(topA, botB - 10, ax, '#8CA0BA'), arrow(ax - 5, botB - 10, 'down', '#8CA0BA'));
  edgePaths.push({ from: a, to: b, kind: 'solid', points: [[ax, topA], [ax, botB]], arrow: { x: ax, y: botB, dir: 'down' } });
}
// long edges (span > 1 column) routed above in separate lanes, exiting through the column gap
let longIdx = 0;
for (const [a, b] of solid) {
  if (layer[b] - layer[a] <= 1) continue;
  const [ax, ay] = nC(a), [bx] = nC(b);
  const laneY = 340 + longIdx * 30;
  const gapX = COL_X(layer[a]) + NODE_W + 8 + longIdx * 10;
  const byTop = nodeBox[b][1];
  const startY = ay;
  const path = [[ax + NODE_W / 2, startY], [gapX, startY], [gapX, laneY], [bx, laneY], [bx, byTop - 10]];
  edgeEls.push(
    hLine(ax + NODE_W / 2, gapX, startY, '#8CA0BA'),
    vLine(startY, laneY, gapX, '#8CA0BA'),
    hLine(gapX, bx, laneY, '#8CA0BA'),
    vLine(laneY, byTop - 10, bx, '#8CA0BA'),
    arrow(bx - 5, byTop - 10, 'down', '#8CA0BA'),
  );
  edgePaths.push({ from: a, to: b, kind: 'solid-long', points: path, arrow: { x: bx, y: byTop, dir: 'down' } });
  longIdx++;
}
// feedback edges below
const FB_COLOR = '#F87171';
const fbLanes = [640, 682];
feedback.forEach(([a, b], i) => {
  const [ax, ay] = nC(a), [bx] = nC(b);
  const y0 = nodeBox[a][3];
  const laneY = fbLanes[i % fbLanes.length];
  const tx = bx + (i === 0 ? -14 : 14);
  const targetY = nodeBox[b][3];
  edgeEls.push(
    dashesV(y0, laneY, ax, FB_COLOR),
    dashesH(ax, tx, laneY, FB_COLOR),
    dashesV(laneY, targetY + 10, tx, FB_COLOR),
    arrow(tx - 5, targetY, 'up', FB_COLOR),
  );
  edgePaths.push({ from: a, to: b, kind: 'feedback', points: [[ax, y0], [ax, laneY], [tx, laneY], [tx, targetY]], arrow: { x: tx, y: targetY, dir: 'up' }, note: i === 0 ? '首轮渲染失败后回到构建' : '检查发现问题后修复' });
});

// ---------- nodes ----------
const nodeEls = nodes.map((n) => {
  const [l, t, r, b] = nodeBox[n.id];
  return box(
    `<Container color="#101A2B" border="2 ${nodeColor(n.id)}" borderRadius="10" alignment="CENTER">` +
      `<Column crossAxisAlignment="CENTER" mainAxisSize="MIN">` +
        text(n.id, { size: 15, color: '#7E90A8', style: 'BOLD' }) +
        `<Container height="2"/>` +
        text(n.label, { size: 22, color: '#F2F7FF', style: 'BOLD' }) +
      `</Column>` +
    `</Container>`,
    { left: l, top: t, width: NODE_W, height: NODE_H },
  );
}).join('');

// ---------- layer labels ----------
const layerLabels = layers.map((ids, l) => box(
  `<Container alignment="CENTER">${text(`L${l}`, { size: 18, color: '#6F829C', style: 'BOLD' })}</Container>`,
  { left: COL_X(l), top: 168, width: NODE_W },
)).join('');

// ---------- header ----------
const header = [
  box(text('从需求到可复现交付', { size: 36, color: '#F2F7FF', style: 'BOLD' }), { left: PAD, top: 24 }),
  box(text('依赖解释图 · 14 节点 · 16 条先决边 + 2 条反馈边 · 从左到右为拓扑层', { size: 20, color: '#93A4BC' }), { left: PAD, top: 72 }),
  box(text('graph.json', { size: 18, color: '#6F829C' }), { right: PAD, top: 32 }),
];

// ---------- legend / bottom ----------
const legend = box(
  `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
    `<Container width="30" height="2" color="#8CA0BA"/>` + `<Container width="6"/>` + text('先决依赖（有向，参与拓扑）', { size: 18, color: '#A9B8CC' }) +
    `<Container width="26"/>` +
    `<Container width="8" height="2" color="${FB_COLOR}"/><Container width="5"/><Container width="8" height="2" color="${FB_COLOR}"/><Container width="5"/><Container width="8" height="2" color="${FB_COLOR}"/>` + `<Container width="6"/>` + text('反馈关系（虚线，不参与排序）', { size: 18, color: '#A9B8CC' }) +
  `</Row>`,
  { left: PAD, top: 846 },
);
const fbNotes = feedback.map(([a, b], i) => box(
  text(`↺ ${a} → ${b}：${i === 0 ? '首轮渲染失败后回到构建' : '检查发现问题后修复'}`, { size: 18, color: '#FCA5A5' }),
  { left: PAD + (i === 0 ? 0 : 420), top: 880 },
)).join('');
const longest = box(
  text(`最长先决路径（按节点数 ${longestPath.length}）：${longestPath.join(' → ')}`, { size: 18, color: '#A9B8CC' }),
  { left: PAD, top: 914 },
);
const crossingNote = box(
  text('交叉线没有连接点时不构成依赖；所有先决箭头只指向右侧或下方，不指回过去的层。', { size: 18, color: '#5E7089' }),
  { left: PAD, top: 950 },
);
const bracket = box(
  text(`14 节点 · ${solid.length} 条先决边 · ${feedback.length} 条反馈边 · 层数 ${layers.length}`, { size: 18, color: '#5E7089' }),
  { right: PAD, top: 950 },
);

const dsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${[...header, layerLabels, ...edgeEls, nodeEls, legend, fbNotes, longest, crossingNote, bracket].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

mkdirSync(dirname(OUT_DSL), { recursive: true });
writeFileSync(OUT_DSL, dsl);
const audit = {
  schema_version: 1,
  task_id: 'A06',
  path_base: 'output_dir',
  generated_at: new Date().toISOString(),
  source: 'inputs/graph.json',
  layout: { canvas: [1600, 1000], layers_left_to_right: true, column_x: layers.map((_, i) => COL_X(i)), node_box_format: '[left, top, right, bottom]' },
  nodes: nodes.map((n) => ({
    id: n.id, label: n.label, layer: layer[n.id],
    in_neighbors: inMap[n.id], out_neighbors: outMap[n.id],
    pixel_box: nodeBox[n.id].map((v) => Math.round(v * 100) / 100),
  })),
  prerequisite_edges: edgePaths.filter((e) => e.kind !== 'feedback').map((e) => ({ from: e.from, to: e.to, kind: e.kind, polyline: e.points.map(([x, y]) => [Math.round(x), Math.round(y)]), arrow: e.arrow })),
  longest_path: {
    nodes: longestPath,
    length_nodes: longestPath.length,
    length_edges: longestPath.length - 1,
    method: 'DP over the solid DAG maximizing node count (alternatives exist where parallel branches have equal depth)',
    alternatives_exist: true,
  },
  feedback_edges: edgePaths.filter((e) => e.kind === 'feedback').map((e) => ({
    from: e.from, to: e.to, represented_as: 'dashed red orthogonal polyline with arrowhead',
    polyline: e.points.map(([x, y]) => [Math.round(x), Math.round(y)]),
    arrow: e.arrow,
    in_dag: false,
    meaning: e.note,
  })),
  legends: { solid: '先决依赖（有向，参与拓扑）', feedback: '反馈关系（虚线，不参与排序）' },
};
writeFileSync(OUT_JSON, JSON.stringify(audit, null, 2));
console.log(`wrote ${OUT_DSL}, ${OUT_JSON}`);
console.log('layers:', layers.map((ids, i) => `L${i}:${ids.join(',')}`).join(' | '));
console.log('longest:', longestPath.join(' -> '));
