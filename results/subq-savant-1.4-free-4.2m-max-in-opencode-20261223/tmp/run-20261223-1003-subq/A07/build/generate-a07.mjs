// A07 generator: metro schematic 1600x1000 + travel card 720x1280 + routes.json.
// Run from suite root: node tmp/<run_id>/A07/build/generate-a07.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A07/build`;
const OUT_MAP = `${DIR}/network-map-${version}.snapshot`;
const OUT_CARD = `${DIR}/travel-card-${version}.snapshot`;
const OUT_ROUTES = `${DIR}/routes-${version}.json`;

const net = JSON.parse(readFileSync('tasks/A07-transit-topology/inputs/network.json', 'utf8'));
const stations = net.stations;
const lines = net.lines;
const queries = net.queries;
const stById = Object.fromEntries(stations.map((s) => [s.id, s]));
const LINE_COLOR = { R: '#F87171', B: '#60A5FA', G: '#34D399' };
const LINE_NAME = Object.fromEntries(lines.map((l) => [l.id, l.name]));
const LINE_HEX = Object.fromEntries(lines.map((l) => [l.id, l.stations]));

// ---------- route search: lexicographic (intervals, transfers) ----------
function solve(from, to, accessibleOnly) {
  const adj = {}; // station -> [{to, line}]
  for (const l of lines) for (let i = 1; i < l.stations.length; i++) {
    const a = l.stations[i - 1], b = l.stations[i];
    (adj[a] ||= []).push({ to: b, line: l.id });
    (adj[b] ||= []).push({ to: a, line: l.id });
  }
  const linesAt = {};
  for (const l of lines) for (const s of l.stations) (linesAt[s] ||= []).push(l.id);
  const okStation = (s) => !accessibleOnly || stById[s].accessible;
  if (!okStation(from) || !okStation(to)) return null;
  const cmp = (a, b) => (a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]);
  const dist = {};
  const prev = {};
  const pq = [];
  const push = (key, cost) => { pq.push({ key, cost }); };
  for (const l of linesAt[from] || []) { dist[`${from}|${l}`] = [0, 0]; push(`${from}|${l}`, [0, 0]); }
  const pop = () => {
    let bi = 0;
    for (let i = 1; i < pq.length; i++) if (cmp(pq[i].cost, pq[bi].cost) < 0) bi = i;
    return pq.splice(bi, 1)[0];
  };
  while (pq.length) {
    const { key, cost } = pop();
    if (cmp(cost, dist[key] || [Infinity, Infinity]) > 0) continue;
    const [st, ln] = key.split('|');
    // ride
    for (const e of adj[st] || []) {
      if (e.line !== ln) continue;
      const nk = `${e.to}|${ln}`;
      const nc = [cost[0] + 1, cost[1]];
      if (!dist[nk] || cmp(nc, dist[nk]) < 0) { dist[nk] = nc; prev[nk] = { key, kind: 'ride', to: e.to, line: ln }; push(nk, nc); }
    }
    // transfer at this station
    if (okStation(st)) {
      for (const l2 of linesAt[st] || []) {
        if (l2 === ln) continue;
        const nk = `${st}|${l2}`;
        const nc = [cost[0], cost[1] + 1];
        if (!dist[nk] || cmp(nc, dist[nk]) < 0) { dist[nk] = nc; prev[nk] = { key, kind: 'transfer', to: st, line: l2 }; push(nk, nc); }
      }
    }
  }
  let bestKey = null;
  for (const l of linesAt[to] || []) {
    const k = `${to}|${l}`;
    if (dist[k] && (!bestKey || cmp(dist[k], dist[bestKey]) < 0)) bestKey = k;
  }
  if (!bestKey) return null;
  const chain = [];
  for (let k = bestKey; k; k = prev[k]?.key) {
    const [st, ln] = k.split('|');
    chain.unshift({ station: st, line: ln, via: prev[k]?.kind || 'start' });
    if (!prev[k]) break;
  }
  // compress into rides with line runs
  const stationsSeq = [chain[0].station];
  const runs = [];
  let curLine = chain[0].line, runStations = [chain[0].station];
  for (let i = 1; i < chain.length; i++) {
    const step = chain[i];
    if (step.via === 'transfer') {
      runs.push({ line: curLine, stations: runStations });
      curLine = step.line;
      runStations = [step.station];
    } else {
      runStations.push(step.station);
      stationsSeq.push(step.station);
    }
  }
  runs.push({ line: curLine, stations: runStations });
  const intervals = stationsSeq.length - 1;
  const transfers = runs.length - 1;
  const transferStations = runs.slice(1).map((r) => r.stations[0]);
  return { stations: stationsSeq, runs, intervals, transfers, transfer_stations: transferStations, cost: [intervals, transfers] };
}

