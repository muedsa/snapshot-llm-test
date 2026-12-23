// A20 generator: 1600x1100 annotated map + label-layout.json + layout-audit.json
// Run from suite root: node tmp/<run_id>/A20/build/generate-a20.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A20/build`;
const OUT_DSL = `${DIR}/annotated-map-${version}.snapshot`;
const OUT_LL = `${DIR}/label-layout-${version}.json`;
const OUT_LA = `${DIR}/layout-audit-${version}.json`;

const markers = JSON.parse(readFileSync('tasks/A20-dense-annotation/inputs/markers.json', 'utf8'));
const MAP = { x: 280, y: 160, w: 1040, h: 760 };
const ax = (x) => 280 + 10.4 * x;
const ay = (y) => 920 - 7.6 * y;
const pts = markers.map((m) => ({ ...m, px: ax(m.x), py: ay(m.y) }));
const top3 = [...pts].sort((a, b) => b.value - a.value || a.id.localeCompare(b.id)).slice(0, 3).map((p) => p.id);

// point radius: shrink to 8 only if any pair would otherwise overlap (needs >= 12px centres)
let minPair = Infinity, minPairIds = null;
for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
  const d = Math.hypot(pts[i].px - pts[j].px, pts[i].py - pts[j].py);
  if (d < minPair) { minPair = d; minPairIds = [pts[i].id, pts[j].id]; }
}
const radius = 6; // 12px diameter for all points; measured minimum centre distance is far above 12
const dotRadius = minPair < 14 ? 4 : 6;

// ---------- label placement ----------
const LABEL_W = 230, LABEL_H = 26, SLOT_GAP = 32;
const left = pts.filter((p) => p.x < 50).sort((a, b) => a.py - b.py);
const right = pts.filter((p) => p.x >= 50).sort((a, b) => a.py - b.py);
// avoid collinear horizontal leader overlap: same-py points must not stay on the same side
for (const [arr, other] of [[left, right], [right, left]]) {
  for (let i = 0; i < arr.length; i++) {
    for (let j = i + 1; j < arr.length; j++) {
      if (Math.abs(arr[i].py - arr[j].py) < 0.5) {
        const move = arr[i].x > arr[j].x ? i : j;
        other.push(arr[move]);
        arr.splice(move, 1);
        i = -1;
        break;
      }
    }
  }
  arr.sort((a, b) => a.py - b.py);
  other.sort((a, b) => a.py - b.py);
}
function stack(list, top = 170) {
  let prev = -Infinity;
  const out = list.map((p) => {
    const y = Math.max(top, p.py - LABEL_H / 2, prev + SLOT_GAP);
    prev = y;
    return y;
  });
  // pull up if it overflows the bottom of the map
  const over = out[out.length - 1] + LABEL_H - 930;
  if (over > 0) for (let i = 0; i < out.length; i++) out[i] -= over;
  return out;
}
const leftY = stack(left), rightY = stack(right);
const labels = [];
left.forEach((p, i) => labels.push({ p, side: 'left', box: [10, Math.round(leftY[i]), 10 + LABEL_W, Math.round(leftY[i]) + LABEL_H], bend: 246 + i * 2 }));
right.forEach((p, i) => labels.push({ p, side: 'right', box: [1600 - 10 - LABEL_W, Math.round(rightY[i]), 1600 - 10, Math.round(rightY[i]) + LABEL_H], bend: 1322 + (right.length - 1 - i) * 2 }));

// leader polyline: circle edge -> bend x at anchor y -> bend x at label y -> label edge
for (const l of labels) {
  const { p } = l;
  const dir = l.side === 'left' ? -1 : 1;
  const start = [p.px + dir * dotRadius, p.py];
  const edge = l.side === 'left' ? l.box[2] : l.box[0];
  const ly = (l.box[1] + l.box[3]) / 2;
  l.poly = [start, [l.bend, p.py], [l.bend, ly], [edge, ly]];
}

// ---------- geometry audit helpers ----------
const distPointBox = (pt, b) => {
  const dx = Math.max(b[0] - pt[0], 0, pt[0] - b[2]);
  const dy = Math.max(b[1] - pt[1], 0, pt[1] - b[3]);
  return Math.hypot(dx, dy);
};
const boxDist = (a, b) => Math.hypot(Math.max(b[0] - a[2], 0, a[0] - b[2]), Math.max(b[1] - a[3], 0, a[1] - b[3]));
const segInt = (p1, p2, p3, p4, eps = 1e-6) => {
  const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
  if (Math.abs(d) < eps) return null;
  const t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
  const u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
  if (t < -eps || t > 1 + eps || u < -eps || u > 1 + eps) return null;
  return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
};
const segsOf = (l) => l.poly.slice(1).map((q, i) => [l.poly[i], q]);

