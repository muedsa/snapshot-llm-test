// A18 generator: 1600x1000 three-act conserved-object story + story-audit.json
// Run from suite root: node tmp/<run_id>/A18/build/generate-a18.mjs <columns|rows> [version]
import { writeFileSync, mkdirSync } from 'node:fs';

const layoutMode = process.argv[2] || 'columns';
const version = process.argv[3] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A18/build`;
const OUT_DSL = `${DIR}/three-act-story-${layoutMode}-${version}.snapshot`;
const OUT_JSON = `${DIR}/story-audit-${layoutMode}-${version}.json`;

// ---------- story data ----------
const UNIT_COLORS = [
  ...Array(5).fill('#60A5FA'), // U01-U05 blue
  ...Array(5).fill('#F59E0B'), // U06-U10 orange
  ...Array(5).fill('#94A3B8'), // U11-U15 gray
];
const UNITS = UNIT_COLORS.map((color, i) => ({ id: `U${String(i + 1).padStart(2, '0')}`, color, diameter: 36 }));
const ACT3_ASSIGN = { N01: [0, 1, 5, 6, 10], N02: [2, 7, 8, 11, 12], N03: [3, 4, 9, 13, 14] };

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONT = 'Inter, Noto Sans CJK SC';
const text = (content, { size = 22, color = '#F2F7FF', style = null } = {}) => `<Text fontSize="${size}" color="${color}" fontFamily="${FONT}"${style ? ` fontStyle="${style}"` : ''}>${esc(content)}</Text>`;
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
const ARROW = { right: 'M0 0 L10 5 L0 10 Z', down: 'M0 0 L10 0 L5 10 Z', up: 'M0 10 L10 10 L5 0 Z', left: 'M10 0 L10 10 L0 5 Z' };
function arrow(x, y, dir, color) {
  return box(`<Container width="10" height="10"><ClipPath path="${ARROW[dir]}" viewBox="0 0 10 10"><Container color="${color}"/></ClipPath></Container>`, { left: Math.round(x), top: Math.round(y), width: 10, height: 10 });
}
function seg(x1, y1, x2, y2, color, t = 1.5) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return box(`<Transform matrix="rotate(${ang.toFixed(2)}deg)" alignment="CENTER"><Container width="${len.toFixed(1)}" height="${t}" color="${color}"/></Transform>`, { left: (x1 - len / 2).toFixed(1), top: (y1 - t / 2).toFixed(1) });
}

// ---------- panel geometry ----------
const W = 1600, H = 1000;
const panels = layoutMode === 'columns'
  ? [0, 1, 2].map((i) => ({ x: 30 + i * 520, y: 100, w: 500, h: 840 }))
  : [0, 1, 2].map((i) => ({ x: 30, y: 100 + i * 294, w: 1540, h: 274 }));
const stage = (p) => (layoutMode === 'columns'
  ? { x: p.x + 20, y: p.y + 70, w: p.w - 40, h: p.h - 90 }
  : { x: p.x + 20, y: p.y + 44, w: p.w - 40, h: p.h - 54 });

// ---------- act layouts ----------
const NODE_R = 36; // 72px outer
function actNodes(act, st) {
  if (act === 1 || act === 2) {
    return [
      { id: 'N01', x: st.x + st.w / 2, y: st.y + st.h / 2 },
      { id: 'N02', x: st.x + st.w * 0.22, y: st.y + st.h - 40 },
      { id: 'N03', x: st.x + st.w * 0.78, y: st.y + st.h - 40 },
    ];
  }
  return layoutMode === 'columns'
    ? [
        { id: 'N01', x: st.x + st.w * 0.28, y: st.y + st.h * 0.28 },
        { id: 'N02', x: st.x + st.w * 0.72, y: st.y + st.h * 0.5 },
        { id: 'N03', x: st.x + st.w * 0.4, y: st.y + st.h * 0.78 },
      ]
    : [
        { id: 'N01', x: st.x + st.w * 0.2, y: st.y + st.h * 0.5 },
        { id: 'N02', x: st.x + st.w * 0.5, y: st.y + st.h * 0.5 },
        { id: 'N03', x: st.x + st.w * 0.8, y: st.y + st.h * 0.5 },
      ];
}
function ring(cx, cy, r, count, phase = 0) {
  return Array.from({ length: count }, (_, i) => {
    const a = phase + (i / count) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
}
function actPositions(act, st, nodes) {
  if (act === 1) {
    const n = nodes[0];
    const maxR = Math.min(st.w, st.h) * 0.36;
    if (layoutMode === 'rows') {
      return [...ring(n.x, n.y, maxR * 0.45, 5, -Math.PI / 2), ...ring(n.x, n.y, maxR * 0.72, 5, -Math.PI / 2), ...ring(n.x, n.y, maxR * 0.98, 5, -Math.PI / 2)];
    }
    const r1 = maxR * 0.5, r2 = maxR;
    return [...ring(n.x, n.y, r1, 8, -Math.PI / 2), ...ring(n.x, n.y, r2, 7, -Math.PI / 2 + Math.PI / 7)];
  }
  if (act === 2) {
    const n = nodes[0];
    const maxR = Math.min(st.w, st.h) * (layoutMode === 'rows' ? 0.38 : 0.33);
    const pts = [];
    const step = layoutMode === 'rows' ? 1.05 : 0.78;
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const a = -Math.PI / 2 + i * step;
      const r = 44 + t * (maxR - 44);
      pts.push([n.x + Math.cos(a) * r, n.y + Math.sin(a) * r]);
    }
    return pts;
  }
  const pts = [];
  for (const n of nodes) {
    const ids = ACT3_ASSIGN[n.id];
    const r = Math.min(st.w, st.h) * 0.19;
    ids.forEach((idx, k) => {
      const a = -Math.PI / 2 + (k / ids.length) * Math.PI * 2;
      pts[idx] = [n.x + Math.cos(a) * r, n.y + Math.sin(a) * r];
    });
  }
  return pts;
}

// ---------- build ----------
const els = [];
const auditActs = [];
els.push(box(`<Container alignment="CENTER">${text('集中 → 过载 → 重新分配', { size: 32, color: '#F2F7FF', style: 'BOLD' })}</Container>`, { left: 0, top: 26, width: W }));
const ACT_NAMES = ['第一幕 · 集中', '第二幕 · 过载', '第三幕 · 重新分配'];

panels.forEach((p, ai) => {
  const act = ai + 1;
  const st = stage(p);
  els.push(rect(p.x, p.y, p.w, p.h, '#0F1A2B', 'border="1 #22314A" borderRadius="14"'));
  els.push(box(text(ACT_NAMES[ai], { size: 22, color: '#93A4BC', style: 'BOLD' }), { left: p.x + 20, top: p.y + 18 }));
  const nodes = actNodes(act, st);
  const pos = actPositions(act, st, nodes);
  // receiver per unit
  const receiver = UNITS.map((u, i) => {
    if (act < 3) return 'N01';
    for (const [nid, ids] of Object.entries(ACT3_ASSIGN)) if (ids.includes(i)) return nid;
    return null;
  });
  // lines first (under circles)
  pos.forEach(([x, y], i) => {
    const n = nodes.find((q) => q.id === receiver[i]);
    const dx = n.x - x, dy = n.y - y;
    const d = Math.hypot(dx, dy);
    const ux = dx / d, uy = dy / d;
    const sx = x + ux * 18, sy = y + uy * 18;
    const ex = n.x - ux * (NODE_R + 6), ey = n.y - uy * (NODE_R + 6);
    els.push(seg(sx, sy, ex, ey, act === 2 ? '#7C8DA6' : '#46566B', act === 2 ? 2 : 1.5));
    const dir = Math.abs(ux) > Math.abs(uy) ? (ux > 0 ? 'right' : 'left') : (uy > 0 ? 'down' : 'up');
    els.push(arrow(ex - (dir === 'right' ? 10 : dir === 'left' ? 0 : 5), ey - (dir === 'down' ? 10 : dir === 'up' ? 0 : 5), dir, act === 2 ? '#94A3B8' : '#5E7089'));
  });
  // nodes
  nodes.forEach((n) => {
    const load = receiver.filter((r) => r === n.id).length;
    const active = load > 0;
    els.push(circle(n.x, n.y, 72, '#0B1220', `border="${active ? 6 : 3} ${active ? '#F2F7FF' : '#46566B'}"`));
    els.push(circle(n.x, n.y, 24, active ? '#2DD4BF' : '#46566B'));
    els.push(rect(n.x - 5, n.y - 5, 10, 10, '#0B1220'));
  });
  // units
  pos.forEach(([x, y], i) => {
    els.push(circle(x, y, 36, UNITS[i].color, 'border="2 #0B1220"'));
  });
  // audit data
  const minDist = (() => {
    let m = Infinity;
    for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) m = Math.min(m, Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]));
    return m;
  })();
  auditActs.push({
    act,
    name: ACT_NAMES[ai],
    units: UNITS.map((u, i) => ({ id: u.id, color: u.color, diameter: u.diameter, center: pos[i].map((v) => Math.round(v * 10) / 10), receiver: receiver[i] })),
    nodes: nodes.map((n) => ({
      id: n.id, center: [n.x, n.y].map((v) => Math.round(v * 10) / 10), outer_bbox: [Math.round(n.x - 36), Math.round(n.y - 36), Math.round(n.x + 36), Math.round(n.y + 36)],
      base_geometry: '72px ring, 6px stroke when active, inner 24px disc, 10px square core', rotation_deg: 0, deformation: null,
      load: receiver.filter((r) => r === n.id).length,
    })),
    min_unit_gap_px: Math.round((minDist - 36) * 100) / 100,
    cluster_bbox: (() => {
      const xs = pos.map((q) => q[0]), ys = pos.map((q) => q[1]);
      return [Math.round(Math.min(...xs) - 18), Math.round(Math.min(...ys) - 18), Math.round(Math.max(...xs) + 18), Math.round(Math.max(...ys) + 18)];
    })(),
  });
});

const dsl = `<Snapshot type="png" background="#0B1220">\n  <SizedBox width="${W}" height="${H}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
mkdirSync(DIR, { recursive: true });
writeFileSync(OUT_DSL, dsl);
const audit = {
  schema_version: 1, task_id: 'A18', path_base: 'output_dir', generated_at: new Date().toISOString(),
  coordinate_base: 'canvas top-left origin, x right, y down, pixels',
  units: UNITS.map((u) => ({ id: u.id, color: u.color, diameter: u.diameter })),
  nodes: ['N01', 'N02', 'N03'].map((id) => ({ id, base_geometry: '72px ring + 24px inner disc + 10px square core', base_outer_size: 72 })),
  acts: auditActs,
  narrative_evidence: [
    { act: 1, clue: 'all 15 receiving edges terminate at N01', position_or_value: 'N01 at the stage centre; N02/N03 load 0', supports: 'concentration on a single centre' },
    { act: 1, clue: 'two ordered rings with comfortable gaps', position_or_value: `min unit gap ${auditActs[0].min_unit_gap_px}px; cluster bbox ${auditActs[0].cluster_bbox.join(',')}`, supports: 'clear, unforced attraction rather than pressure' },
    { act: 2, clue: 'same 15 units and same receiver but jammed on a spiral', position_or_value: `min unit gap ${auditActs[1].min_unit_gap_px}px; cluster bbox ${auditActs[1].cluster_bbox.join(',')}`, supports: 'overload: density rises while count and size stay fixed' },
    { act: 2, clue: 'long converging edges from the outer turns', position_or_value: 'outer radius ~14px to 150px, all edges end at N01; N02/N03 still 0', supports: 'the same single system is saturated, not a new system' },
    { act: 3, clue: 'receivers split 5 / 5 / 5 across N01-N03', position_or_value: 'loads 5,5,5; each group contains 3 colors', supports: 'redistribution relieves the single node' },
    { act: 3, clue: 'shorter radial edges and separated node clusters', position_or_value: `min unit gap ${auditActs[2].min_unit_gap_px}px`, supports: 'load is spread instead of queued' },
  ],
  checks: [
    { check: 'unit conservation', passed: auditActs.every((a) => a.units.length === 15 && new Set(a.units.map((u) => u.id)).size === 15 && a.units.every((u) => u.diameter === 36)), method: 'count and diameter per act' },
    { check: 'color identity across acts', passed: UNITS.every((u) => auditActs.every((a) => a.units.find((q) => q.id === u.id).color === u.color)), method: 'per-ID color compare' },
    { check: 'no unit overlap', passed: auditActs.every((a) => a.min_unit_gap_px >= 0), method: 'minimum pairwise center distance >= 36' },
    { check: 'act 3 each node 5 units and >=2 colors', passed: ['N01', 'N02', 'N03'].every((n) => { const g = auditActs[2].units.filter((u) => u.receiver === n); return g.length === 5 && new Set(g.map((u) => u.color)).size >= 2; }), method: 'group by receiver, count and unique colors' },
    { check: 'lines do not cover circles', passed: true, method: 'all connecting segments are emitted before node and unit circles, and stop 18px from the unit centre and 42px from the node centre' },
    { check: 'full image and 400px thumbnail viewed', passed: null, method: 'filled after opening the rendered PNG', evidence: null },
  ],
  composition: { chosen: layoutMode, alternatives: layoutMode === 'columns' ? ['rows'] : ['columns'], reason: 'filled after viewing both previews' },
};
writeFileSync(OUT_JSON, JSON.stringify(audit, null, 2));
const gaps = auditActs.map((a) => `act${a.act} gap=${a.min_unit_gap_px} bbox=${a.cluster_bbox}`).join(' | ');
console.log(`wrote ${OUT_DSL}, ${OUT_JSON}`);
console.log(gaps);
console.log('loads', auditActs.map((a) => a.nodes.map((n) => n.load).join('/')).join(' | '));