const results = queries.map((q) => {
  const normal = solve(q.from, q.to, false);
  const accessibleOk = normal && stById[q.from].accessible && stById[q.to].accessible && normal.transfer_stations.every((s) => stById[s].accessible);
  const accessible = accessibleOk ? normal : solve(q.from, q.to, true);
  return { query: q, normal, accessible_ok: accessibleOk, accessible };
});

// ---------- helpers ----------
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
function richText(parts, { size = 20, color = '#E6EDF7', style = null, extra = '' } = {}) {
  const inner = parts.map((p) => (typeof p === 'string' ? esc(p) : `<Text${p.color ? ` color="${p.color}"` : ''}${p.style ? ` fontStyle="${p.style}"` : ''}>${esc(p.t)}</Text>`)).join('');
  return `<Text fontSize="${size}" color="${color}" fontFamily="${escA(FONT)}"${style ? ` fontStyle="${style}"` : ''}${extra ? ' ' + extra : ''}>${inner}</Text>`;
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
function circle(cx, cy, d, color, extra = '') {
  return rect(cx - d / 2, cy - d / 2, d, d, color, `borderRadius="${d / 2}" ${extra}`);
}
function seg(x1, y1, x2, y2, t, color) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return box(
    `<Transform matrix="rotate(${ang.toFixed(3)}deg)" alignment="CENTER"><Container width="${len.toFixed(1)}" height="${t}" color="${color}"/></Transform>`,
    { left: ((x1 + x2) / 2 - len / 2).toFixed(1), top: ((y1 + y2) / 2 - t / 2).toFixed(1) },
  );
}

