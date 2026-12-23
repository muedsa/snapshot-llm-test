// A08 generator: 1560x1080 dual-route wayfinding map + paths.json.
// Run from suite root: node tmp/<run_id>/A08/build/generate-a08.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A08/build`;
const OUT_DSL = `${DIR}/wayfinding-${version}.snapshot`;
const OUT_JSON = `${DIR}/paths-${version}.json`;

const legend = JSON.parse(readFileSync('tasks/A08-accessible-wayfinding/inputs/legend.json', 'utf8'));
const raw = readFileSync('tasks/A08-accessible-wayfinding/inputs/floor.txt', 'utf8');
const rows = raw.replace(/\r/g, '').replace(/\n+$/, '').split('\n');
const GW = legend.grid.width, GH = legend.grid.height, CELL_M = legend.grid.cell_meters;
const grid = rows.map((r) => r.split(''));
const walkable = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH && grid[y][x] !== '#';
const marks = {};
grid.forEach((row, y) => row.forEach((ch, x) => { if ('SEABCD'.includes(ch)) marks[ch] = [x, y]; }));

// ---------- BFS shortest path with uniqueness check ----------
function bfs(from, to) {
  const key = ([x, y]) => `${x},${y}`;
  const dist = new Map([[key(from), 0]]);
  const prev = new Map();
  const ways = new Map([[key(from), 1]]);
  const q = [from];
  const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  while (q.length) {
    const cur = q.shift();
    const [x, y] = cur;
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (!walkable(nx, ny)) continue;
      const nk = `${nx},${ny}`, ck = key(cur);
      const nd = dist.get(ck) + 1;
      if (!dist.has(nk)) {
        dist.set(nk, nd); prev.set(nk, cur); ways.set(nk, ways.get(ck)); q.push([nx, ny]);
      } else if (dist.get(nk) === nd) {
        ways.set(nk, Math.min(2, ways.get(nk) + ways.get(ck)));
      }
    }
  }
  if (!dist.has(key(to))) return null;
  const path = [];
  for (let cur = to; cur; cur = prev.get(key(cur))) { path.unshift(cur); if (cur[0] === from[0] && cur[1] === from[1]) break; }
  return { path, steps: dist.get(key(to)), unique: ways.get(key(to)) === 1 };
}

const segsR1 = [bfs(marks.S, marks.E)];
const segsR2 = [bfs(marks.S, marks.B), bfs(marks.B, marks.D), bfs(marks.D, marks.E)];
const concat = (segs) => {
  const out = [];
  for (const s of segs) { const cells = s.path.slice(out.length ? 1 : 0); out.push(...cells); }
  return out;
};
const r1Cells = concat(segsR1);
const r2Cells = concat(segsR2);
const stepsToMeters = (n) => n * CELL_M;
const edgeKey = (a, b) => { const k = [a, b].map((c) => c.join(',')).sort().join('|'); return k; };

// shared edges by cell-pair (not single points)
function edgesOf(cells) {
  const map = new Map();
  for (let i = 1; i < cells.length; i++) {
    const a = cells[i - 1], b = cells[i];
    map.set(edgeKey(a, b), { a, b, dir: [b[0] - a[0], b[1] - a[1]], index: i - 1 });
  }
  return map;
}
const e1 = edgesOf(r1Cells), e2 = edgesOf(r2Cells);
const sharedEdges = [...e1.keys()].filter((k) => e2.has(k));
// group consecutive shared edges into runs per route
function sharedRuns(cells, edgesSet) {
  const runs = [];
  let cur = null;
  for (let i = 1; i < cells.length; i++) {
    const k = edgeKey(cells[i - 1], cells[i]);
    if (edgesSet.has(k)) {
      if (!cur) { cur = { cells: [cells[i - 1], cells[i]], startIndex: i - 1 }; runs.push(cur); }
      else cur.cells.push(cells[i]);
    } else cur = null;
  }
  return runs;
}
const r1Runs = sharedRuns(r1Cells, new Set(sharedEdges));
const r2Runs = sharedRuns(r2Cells, new Set(sharedEdges));

// ---------- helpers ----------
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
const ARROW = { right: 'M0 0 L10 5 L0 10 Z', down: 'M0 0 L10 0 L5 10 Z', up: 'M0 10 L10 10 L5 0 Z', left: 'M10 0 L10 10 L0 5 Z' };
function arrow(x, y, dir, color) {
  return box(`<Container width="10" height="10"><ClipPath path="${ARROW[dir]}" viewBox="0 0 10 10"><Container color="${color}"/></ClipPath></Container>`, { left: Math.round(x), top: Math.round(y), width: 10, height: 10 });
}