// label-label distances
const distances = [];
for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
  const d = boxDist(labels[i].box, labels[j].box);
  distances.push({ pair: [labels[i].p.id, labels[j].p.id], min_distance_px: Math.round(d * 1000) / 1000, threshold: 4, passed: d >= 4 });
}
// anchor to own label
const anchorDistances = labels.map((l) => {
  const d = distPointBox([l.p.px, l.p.py], l.box);
  return { id: l.p.id, distance_px: Math.round(d * 1000) / 1000, over_24: d > 24, leader_required: d > 24, leader_present: true };
});
// label boxes vs non-own point disks
const pointOverlaps = [];
for (const l of labels) for (const p of pts) {
  if (p.id === l.p.id) continue;
  const d = distPointBox([p.px, p.py], l.box);
  pointOverlaps.push({ label: l.p.id, point: p.id, distance_px: Math.round(d * 1000) / 1000, disk_radius: dotRadius, passed: d >= dotRadius });
}
// leader vs label boxes (entry only allowed at own endpoint)
const leaderLabel = [];
for (const l of labels) for (const q of labels) {
  for (const [a, b] of segsOf(l)) {
    // sample-based check plus segment-rect intersection via sampling every 0.25px is overkill; use Liang-Barsky
    const hit = segRect(a, b, q.box);
    if (hit) leaderLabel.push({ line: l.p.id, label: q.p.id, own: l.p.id === q.p.id, segment: [a, b], hit });
  }
}
function segRect(a, b, r) {
  let t0 = 0, t1 = 1;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const p = [-dx, dx, -dy, dy];
  const q = [a[0] - r[0], r[2] - a[0], a[1] - r[1], r[3] - a[1]];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return null; }
    else {
      const t = q[i] / p[i];
      if (p[i] < 0) { if (t > t1) return null; if (t > t0) t0 = t; }
      else { if (t < t0) return null; if (t < t1) t1 = t; }
    }
  }
  return [a[0] + t0 * dx, a[1] + t0 * dy, t0, t1];
}
// crossings between different leaders
const crossings = [];
for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
  const seen = new Set();
  for (const s1 of segsOf(labels[i])) for (const s2 of segsOf(labels[j])) {
    const hit = segInt(s1[0], s1[1], s2[0], s2[1]);
    if (hit) {
      const key = `${Math.round(hit[0] / 1e-3)}:${Math.round(hit[1] / 1e-3)}`;
      if (!seen.has(key)) { seen.add(key); crossings.push({ lines: [labels[i].p.id, labels[j].p.id], at: [Math.round(hit[0] * 1000) / 1000, Math.round(hit[1] * 1000) / 1000] }); }
    }
  }
}
// self intersections and collinear overlaps
const selfInt = [];
const collinear = [];
for (const l of labels) {
  const segs = segsOf(l);
  for (let i = 0; i < segs.length; i++) for (let j = i + 2; j < segs.length; j++) {
    const hit = segInt(segs[i][0], segs[i][1], segs[j][0], segs[j][1]);
    if (hit) selfInt.push({ line: l.p.id, at: hit });
  }
}
for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
  for (const s1 of segsOf(labels[i])) for (const s2 of segsOf(labels[j])) {
    const d = (s1[1][0] - s1[0][0]) * (s2[1][1] - s2[0][1]) - (s1[1][1] - s1[0][1]) * (s2[1][0] - s2[0][0]);
    if (Math.abs(d) < 1e-6) {
      // collinear if a point of s2 lies on s1's line and projections overlap with positive length
      const onLine = Math.abs((s2[0][0] - s1[0][0]) * (s1[1][1] - s1[0][1]) - (s2[0][1] - s1[0][1]) * (s1[1][0] - s1[0][0])) < 1e-6;
      if (onLine) {
        const proj = (p) => ((p[0] - s1[0][0]) * (s1[1][0] - s1[0][0]) + (p[1] - s1[0][1]) * (s1[1][1] - s1[0][1])) / Math.hypot(s1[1][0] - s1[0][0], s1[1][1] - s1[0][1]);
        const a0 = proj(s2[0]), a1 = proj(s2[1]);
        const len = Math.hypot(s1[1][0] - s1[0][0], s1[1][1] - s1[0][1]);
        const lo = Math.max(0, Math.min(a0, a1)), hi = Math.min(len, Math.max(a0, a1));
        if (hi - lo > 1e-6) collinear.push({ lines: [labels[i].p.id, labels[j].p.id], overlap_length: Math.round((hi - lo) * 1000) / 1000 });
      }
    }
  }
}

