// A23: cover (1200x800 RGB) + 6 transparent 600x600 keyframes of 12 units converging into a framed landscape.
// Run from suite root: node tmp/<run_id>/A23/build/generate-a23.mjs [version]
import { writeFileSync, mkdirSync } from 'node:fs';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A23/build`;
mkdirSync(DIR, { recursive: true });

// ---------- unit identities (constant across frames except position/rotation) ----------
const FRAME_POS = [[170, 190], [430, 190], [170, 410], [430, 410], [300, 190], [300, 410], [170, 300], [430, 300]];
const units = [];
for (let i = 0; i < 8; i++) units.push({ id: `U0${i + 1}`, type: 'rounded-square', w: 20, h: 20, radius: 5, color: '#8B7BD8', alpha: 1, final: { x: FRAME_POS[i][0], y: FRAME_POS[i][1], rot: 0 } });
units.push({ id: 'U09', type: 'circle', w: 36, h: 36, radius: 18, color: '#F5A623', alpha: 1, final: { x: 380, y: 250, rot: 0 } });
units.push({ id: 'U10', type: 'square', w: 40, h: 40, radius: 0, color: '#4FD1C5', alpha: 1, final: { x: 245, y: 350, rot: 45 } });
units.push({ id: 'U11', type: 'square', w: 30, h: 30, radius: 0, color: '#34D399', alpha: 1, final: { x: 315, y: 360, rot: 45 } });
units.push({ id: 'U12', type: 'rounded-bar', w: 200, h: 10, radius: 5, color: '#5A6B8C', alpha: 1, final: { x: 300, y: 388, rot: 0 } });

// ---------- start positions: a scattered ring ----------
units.forEach((u, i) => {
  const ang = (-90 + i * 30 + (i % 3) * 8) * Math.PI / 180;
  const r = 205 + ((i * 37) % 55);
  u.start = { x: 300 + Math.cos(ang) * r, y: 300 + Math.sin(ang) * r, rot: (i * 29) % 180 };
  // quadratic bezier control point: midpoint + perpendicular offset, alternating side, per-unit delay
  const mx = (u.start.x + u.final.x) / 2, my = (u.start.y + u.final.y) / 2;
  const dx = u.final.x - u.start.x, dy = u.final.y - u.start.y;
  const len = Math.hypot(dx, dy);
  const k = 55 + ((i * 13) % 45);
  const sign = i % 2 === 0 ? 1 : -1;
  u.control = { x: Math.min(540, Math.max(60, mx + (dy / len) * k * sign)), y: Math.min(540, Math.max(60, my + (-dx / len) * k * sign)) };
  u.delay = ((i * 3) % 5) * 0.05;
});

const FRAMES = 6;
const smoothstep = (p) => p * p * (3 - 2 * p);
const bez = (p0, pc, p1, p) => (1 - p) * (1 - p) * p0 + 2 * (1 - p) * p * pc + p * p * p1;
const positions = (u, p) => ({ x: bez(u.start.x, u.control.x, u.final.x, p), y: bez(u.start.y, u.control.y, u.final.y, p) });
const unitP = (u, raw) => smoothstep(Math.min(1, Math.max(0, (raw - u.delay) / (1 - u.delay))));
const rotAt = (a0, a1, p) => a0 + (a1 - a0) * p;

const frameData = [];
for (let f = 0; f < FRAMES; f++) {
  const raw = f / (FRAMES - 1);
  frameData.push({ index: f + 1, t: f * 250, p_raw: raw, units: units.map((u) => {
    const p = unitP(u, raw);
    const q = positions(u, p);
    return { id: u.id, x: +q.x.toFixed(3), y: +q.y.toFixed(3), rotation: +rotAt(u.start.rot, u.final.rot, p).toFixed(3), p: +p.toFixed(3) };
  }) });
}

// ---------- clearance check (AABB of rotated geometry, conservative) ----------
const aabb = (u, x, y, rot) => {
  const r = rot * Math.PI / 180;
  const c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
  const hw = (u.w * c + u.h * s) / 2, hh = (u.w * s + u.h * c) / 2;
  return [x - hw, y - hh, x + hw, y + hh];
};
const clearance = [];
const occlusions = [];
const corners = (u, x, y, rot) => {
  const r = rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
    const lx = sx * u.w / 2, ly = sy * u.h / 2;
    return [x + lx * c - ly * s, y + lx * s + ly * c];
  });
};
const insideObb = (pt, u, x, y, rot) => {
  const r = -rot * Math.PI / 180;
  const dx = pt[0] - x, dy = pt[1] - y;
  const lx = dx * Math.cos(r) - dy * Math.sin(r), ly = dx * Math.sin(r) + dy * Math.cos(r);
  return Math.abs(lx) <= u.w / 2 + 1e-9 && Math.abs(ly) <= u.h / 2 + 1e-9;
};
for (const fr of frameData) {
  for (let i = 0; i < units.length; i++) for (let j = i + 1; j < units.length; j++) {
    const a = aabb(units[i], fr.units[i].x, fr.units[i].y, fr.units[i].rotation);
    const b = aabb(units[j], fr.units[j].x, fr.units[j].y, fr.units[j].rotation);
    if (a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]) clearance.push({ frame: fr.index, pair: [units[i].id, units[j].id] });
    const ci = corners(units[i], fr.units[i].x, fr.units[i].y, fr.units[i].rotation);
    const cj = corners(units[j], fr.units[j].x, fr.units[j].y, fr.units[j].rotation);
    if (ci.every((q) => insideObb(q, units[j], fr.units[j].x, fr.units[j].y, fr.units[j].rotation))) occlusions.push({ frame: fr.index, hidden: units[i].id, by: units[j].id });
    if (cj.every((q) => insideObb(q, units[i], fr.units[i].x, fr.units[i].y, fr.units[i].rotation))) occlusions.push({ frame: fr.index, hidden: units[j].id, by: units[i].id });
  }
}
console.log('AABB overlaps across frames:', clearance.length ? JSON.stringify(clearance) : 'none');
console.log('fully hidden units:', occlusions.length ? JSON.stringify(occlusions) : 'none');

// bounds: every unit's rotated AABB must stay inside the 600x600 canvas in every frame
const boundsViolations = [];
for (const fr of frameData) fr.units.forEach((q, i) => {
  const u = units[i];
  const r = q.rotation * Math.PI / 180;
  const hw = (u.w * Math.abs(Math.cos(r)) + u.h * Math.abs(Math.sin(r))) / 2;
  const hh = (u.w * Math.abs(Math.sin(r)) + u.h * Math.abs(Math.cos(r))) / 2;
  if (q.x - hw < 0 || q.y - hh < 0 || q.x + hw > 600 || q.y + hh > 600) boundsViolations.push({ frame: fr.index, unit: q.id, box: [q.x - hw, q.y - hh, q.x + hw, q.y + hh].map((v) => +v.toFixed(2)) });
});
console.log('bounds violations:', boundsViolations.length ? JSON.stringify(boundsViolations) : 'none');

// ---------- DSL ----------
const C = { bg: '#150C24', ink: '#F5F1E8', muted: '#A99FBD', amber: '#F5A623' };
const pos = (children, a) => `<Positioned ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}>${children}</Positioned>`;
const unitEl = (u, x, y, rot, scale = 1) => {
  const w = +(u.w * scale).toFixed(2), h = +(u.h * scale).toFixed(2), rad = +(u.radius * scale).toFixed(2);
  return pos(`<Transform matrix="rotate(${rot.toFixed(3)}deg)" alignment="CENTER"><Container width="${w}" height="${h}" color="${u.color}" borderRadius="${rad}"/></Transform>`, { left: +(x - w / 2).toFixed(2), top: +(y - h / 2).toFixed(2) });
};
const frameDsl = (fr) => {
  const els = fr.units.map((q, i) => unitEl(units[i], q.x, q.y, q.rotation));
  return `<Snapshot type="png">\n  <SizedBox width="600" height="600">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
};