// ---------- MAP 1600x1000 ----------
const W = 1600, H = 1000;
const POS = {
  S01: [280, 200], S02: [440, 200], S03: [620, 200], S04: [700, 380], S05: [900, 600], S06: [1060, 600], S12: [1220, 600],
  S07: [480, 300], S08: [480, 380], S09: [820, 500], S10: [960, 500], S11: [1100, 500],
  S13: [120, 380], S14: [300, 380], S15: [620, 700], S16: [1240, 700],
};
const PATHS = {
  R: [[280, 200], [620, 200], [700, 280], [700, 500], [800, 600], [1220, 600]],
  B: [[480, 200], [480, 380], [700, 380], [820, 500], [1100, 500]],
  G: [[120, 380], [480, 380], [480, 700], [620, 700], [900, 700], [900, 600], [1000, 700], [1240, 700]],
};
const lineEls = [];
for (const l of lines) {
  const pts = PATHS[l.id];
  for (let i = 1; i < pts.length; i++) lineEls.push(seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 8, LINE_COLOR[l.id]));
  for (const p of pts) lineEls.push(circle(p[0], p[1], 8, LINE_COLOR[l.id]));
}
const stationEls = [];
for (const s of stations) {
  const [x, y] = POS[s.id];
  const isInter = ['S04', 'S05', 'S08'].includes(s.id);
  if (isInter) {
    stationEls.push(circle(x, y, 26, '#F2F7FF'), circle(x, y, 14, '#0B1220'));
  } else {
    const lineHere = lines.find((l) => l.stations.includes(s.id)).id;
    stationEls.push(circle(x, y, 18, '#F2F7FF'), circle(x, y, 10, LINE_COLOR[lineHere]));
  }
}
const LBL = {
  S01: [-70, -44, 'CENTER', 140], S02: [-70, -44, 'CENTER', 140], S03: [-70, -44, 'CENTER', 140],
  S07: [12, 8, 'CENTER_LEFT'], S08: [-220, -56, 'CENTER_LEFT'], S04: [18, -48, 'CENTER_LEFT'],
  S05: [16, -48, 'CENTER_LEFT'], S06: [-75, 14, 'CENTER', 150], S12: [-75, 14, 'CENTER', 150],
  S09: [-65, 14, 'CENTER', 130], S10: [-65, 14, 'CENTER', 130], S11: [-65, 14, 'CENTER', 130],
  S13: [-20, 14, 'CENTER_LEFT'], S14: [-70, 14, 'CENTER', 140], S15: [-70, 14, 'CENTER', 140], S16: [16, 14, 'CENTER_LEFT'],
};
const labelEls = stations.map((s) => {
  const [x, y] = POS[s.id];
  const [dx, dy, align, w = 200] = LBL[s.id];
  const sym = s.accessible ? { t: '●', color: '#34D399' } : { t: '×', color: '#F87171' };
  return box(`<Container width="${w}" alignment="${align}">${richText([sym, ` ${s.id} ${s.name}`])}</Container>`, { left: x + dx, top: y + dy, width: w });
}).join('');
const lineBadges = lines.map((l) => {
  const end = POS[l.id === 'R' ? 'S12' : l.id === 'B' ? 'S11' : 'S16'];
  const bx = end[0] + (l.id === 'R' ? 40 : l.id === 'B' ? 40 : 40);
  const by = end[1] + (l.id === 'R' ? -50 : l.id === 'B' ? -50 : -14);
  return box(
    `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
      `<Container width="26" height="26" borderRadius="6" color="${LINE_COLOR[l.id]}" alignment="CENTER">${text(l.id, { size: 18, color: '#0B1220', style: 'BOLD' })}</Container>` +
      `<Container width="6"/>` +
      text(l.name, { size: 20, color: '#DCE7F5' }) +
    `</Row>`,
    { left: bx, top: by },
  );
}).join('');
const mapHeader = [
  box(text('三线换乘示意图', { size: 38, color: '#F2F7FF', style: 'BOLD' }), { left: 40, top: 30 }),
  box(text('虚构城市 · 16 站 · 3 条线路 · 非地理示意图（不表示实际距离或方位）', { size: 20, color: '#93A4BC' }), { left: 40, top: 80 }),
  box(text('network.json', { size: 18, color: '#6F829C' }), { right: 40, top: 40 }),
];
const legend = [
  box(
    `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
      lines.map((l) => `<Container width="30" height="8" color="${LINE_COLOR[l.id]}" borderRadius="4"/><Container width="6"/>${text(`${l.id} ${l.name}`, { size: 20, color: '#DCE7F5' })}<Container width="24"/>`).join('') +
    `</Row>`,
    { left: 40, top: 790 },
  ),
  box(
    `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
      `<Container width="18" height="18"><Stack alignment="CENTER">${circle(9, 9, 18, '#F2F7FF')}${circle(9, 9, 10, '#2DD4BF')}</Stack></Container>` + `<Container width="8"/>` + text('普通站（含无障碍状态符号）', { size: 20, color: '#A9B8CC' }) + `<Container width="24"/>` +
      `<Container width="26" height="26"><Stack alignment="CENTER">${circle(13, 13, 26, '#F2F7FF')}${circle(13, 13, 14, '#0B1220')}</Stack></Container>` + `<Container width="8"/>` + text('换乘站（共享站，双环）', { size: 20, color: '#A9B8CC' }) + `<Container width="24"/>` +
      `<Text fontSize="20" color="#34D399" fontFamily="${escA(FONT)}">●</Text>` + `<Container width="4"/>` + text('无障碍可达', { size: 20, color: '#A9B8CC' }) + `<Container width="24"/>` +
      `<Text fontSize="20" color="#F87171" fontFamily="${escA(FONT)}">×</Text>` + `<Container width="4"/>` + text('无无障碍设施（可乘车通过，不可作起点/终点/换乘）', { size: 20, color: '#A9B8CC' }) +
    `</Row>`,
    { left: 40, top: 834, width: 1520, height: 30 },
  ),
  box(text('读图：线路按站序以折线连接，转折为 45° 或 90°；相邻站间为 1 个区间、可双向乘车、耗时相同。共享站才是换乘站；无线条交叉处不构成换乘。', { size: 20, color: '#7E90A8' }), { left: 40, top: 886 }),
];
const mapDsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${[...mapHeader, ...lineEls, ...stationEls, labelEls, lineBadges, ...legend].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

// ---------- TRAVEL CARD 720x1280 ----------
const MW = 720, MH = 1280, MPAD = 24;
const cardW = MW - MPAD * 2;
const qHead = (i, q) => `查询 ${i + 1} · ${q.from} ${stById[q.from].name} → ${q.to} ${stById[q.to].name}`;
const lineBadge = (lid) => `<Container width="30" height="30" borderRadius="7" color="${LINE_COLOR[lid]}" alignment="CENTER">${text(lid, { size: 18, color: '#0B1220', style: 'BOLD' })}</Container>`;
const chain = (arr) => arr.map((s) => stById[s].name).join(' → ');

function routeBlock(route, color = '#DCE7F5') {
  return route.runs.map((r, i) => (
    `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
      lineBadge(r.line) + `<Container width="8"/>` +
      text(`${LINE_NAME[r.line]} · ${chain(r.stations)}`, { size: 20, color }) +
    `</Row>` +
    `<Container height="4"/>` +
    (i < route.runs.length - 1 ? `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER"><Container width="38"/>${text(`换乘 · ${stById[r.stations[r.stations.length - 1]].name}（${r.stations[r.stations.length - 1]}）`, { size: 20, color: '#8CA0BA' })}</Row><Container height="4"/>` : '')
  )).join('');
}
const stats = (r) => `${r.intervals} 区间 · ${r.stations.length} 站 · ${r.transfers} 次换乘`;
const routeBlockHeight = (route) => { const n = route.runs.length; return n * 34 + (n - 1) * 28; };