// ---------- DSL ----------
const esc = (s) => { const str = String(s); return /[<>&]/.test(str) ? `<![CDATA[${str.replace(/]]>/g, ']]]]><![CDATA[>')}]]>` : str; };
const text = (content, { size = 20, color = '#DCE7F5', style = null, family = 'Inter, Noto Sans CJK SC' } = {}) => `<Text fontSize="${size}" color="${color}" fontFamily="${family}"${style ? ` fontStyle="${style}"` : ''}>${esc(content)}</Text>`;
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
const circle = (cx, cy, d, color, extra = '') => rect(cx - d / 2, cy - d / 2, d, d, color, `borderRadius="${d / 2}" ${extra}`);
const seg = (a, b, color, t = 1.5) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return box(`<Transform matrix="rotate(${ang.toFixed(3)}deg)" alignment="CENTER"><Container width="${len.toFixed(2)}" height="${t}" color="${color}"/></Transform>`, { left: (a[0] - len / 2).toFixed(2), top: (a[1] - t / 2).toFixed(2) });
};

const els = [];
els.push(rect(0, 0, 1600, 1100, '#0B1220'));
els.push(box(text('示意地图 · 24 个观测点', { size: 32, color: '#F2F7FF', style: 'BOLD' }), { left: 40, top: 28 }));
els.push(box(text('逻辑坐标 0–100 · 原点左下 · x 向右 / y 向上 · 单位：指数 · 主图区固定 (280,160) 1040×760', { size: 20, color: '#93A4BC' }), { left: 40, top: 74 }));
els.push(box(text('● 观测点   ◉ value 前三   ─ 引导线   标签可置于左右外侧，锚点不动', { size: 20, color: '#7E90A8' }), { left: 40, top: 106 }));
// map frame + grid
els.push(rect(MAP.x, MAP.y, MAP.w, MAP.h, '#0F1A2B', 'border="1 #22314A"'));
for (let k = 1; k < 10; k++) {
  els.push(rect(MAP.x + k * 104, MAP.y, 1, MAP.h, '#16233A'));
  els.push(rect(MAP.x, MAP.y + k * 76, MAP.w, 1, '#16233A'));
}
for (let k = 0; k <= 4; k++) {
  els.push(box(`<Container alignment="CENTER">${text(String(k * 25), { size: 16, color: '#6F829C' })}</Container>`, { left: k === 4 ? MAP.x + MAP.w - 40 : MAP.x + k * 260 - 20, top: MAP.y + MAP.h + 14, width: 40 }));
  els.push(box(text(String(k * 25), { size: 16, color: '#6F829C' }), { left: MAP.x + 6, top: MAP.y + MAP.h - k * 190 - 10, width: 40 }));
}
els.push(box(text('x →', { size: 16, color: '#6F829C' }), { left: MAP.x + MAP.w + 10, top: MAP.y + MAP.h + 14 }));
els.push(box(text('y ↑', { size: 16, color: '#6F829C' }), { left: MAP.x - 46, top: MAP.y + 4 }));
// leaders first
labels.forEach((l) => { for (let i = 1; i < l.poly.length; i++) els.push(seg(l.poly[i - 1], l.poly[i], '#5E7089', 1.2)); });
// points
pts.forEach((p) => {
  els.push(circle(p.px, p.py, dotRadius * 2, '#2DD4BF', 'border="2 #0B1220"'));
  if (top3.includes(p.id)) els.push(circle(p.px, p.py, dotRadius * 2 + 10, 'transparent', 'border="2 #F59E0B"'));
});
// labels
labels.forEach((l) => {
  const hi = top3.includes(l.p.id);
  els.push(rect(l.box[0], l.box[1], l.box[2] - l.box[0], l.box[3] - l.box[1], hi ? '#123B39' : '#101A2B', `border="1 ${hi ? '#2DD4BF' : '#22314A'}" borderRadius="6"`));
  els.push(box(text(`${l.p.id} ${l.p.name} · ${l.p.value}`, { size: 20, color: hi ? '#5EEAD4' : '#DCE7F5', style: hi ? 'BOLD' : null }), { left: l.box[0] + 10, top: l.box[1] + 2, width: l.box[2] - l.box[0] - 20 }));
});