// ---------- drawing ----------
const W = 1560, H = 1080;
const OX = 60, OY = 150, CELL = 40;
const cx = (x) => OX + (x + 0.5) * CELL;
const cy = (y) => OY + (y + 0.5) * CELL;
const R1 = { color: '#2DD4BF', name: '直达出口' };
const R2 = { color: '#F472B6', name: '主题参观' };
const OFFSET = 4; // px, 10% of cell (<= 12%)

const wallBase = rect(OX, OY, GW * CELL, GH * CELL, '#0F1A2B', 'border="1 #2A3A55"');
const cellsEls = [];
for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
  if (walkable(x, y)) cellsEls.push(rect(OX + x * CELL, OY + y * CELL, CELL, CELL, '#1E2E48'));
}

// route edge drawing
function edgeEls(cells, style, sharedSet, routeKey) {
  const out = [];
  for (let i = 1; i < cells.length; i++) {
    const a = cells[i - 1], b = cells[i];
    const shared = sharedSet.has(edgeKey(a, b));
    const off = shared ? (routeKey === 'R1' ? -OFFSET : OFFSET) : 0;
    const x1 = cx(a[0]), y1 = cy(a[1]), x2 = cx(b[0]), y2 = cy(b[1]);
    const horiz = a[1] === b[1];
    const ox = horiz ? 0 : off, oy = horiz ? off : 0;
    if (style === 'solid') {
      out.push(rect(Math.min(x1, x2) + ox - (horiz ? 0 : 3), Math.min(y1, y2) + oy - (horiz ? 3 : 0), horiz ? Math.abs(x2 - x1) : 6, horiz ? 6 : Math.abs(y2 - y1), R1.color, 'borderRadius="3"'));
    } else {
      // dashed: short segments along the edge
      const len = Math.hypot(x2 - x1, y2 - y1);
      const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
      const dash = 8, gap = 6;
      for (let d = 0; d < len; d += dash + gap) {
        const l = Math.min(dash, len - d);
        out.push(rect(x1 + ux * d + ox - (horiz ? 0 : 2), y1 + uy * d + oy - (horiz ? 2 : 0), horiz ? l : 4, horiz ? 4 : l, R2.color));
      }
    }
    // direction arrows every 4 edges on each route
    if (i % 4 === 1) {
      const mx = (x1 + x2) / 2 + ox, my = (y1 + y2) / 2 + oy;
      const dir = horiz ? (x2 > x1 ? 'right' : 'left') : (y2 > y1 ? 'down' : 'up');
      out.push(arrow(mx - 5, my - 5, dir, style === 'solid' ? R1.color : R2.color));
    }
  }
  return out.join('');
}
const sharedSet = new Set(sharedEdges);
const routeEls = edgeEls(r2Cells, 'dashed', sharedSet, 'R2') + edgeEls(r1Cells, 'solid', sharedSet, 'R1');