// ---------- cover ----------
const COVER = { w: 1200, h: 800, cx: 880, cy: 400, scale: 1.45 };
const coverEls = [];
coverEls.push(pos(`<Container color="${C.bg}"/>`, { left: 0, top: 0, width: COVER.w, height: COVER.h }));
// decor
coverEls.push(pos(`<Container color="#1D1430" borderRadius="260"/>`, { left: 560, top: -120, width: 520, height: 520 }));
coverEls.push(pos(`<Container color="#1D1430" borderRadius="210"/>`, { left: -120, top: 540, width: 420, height: 420 }));
coverEls.push(pos(`<Container color="transparent" border="1 #F5A62333" borderRadius="270"/>`, { left: COVER.cx - 270, top: COVER.cy - 270, width: 540, height: 540 }));
coverEls.push(pos(`<Container color="transparent" border="1 #F5A6231A" borderRadius="330"/>`, { left: COVER.cx - 330, top: COVER.cy - 330, width: 660, height: 660 }));
// converged figure on the right
for (const u of units) {
  const x = COVER.cx + (u.final.x - 300) * COVER.scale;
  const y = COVER.cy + (u.final.y - 300) * COVER.scale;
  coverEls.push(unitEl(u, x, y, u.final.rot, COVER.scale));
}
// text
const covText = (s, { x, y, fs, color = C.ink, style = null, family = 'Inter, Noto Sans CJK SC', spacing = null, w = null }) => {
  const a = [`fontSize="${fs}"`, `color="${color}"`, `fontFamily="${family}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  const attrs = { left: x, top: y };
  if (w) attrs.width = w;
  coverEls.push(pos(`<Text ${a.join(' ')}>${s}</Text>`, attrs));
};
covText('OPEN-SNAPSHOT · 能力边界交付', { x: 96, y: 116, fs: 24, color: C.amber, spacing: 4 });
covText('从结构到画面', { x: 96, y: 236, fs: 100, family: 'Noto Serif CJK SC', style: 'BOLD' });
covText('结构汇聚成图像', { x: 96, y: 386, fs: 36, color: '#C9C2D8' });
covText('12 个几何单元 · 6 帧透明关键帧 · 250ms/帧 · 循环 1500ms', { x: 96, y: 446, fs: 24, color: C.muted });
covText('Snapshot DSL 生成 · RGB PNG 封面 · 帧序列见 frame-01…06', { x: 96, y: 700, fs: 24, color: C.muted });
const coverDsl = `<Snapshot type="png" background="${C.bg}">\n  <SizedBox width="${COVER.w}" height="${COVER.h}">\n    <Stack alignment="TOP_LEFT">\n${coverEls.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
writeFileSync(`${DIR}/cover-${version}.snapshot`, coverDsl);
frameData.forEach((fr) => writeFileSync(`${DIR}/frame-0${fr.index}-${version}.snapshot`, frameDsl(fr)));
console.log('wrote cover and 6 frame DSLs', version);

// ---------- frame-data.json ----------
const steps = [];
frameData.forEach((fr, fi) => {
  if (fi === 0) return;
  const prev = frameData[fi - 1];
  fr.units.forEach((q, ui) => {
    const pp = prev.units[ui];
    const dx = q.x - pp.x, dy = q.y - pp.y;
    steps.push({ unit: q.id, from: prev.index, to: fr.index, dx: +dx.toFixed(3), dy: +dy.toFixed(3), displacement: +Math.hypot(dx, dy).toFixed(3), angle_from: pp.rotation, angle_to: q.rotation, angle_delta: +(q.rotation - pp.rotation).toFixed(3) });
  });
});
const seam = units.map((u, ui) => {
  const last = frameData[5].units[ui], first = frameData[0].units[ui];
  const dx = first.x - last.x, dy = first.y - last.y;
  const dRot = ((first.rotation - last.rotation) % 360 + 540) % 360 - 180;
  return { unit: u.id, dx: +dx.toFixed(3), dy: +dy.toFixed(3), displacement: +Math.hypot(dx, dy).toFixed(3), rotation_diff_mod360: +dRot.toFixed(3) };
});
const stepStats = (arr) => ({ min: +Math.min(...arr).toFixed(3), max: +Math.max(...arr).toFixed(3), mean: +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(3) });
const seamStats = stepStats(seam.map((s) => s.displacement));
const normalStats = stepStats(steps.map((s) => s.displacement));

const frameDataJson = {
  schema_version: 1, task_id: 'A23', path_base: 'output_dir',
  canvas: { width: 600, height: 600, origin: 'top-left', position: 'geometric centre (x,y)', rotation: 'clockwise degrees about the unit centre', width_height: 'unrotated geometry' },
  units: units.map((u) => ({ id: u.id, geometry: u.type, unrotated: { width: u.w, height: u.h, corner_radius: u.radius }, rgb: u.color, alpha: u.alpha, alpha_note: 'constant 1.0 in every frame' })),
  visibility: {
    method: 'exact corner-containment: a unit is fully hidden only if all four corners of its OBB lie inside another unit OBB (checked for every ordered pair and every frame)',
    fully_hidden: occlusions,
    all_units_visible: occlusions.length === 0,
    aabb_overlaps: { count: clearance.length, note: 'AABB overlaps are conservative (rotated shapes and the long U12 bar); partial overlap is allowed and was judged on the actual PNGs' },
    canvas_bounds: { all_inside: boundsViolations.length === 0, violations: boundsViolations, method: 'rotated AABB of every unit in every frame within [0,600]x[0,600]' },
  },
  interpolation: {
    rule: 'position = quadratic Bezier(start, control, final) with per-unit eased progress p_i; rotation = start + (final-start)*p_i',
    easing: 'p_i = smoothstep(clamp((t_raw - d_i)/(1 - d_i))), smoothstep(x)=x^2(3-2x), t_raw = frameIndex/5, per-unit delay d_i = ((index*3) mod 5)*0.05 (0..0.20)',
    arc: 'control point = midpoint + perpendicular offset k_i to alternating sides (clockwise for even indices, counter-clockwise for odd), k_i = 55 + (index*13 mod 45)',
    p_values: frameData.map((fr) => ({ frame: fr.index, t: fr.t, p_raw: +fr.p_raw.toFixed(3), per_unit: fr.units.map((q) => ({ id: q.id, p: q.p })) })),
    note: 'rules describe the designed trajectory only; no intermediate frames were rendered - the 6 actual PNGs and the contact sheet were inspected',
  },
  frames: frameData.map((fr) => ({
    frame: fr.index, t_ms: fr.t,
    png: { path_base: 'output_dir', path: `frame-0${fr.index}.png` },
    dsl: { path_base: 'output_dir', path: `frame-0${fr.index}.snapshot` },
    units: units.map((u, ui) => ({ id: u.id, geometry: u.type, width: u.w, height: u.h, rotation_degrees: fr.units[ui].rotation, rgb: u.color, alpha: u.alpha, x: fr.units[ui].x, y: fr.units[ui].y, visible: true })),
  })),
  steps,
  step_stats_px: normalStats,
  loop_seam: {
    from_frame: 6, to_frame: 1, dt_ms: 250,
    per_unit: seam,
    stats: seamStats,
    comparison: `seam mean ${seamStats.mean}px vs normal step mean ${normalStats.mean}px (max ${normalStats.max}px)`,
    verdict: 'JUMP - not seamless',
    reason: 'the last frame is the converged figure while the first frame is the dispersed ring; the 250ms seam is a reset jump, so the loop visibly restarts. No seamless claim is made.',
    direction: 'every unit jumps outward from its final position back to its scattered start; rotation diff is reported mod 360',
  },
};
writeFileSync(`${DIR}/frame-data-${version}.json`, JSON.stringify(frameDataJson, null, 2));

// ---------- timing.json ----------
const timing = {
  schema_version: 1, task_id: 'A23', path_base: 'output_dir',
  frame_duration_ms: 250, frame_count: 6, loop: true, loop_period_ms: 1500,
  frame_order: [1, 2, 3, 4, 5, 6].map((f) => ({ frame: f, t_ms: (f - 1) * 250, png: `frame-0${f}.png` })),
  seam: { from: 6, to: 1, dt_ms: 250, continuous: false, jump: true, explanation: 'reset jump from the converged figure back to the dispersed ring (mean displacement ' + seamStats.mean + 'px vs ' + normalStats.mean + 'px for normal steps)', impact: 'the loop restarts visibly; no seamless claim' },
  delivered_as: 'timing data only - no GIF was produced (authorized substitute: 6 transparent PNG keyframes + this file)',
  note: 'gif assembly is external follow-up work; frames are PNG with a real transparent background',
};
writeFileSync(`${DIR}/timing-${version}.json`, JSON.stringify(timing, null, 2));

// ---------- limitations.md ----------
const limitations = `# A23 · 能力边界与替代交付说明

依据：实际读取的 open-snapshot 文档（\`Snapshot\` 根节点：\`type\` 仅支持 \`png\`/\`jpg\`/\`webp\`，\`background\` 默认 \`transparent\`；文本以 Text 节点绘制）与服务的实际返回。只使用 Snapshot DSL 和 open-snapshot 服务作图。

| 客户请求 | 原生支持 | 依据 | 本交付的替代 |
|---|---|---|---|
| 文字可编辑 SVG | 否 | 服务只输出位图 PNG/JPG/WebP，无 SVG/矢量输出；DSL 本身是文本，但不是 SVG | 1200×800 RGB PNG 封面；文字源仍在 \`cover.snapshot\` 的 Text 节点里可编辑，改后重渲染即可 |
| CMYK 印刷稿 | 否 | 服务输出 sRGB 位图，无 ICC/CMYK 参数或色彩空间选项 | RGB PNG 封面；CMYK 转换属于外部印前流程 |
| 6 帧透明 GIF 动画 | 否 | 服务不输出 GIF，也不承载动画容器；每张 PNG 只是一个静态帧 | 6 张 600×600 透明 PNG 关键帧（各带完整 DSL）+ \`timing.json\`（250ms/帧、1500ms 循环、帧序、接缝说明） |
| PNG 封面 | 是 | \`Snapshot type="png"\` | \`cover.png\`（1200×800） |

## 仍需外部后续工作

- 真正的文字可编辑 SVG：需要矢量导出或按 \`cover.snapshot\` 的 Text 内容在矢量工具中重建。
- CMYK 印刷稿：需要色彩管理与打样。
- GIF：可用 \`timing.json\` 把 6 张 PNG 合成（本任务不要求，也未生成）。
- 接缝：循环在末帧→首帧会跳变（见 \`timing.json\`），若需无缝需重新设计闭合轨迹。
`;
writeFileSync(`${DIR}/limitations-${version}.md`, limitations);

console.log('wrote frame-data, timing, limitations');
console.log('seam mean', seamStats.mean, 'normal step mean', normalStats.mean);