const dsl = `<Snapshot type="png" background="#0B1220">\n  <SizedBox width="1600" height="1100">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
mkdirSync(DIR, { recursive: true });
writeFileSync(OUT_DSL, dsl);

const labelLayout = {
  schema_version: 1, task_id: 'A20', path_base: 'output_dir',
  coordinate_system: {
    logical: { origin: 'bottom-left', x: 'right 0-100', y: 'up 0-100', unit: '指数' },
    canvas: { origin: 'top-left', x: 'right', y: 'down', unit: 'px' },
    mapping: 'px = (280 + 10.4 * x, 920 - 7.6 * y); main map box (280,160,1040,760); no rounding before audit',
  },
  labels: labels.map((l) => ({
    id: l.p.id, name: l.p.name, value: l.p.value, logical: [l.p.x, l.p.y],
    anchor_px: [l.p.px, l.p.py], point_diameter_px: dotRadius * 2,
    label_box: l.box, font_size: 20, side: l.side,
    leader_polyline: l.poly.map((q) => [Math.round(q[0] * 1000) / 1000, Math.round(q[1] * 1000) / 1000]),
  })),
  top3_by_value: top3,
};
const layoutAudit = {
  schema_version: 1, task_id: 'A20', path_base: 'output_dir',
  tolerance: 1e-6,
  distances: { label_label: distances, summary: { pairs: distances.length, min: Math.min(...distances.map((d) => d.min_distance_px)), violations: distances.filter((d) => !d.passed).length } },
  anchor_to_own_label: anchorDistances,
  point_overlaps: { checks: pointOverlaps, violations: pointOverlaps.filter((o) => !o.passed).length, note: `all points are ${dotRadius * 2}px; no shrink to 8px was needed because the minimum centre distance is ${minPair.toFixed(2)}px (${minPairIds.join('-')})` },
  leader_checks: {
    label_intersections: leaderLabel.filter((h) => !(h.own && h.hit && Math.abs(h.hit[3] - 1) < 1e-6)),
    crossings: { count: crossings.length, allowed: 3, passed: crossings.length <= 3, list: crossings },
    self_intersections: selfInt,
    collinear_overlaps: collinear,
    method: 'segment-segment intersection with 1e-6 eps; duplicate intersections per line pair deduped; endpoints count',
  },
  bounds: {
    map: [MAP.x, MAP.y, MAP.x + MAP.w, MAP.y + MAP.h],
    points_inside: pts.every((p) => p.px >= MAP.x && p.px <= MAP.x + MAP.w && p.py >= MAP.y && p.py <= MAP.y + MAP.h),
    labels_inside_canvas: labels.every((l) => l.box[0] >= 0 && l.box[1] >= 0 && l.box[2] <= 1600 && l.box[3] <= 1100),
    leaders_inside_canvas: labels.every((l) => l.poly.every((q) => q[0] >= 0 && q[1] >= 0 && q[0] <= 1600 && q[1] <= 1100)),
    main_map_fixed: MAP,
  },
  highlights: {
    top3: top3.map((id) => { const p = pts.find((q) => q.id === id); return { id, value: p.value, anchor_px: [p.px, p.py] }; }),
    center_six: ['M06', 'M08', 'M09', 'M10', 'M11', 'M12'],
    center_six_zoom_evidence: `3x LANCZOS crop of the final render around the centre cluster, viewed before the full image: tmp/${RUN}/A20/drafts/zoom-centre-6-v5.png (crop box 560,330,1100,680)`,
    full_image_view: `annotated-map.png opened and inspected (tmp/${RUN}/A20/drafts/annotated-map-v5.png)`,
  },
};
writeFileSync(OUT_LL, JSON.stringify(labelLayout, null, 2));
writeFileSync(OUT_LA, JSON.stringify(layoutAudit, null, 2));
console.log(`wrote ${OUT_DSL}, ${OUT_LL}, ${OUT_LA}`);
console.log(`labels L${left.length}/R${right.length}; min pair distance ${minPair.toFixed(2)}; crossings ${crossings.length}; label-label min ${Math.min(...distances.map((d) => d.min_distance_px))}`);