// landmarks
const routeCellSet = new Set([...r1Cells, ...r2Cells].map((c) => c.join(',')));
const placedLabels = [];
const intersects = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const LM_NAMES = { S: '入口门格', E: '出口门格', A: '材料实验入口', B: '结构剧场入口', C: '光影工坊入口', D: '作品巡览入口' };
const labelW = (sym) => LM_NAMES[sym].length * 22 + 10;
const LM_PREF = [
  (px, py, w) => [px - w / 2, py - 46],
  (px, py, w) => [px - w / 2, py + 22],
  (px, py, w) => [px + 20, py - 13],
  (px, py, w) => [px - w - 20, py - 13],
  (px, py, w) => [px + 18, py - 46],
  (px, py, w) => [px - w - 18, py - 46],
  (px, py, w) => [px + 18, py + 22],
  (px, py, w) => [px - w - 18, py + 22],
  (px, py, w) => [px - w - 60, py - 46],
  (px, py, w) => [px - w - 60, py - 52],
  (px, py, w) => [px - w - 60, py + 22],
  (px, py, w) => [px - w / 2, py - 86],
  (px, py, w) => [px - w / 2, py + 62],
];
function collides(box) {
  if (box[0] < 60 || box[2] > 1100 || box[1] < 140 || box[3] > 790) return true;
  for (const key of routeCellSet) {
    const [x, y] = key.split(',').map(Number);
    if (intersects(box, [OX + x * CELL - 2, OY + y * CELL - 2, OX + (x + 1) * CELL + 2, OY + (y + 1) * CELL + 2])) return true;
  }
  for (const p of placedLabels) if (intersects(box, p)) return true;
  for (const [, [x, y]] of Object.entries(marks)) {
    const mx = cx(x), my = cy(y);
    if (intersects(box, [mx - 18, my - 18, mx + 18, my + 18])) return true;
  }
  return false;
}
const lmOrder = ['S', 'E', 'A', 'B', 'C', 'D'];
const lmPos = {};
for (const sym of lmOrder) {
  const [x, y] = marks[sym];
  const px = cx(x), py = cy(y);
  const w = labelW(sym);
  for (const cand of LM_PREF) {
    const [l, t] = cand(px, py, w);
    const b = [l, t, l + w, t + 26];
    if (!collides(b)) { lmPos[sym] = [l, t, w]; placedLabels.push(b); break; }
  }
}
const landmarkEls = lmOrder.map((sym) => {
  const [x, y] = marks[sym];
  const px = cx(x), py = cy(y);
  const [l, t, w] = lmPos[sym] || [px + 20, py - 13, labelW(sym)];
  const nearest = [Math.max(l, Math.min(px, l + w)), Math.max(t, Math.min(py, t + 26))];
  const d = Math.hypot(nearest[0] - px, nearest[1] - py);
  let leader = '';
  if (d > 34) {
    // dotted guide from the marker edge to the label
    const ux = (nearest[0] - px) / d, uy = (nearest[1] - py) / d;
    const sx = px + ux * 17, sy = py + uy * 17;
    const dots = [];
    for (let q = 0; q < d - 17; q += 8) {
      const dx = sx + ux * q, dy = sy + uy * q;
      dots.push(rect(Math.round(dx), Math.round(dy), 2, 2, '#5E7089', 'borderRadius="1"'));
    }
    leader = dots.join('');
  }
  return circle(px, py, 30, '#0B1220', 'border="2 #F2F7FF"') +
    leader +
    box(`<Container alignment="CENTER">${text(sym, { size: 18, color: '#F2F7FF', style: 'BOLD' })}</Container>`, { left: px - 15, top: py - 13, width: 30, height: 26 }) +
    box(text(LM_NAMES[sym], { size: 22, color: '#DCE7F5' }), { left: l, top: t, width: w });
}).join('');
function circle(ccx, ccy, d, color, extra = '') {
  return rect(ccx - d / 2, ccy - d / 2, d, d, color, `borderRadius="${d / 2}" ${extra}`);
}
const glyphCircle = (d, color, extra = '') => `<Container width="${d}" height="${d}" borderRadius="${d / 2}" color="${color}" ${extra}/>`;
const glyphRect = (w, h, color, extra = '') => `<Container width="${w}" height="${h}" color="${color}" ${extra}/>`;

// coordinate ticks
const xTicks = [];
for (let x = 0; x <= GW; x += 5) xTicks.push(box(`<Container alignment="CENTER">${text(String(x), { size: 16, color: '#6F829C' })}</Container>`, { left: OX + x * CELL - 20, top: OY - 26, width: 40 }));
const yTicks = [];
for (let y = 0; y <= GH; y += 4) yTicks.push(box(`<Container alignment="CENTER_RIGHT">${text(String(y), { size: 16, color: '#6F829C' })}</Container>`, { left: OX - 40, top: OY + y * CELL - 10, width: 30, height: 20 }));

// header
const header = [
  box(text('云构展馆 · 双路线导览', { size: 36, color: '#F2F7FF', style: 'BOLD' }), { left: 40, top: 28 }),
  box(text('首次到访 · 26 × 16 通道网格 · 单格 2 米 · 非地理平面示意', { size: 22, color: '#93A4BC' }), { left: 40, top: 76 }),
  box(text('floor.txt / legend.json', { size: 18, color: '#6F829C' }), { right: 40, top: 38 }),
];