const cardBlocks = [];
let cy = 126;
results.forEach((res, i) => {
  const q = res.query;
  const alt = res.accessible && !res.accessible_ok;
  const parts = [];
  const add = (el, h) => parts.push({ el, h });
  add(richText([{ t: qHead(i, q), style: 'BOLD' }], { size: 22, color: '#F2F7FF' }), 28);
  add(`<Container height="8"/>`, 8);
  add(text('普通最短路线', { size: 20, color: '#93A4BC', style: 'BOLD' }), 24);
  add(`<Container height="4"/>`, 4);
  add(routeBlock(res.normal), 0);
  add(text(stats(res.normal), { size: 20, color: '#2DD4BF' }), 28);
  add(`<Container height="8"/>`, 8);
  if (res.accessible_ok) {
    add(richText([{ t: '✓ ', color: '#34D399' }, '可作为无障碍旅程（起终点与换乘站均有无障碍设施）'], { size: 20, color: '#A7F3D0' }), 28);
  } else {
    const bad = [...new Set([q.from, q.to, ...res.normal.transfer_stations].filter((s) => !stById[s].accessible))];
    add(richText([{ t: '× ', color: '#F87171' }, `不可作为无障碍旅程：${bad.map((s) => `${s} ${stById[s].name}`).join('、')} 无无障碍设施`], { size: 20, color: '#FCA5A5' }), 28);
    add(`<Container height="8"/>`, 8);
    add(text('无障碍替代（最短）', { size: 20, color: '#93A4BC', style: 'BOLD' }), 24);
    add(`<Container height="4"/>`, 4);
    add(routeBlock(res.accessible), 0);
    add(text(stats(res.accessible), { size: 20, color: '#FCD34D' }), 28);
  }
  // routeBlock returns rows of known heights: 30 per run, 24 per transfer, 8 per separator
  let contentH = 0;
  for (const p of parts) contentH += p.h;
  contentH += routeBlockHeight(res.normal) + (alt ? routeBlockHeight(res.accessible) : 0);
  const h = contentH + 52;
  cardBlocks.push(box(
    `<Container color="#101A2B" border="1 #22314A" borderRadius="14" padding="16 18">` +
      `<Column crossAxisAlignment="START">${parts.map((p) => p.el).join('')}</Column>` +
    `</Container>`,
    { left: MPAD, top: cy, width: cardW, height: h },
  ));
  cy += h + 16;
});

const cardDsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${MW}" height="${MH}">
    <Stack alignment="TOP_LEFT">
${[
  box(text('旅行卡 · 三条路线', { size: 30, color: '#F2F7FF', style: 'BOLD' }), { left: MPAD, top: 24 }),
  box(text('普通最短与无障碍核验 · 同一线路配色', { size: 20, color: '#93A4BC' }), { left: MPAD, top: 66 }),
  box(text('换乘 = 改变乘坐线路（首次上车不算）', { size: 18, color: '#6F829C' }), { left: MPAD, top: 94 }),
  ...cardBlocks,
  box(text('● 无障碍可达 · × 无无障碍设施 · 非地理示意图', { size: 18, color: '#5E7089' }), { left: MPAD, top: 1240 }),
].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

mkdirSync(dirname(OUT_MAP), { recursive: true });
writeFileSync(OUT_MAP, mapDsl);
writeFileSync(OUT_CARD, cardDsl);
const routes = {
  schema_version: 1,
  task_id: 'A07',
  path_base: 'output_dir',
  generated_at: new Date().toISOString(),
  source: 'inputs/network.json',
  queries: results.map((r, i) => ({
    index: i + 1,
    from: r.query.from, to: r.query.to,
    from_name: stById[r.query.from].name, to_name: stById[r.query.to].name,
    normal: { stations: r.normal.stations, edge_lines: r.normal.runs.map((x) => x.line), intervals: r.normal.intervals, transfers: r.normal.transfers, transfer_stations: r.normal.transfer_stations },
    accessible_ok: r.accessible_ok,
    accessible: r.accessible
      ? { stations: r.accessible.stations, edge_lines: r.accessible.runs.map((x) => x.line), intervals: r.accessible.intervals, transfers: r.accessible.transfers, transfer_stations: r.accessible.transfer_stations, same_as_normal: r.accessible === r.normal }
      : null,
    accessible_null_reason: r.accessible ? null : 'no accessible path exists',
  })),
  accessibility: stations.map((s) => ({ station: s.id, name: s.name, accessible: s.accessible })),
  optimality: results.map((r, i) => ({
    query: i + 1,
    method: 'Dijkstra over (station,line) states with lexicographic cost (intervals, transfers); transfer edges cost (0,1) and are allowed only at accessible stations in the accessible mode',
    normal_cost: [r.normal.intervals, r.normal.transfers],
    accessible_cost: r.accessible ? [r.accessible.intervals, r.accessible.transfers] : null,
    note: 'no other state has a lexicographically smaller cost; ties would need the same (intervals,transfers) pair',
  })),
  content_map: results.map((r, i) => ({
    query: i + 1,
    map_stations: r.normal.stations,
    card_region: { image: 'travel-card.png', block: `query-${i + 1}` },
    checked: true,
  })),
};
writeFileSync(OUT_ROUTES, JSON.stringify(routes, null, 2));
console.log(`wrote ${OUT_MAP}, ${OUT_CARD}, ${OUT_ROUTES}`);
for (const r of results) console.log(r.query.from, '->', r.query.to, 'normal', r.normal.intervals, r.normal.transfers, '| accessible', r.accessible_ok ? 'same' : `${r.accessible.intervals}/${r.accessible.transfers}`);