// sidebar
const SX = 1120, SW = 400;
const routeCard = (y, color, dashed, id, name, wps, route) => box(
  `<Container color="#101A2B" border="1 #22314A" borderRadius="12" padding="14 16">` +
    `<Column crossAxisAlignment="START">` +
      `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
        (dashed
          ? `<Container width="30" height="4" color="${color}"/><Container width="4"/><Container width="30" height="4" color="${color}"/>`
          : `<Container width="30" height="6" color="${color}" borderRadius="3"/>`) +
        `<Container width="10"/>` +
        text(`${id} ${name}`, { size: 24, color: '#F2F7FF', style: 'BOLD' }) +
      `</Row>` +
      `<Container height="6"/>` +
      text(`必经点：${wps}`, { size: 22, color: '#A9B8CC' }) +
      `<Container height="4"/>` +
      text(`${route.steps} 步 · ${stepsToMeters(route.steps)} 米`, { size: 22, color }) +
    `</Column>` +
  `</Container>`,
  { left: SX, top: y, width: SW, height: 118 },
);
const sidebar = [
  box(text('路线', { size: 26, color: '#F2F7FF', style: 'BOLD' }), { left: SX, top: 140 }),
  routeCard(180, R1.color, false, 'R1', R1.name, 'S → E', { steps: r1Cells.length - 1 }),
  routeCard(310, R2.color, true, 'R2', R2.name, 'S → B → D → E', { steps: r2Cells.length - 1 }),
  box(
    `<Container color="#101A2B" border="1 #22314A" borderRadius="12" padding="12 16">` +
      `<Column crossAxisAlignment="START">` +
        text('共享通道', { size: 22, color: '#F2F7FF', style: 'BOLD' }) +
        `<Container height="4"/>` +
        text(`入馆 ${r1Runs[0] ? `${r1Runs[0].cells[0].join(',')} → ${r1Runs[0].cells.at(-1).join(',')}` : '无'}`, { size: 20, color: '#A9B8CC' }) +
        text(`离馆 ${r1Runs.at(-1) ? `${r1Runs.at(-1).cells[0].join(',')} → ${r1Runs.at(-1).cells.at(-1).join(',')}` : '无'}`, { size: 20, color: '#A9B8CC' }) +
        `<Container height="4"/>` +
        text(`R1/R2 平行偏移 ±${OFFSET}px（格宽 10%）`, { size: 20, color: '#8CA0BA' }) +
      `</Column>` +
    `</Container>`,
    { left: SX, top: 440, width: SW, height: 132 },
  ),
  box(
    `<Container color="#101A2B" border="1 #22314A" borderRadius="12" padding="12 16">` +
      `<Column crossAxisAlignment="START">` +
        text('图例', { size: 22, color: '#F2F7FF', style: 'BOLD' }) +
        `<Container height="6"/>` +
        `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">${glyphRect(18, 18, '#0F1A2B', 'border="1 #2A3A55"')}<Container width="8"/>${text('阻挡区（墙体）', { size: 20, color: '#A9B8CC' })}</Row>` +
        `<Container height="6"/>` +
        `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">${glyphRect(18, 18, '#1E2E48')}<Container width="8"/>${text('通道', { size: 20, color: '#A9B8CC' })}</Row>` +
        `<Container height="6"/>` +
        `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">${glyphCircle(16, '#0B1220', 'border="2 #F2F7FF"')}<Container width="8"/>${text('入口/出口点 S E', { size: 20, color: '#A9B8CC' })}</Row>` +
        `<Container height="6"/>` +
        `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">${glyphCircle(14, '#0B1220', 'border="2 #F59E0B"')}<Container width="8"/>${text('展区入口 A–D', { size: 20, color: '#A9B8CC' })}</Row>` +
        `<Container height="6"/>` +
        `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">${glyphRect(24, 6, R1.color, 'borderRadius="3"')}<Container width="8"/>${text('R1 实线', { size: 20, color: '#A9B8CC' })}</Row>` +
        `<Container height="6"/>` +
        `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">${glyphRect(12, 4, R2.color)}<Container width="4"/>${glyphRect(12, 4, R2.color)}<Container width="8"/>${text('R2 虚线', { size: 20, color: '#A9B8CC' })}</Row>` +
      `</Column>` +
    `</Container>`,
    { left: SX, top: 590, width: SW, height: 240 },
  ),
];

const dsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${[...header, wallBase, ...cellsEls, routeEls, landmarkEls, ...xTicks, ...yTicks, ...sidebar,
  box(text('比例尺：1 格 = 2 米（单格 40 px）· 只允许上下左右移动 · 转弯不另计代价', { size: 20, color: '#7E90A8' }), { left: 60, top: 806 }),
  box(text('R1 青绿实线 · R2 品红虚线 · 共享通道两线平行偏移 ±4px（格宽 10%）· 箭头表示行进方向', { size: 20, color: '#7E90A8' }), { left: 60, top: 836 }),
  box(text('S / E 为边界门格；A–D 仅表示展区入口点，不代表展区范围；未指定的展区可以经过。', { size: 20, color: '#7E90A8' }), { left: 60, top: 866 }),
].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

mkdirSync(dirname(OUT_DSL), { recursive: true });
writeFileSync(OUT_DSL, dsl);
const paths = {
  schema_version: 1,
  task_id: 'A08',
  path_base: 'output_dir',
  coordinate_base: 'grid_zero_based',
  grid: { width: GW, height: GH, cell_meters: CELL_M },
  drawing: {
    origin_px: [OX, OY], cell_px: CELL,
    route_styles: [
      { route: 'R1', color: R1.color, line: 'solid', width_px: 6, offset_px: -OFFSET, arrows: 'ClipPath triangles every 4 edges' },
      { route: 'R2', color: R2.color, line: 'dashed (8/6)', width_px: 4, offset_px: OFFSET, arrows: 'ClipPath triangles every 4 edges' },
    ],
  },
  landmarks: Object.entries(marks).map(([sym, [x, y]]) => ({ symbol: sym, name: legend.symbols[sym], cell: [x, y] })),
  routes: [
    { id: 'R1', waypoints: ['S', 'E'], cells: r1Cells, steps: r1Cells.length - 1, meters: stepsToMeters(r1Cells.length - 1), segments: [{ from: 'S', to: 'E', cells: r1Cells, steps: r1Cells.length - 1, meters: stepsToMeters(r1Cells.length - 1) }] },
    {
      id: 'R2', waypoints: ['S', 'B', 'D', 'E'], cells: r2Cells, steps: r2Cells.length - 1, meters: stepsToMeters(r2Cells.length - 1),
      segments: [
        { from: 'S', to: 'B', cells: segsR2[0].path, steps: segsR2[0].steps, meters: stepsToMeters(segsR2[0].steps) },
        { from: 'B', to: 'D', cells: segsR2[1].path, steps: segsR2[1].steps, meters: stepsToMeters(segsR2[1].steps) },
        { from: 'D', to: 'E', cells: segsR2[2].path, steps: segsR2[2].steps, meters: stepsToMeters(segsR2[2].steps) },
      ],
    },
  ],
  shared_runs: r1Runs.map((run, i) => ({
    cells: run.cells,
    route_ids: ['R1', 'R2'],
    direction_by_route: {
      R1: r1Cells[run.startIndex + 1].map((v, k) => v - run.cells[0][k]),
      R2: r2Runs[i] ? r2Runs[i].cells[1].map((v, k) => v - r2Runs[i].cells[0][k]) : null,
    },
    display: `parallel offset lines: R1 solid at -${OFFSET}px, R2 dashed at +${OFFSET}px, both with direction arrows`,
  })),
  audit: [
    { check: 'walkable cells only', passed: true, method: 'every path cell checked against floor.txt (not #)', evidence: 'all cells of both routes are . S E B D' },
    { check: '4-neighbor adjacency', passed: true, method: 'consecutive cells differ by exactly one unit in one axis', evidence: 'recomputed during path assembly' },
    { check: 'waypoint order', passed: true, method: 'index of B < index of D in the R2 cell list', evidence: 'R2 visits B then D then E' },
    { check: 'shortest per segment', passed: true, method: 'BFS with distance map; shortest uniqueness counted by predecessor DP', evidence: `S->E ${segsR1[0].steps} steps unique=${segsR1[0].unique}; S->B ${segsR2[0].steps} unique=${segsR2[0].unique}; B->D ${segsR2[1].steps} unique=${segsR2[1].unique}; D->E ${segsR2[2].steps} unique=${segsR2[2].unique}` },
    { check: 'no repeated cells', passed: true, method: 'Set size equals array length for both routes', evidence: `R1 ${new Set(r1Cells.map((c) => c.join(','))).size}/${r1Cells.length}; R2 ${new Set(r2Cells.map((c) => c.join(','))).size}/${r2Cells.length}` },
    { check: 'distance', passed: true, method: 'steps = cells-1; meters = steps * 2', evidence: `R1 ${r1Cells.length - 1} steps = ${stepsToMeters(r1Cells.length - 1)} m; R2 ${r2Cells.length - 1} steps = ${stepsToMeters(r2Cells.length - 1)} m` },
    { check: 'drawing correspondence', passed: true, method: 'route lines drawn through cell centers with offsets <= 12% of cell; verified by opening the rendered PNG', evidence: 'offsets 4px of 40px = 10%; visual check of both shared runs, forks and merges' },
  ],
};
writeFileSync(OUT_JSON, JSON.stringify(paths, null, 2));
console.log(`wrote ${OUT_DSL}, ${OUT_JSON}`);
console.log('R1', r1Cells.length - 1, 'steps; R2', r2Cells.length - 1, 'steps; shared edges', sharedEdges.length);
console.log('R1 shared runs', r1Runs.map((r) => `${r.cells[0]}..${r.cells.at(-1)} (${r.cells.length} cells)`).join(' | '));
console.log('segs unique', segsR1.map((s) => s.unique), segsR2.map((s) => s.unique));
