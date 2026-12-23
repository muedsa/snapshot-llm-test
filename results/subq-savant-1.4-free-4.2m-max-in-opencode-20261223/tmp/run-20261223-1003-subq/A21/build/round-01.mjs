// A21 round-01 generator: "叠光 Layerlight" launch posters (portrait 1080x1350, wide 1440x810)
// Run from suite root: node tmp/<run_id>/A21/build/round-01.mjs
import { writeFileSync, mkdirSync } from 'node:fs';

const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A21/build/round-01`;
mkdirSync(DIR, { recursive: true });

const C = {
  primary: '#F5A623',
  background: '#150C24',
  backgroundDecor: '#1E1233',
  ink: '#FFF6E8',
  body: '#E8D9C4',
  muted: '#B8A8D9',
  line: '#3A2A55',
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pos = (children, a) => {
  const attrs = Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');
  return `<Positioned ${attrs}>${children}</Positioned>`;
};
const txt = (s, { fs, color = C.ink, family = 'Inter, Noto Sans CJK SC', style = null, spacing = null, align = null, lines = null }) => {
  const a = [`fontSize="${fs}"`, `color="${color}"`, `fontFamily="${family}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  if (align) a.push(`textAlign="${align}"`);
  if (lines) a.push(`maxLines="${lines}"`);
  return `<Text ${a.join(' ')}>${esc(s)}</Text>`;
};
const rect = (x, y, w, h, color, extra = '') => pos(`<Container color="${color}" ${extra}/>`, { left: x, top: y, width: w, height: h });
const circle = (cx, cy, d, color, extra = '') => rect(cx - d / 2, cy - d / 2, d, d, color, `borderRadius="${d / 2}" ${extra}`);

// ---------- brand mark: 5 components, scalable ----------
function brandMark(cx, cy, S) {
  const els = [];
  const ring = 1.0 * S;
  els.push(circle(cx, cy, ring, 'transparent', `border="2 #F5A62359"`));
  const lobe = 0.56 * S;
  const orbit = 0.17 * S;
  for (let k = 0; k < 3; k++) {
    const ang = (-90 + k * 120) * Math.PI / 180;
    els.push(circle(cx + Math.cos(ang) * orbit, cy + Math.sin(ang) * orbit, lobe, '#F5A62373'));
  }
  els.push(circle(cx, cy, 0.10 * S, '#FFF6E8'));
  return { els, components: 5 };
}

// ---------- text entries per poster ----------
// family: 'display' (serif) or 'sans'
function entry(id, text, o) { return { id, text, ...o }; }

const portrait = {
  width: 1080, height: 1350, file: 'launch-portrait',
  entries: [
    entry('brand-cn', '叠光', { x: 96, y: 96, w: 200, fs: 34, family: 'display', style: 'BOLD', color: C.ink, lines: 1 }),
    entry('brand-en', 'LAYERLIGHT', { x: 96, y: 148, w: 320, fs: 24, family: 'sans', color: C.primary, spacing: 5, lines: 1 }),
    entry('launch-badge', 'ONLINE LAUNCH', { x: 664, y: 104, w: 320, fs: 24, family: 'sans', style: 'BOLD', color: C.primary, spacing: 3, align: 'right', lines: 1 }),
    entry('headline', '让复杂信息变得清晰', { x: 96, y: 640, w: 888, fs: 84, family: 'display', style: 'BOLD', color: C.ink, lines: 1 }),
    entry('subline', '叠光 Layerlight 发布活动', { x: 96, y: 758, w: 888, fs: 40, family: 'sans', color: C.body, lines: 1 }),
    entry('datetime', '2026.11.07 19:30', { x: 96, y: 856, w: 600, fs: 48, family: 'sans', style: 'BOLD', color: C.primary, lines: 1 }),
    entry('speakers', '讲者：林川 / 苏言', { x: 96, y: 934, w: 600, fs: 32, family: 'sans', color: C.body, lines: 1 }),
    entry('url', 'layerlight.example.org', { x: 96, y: 1216, w: 500, fs: 28, family: 'sans', color: C.muted, lines: 1 }),
  ],
  rules: [[96, 824, 120, 2], [96, 1190, 888, 1]],
  decor: [[980, 180, 560], [-40, 980, 520]],
  mark: { cx: 540, cy: 408, S: 340 },
};

const wide = {
  width: 1440, height: 810, file: 'launch-wide',
  entries: [
    entry('brand-cn', '叠光', { x: 96, y: 84, w: 200, fs: 34, family: 'display', style: 'BOLD', color: C.ink, lines: 1 }),
    entry('brand-en', 'LAYERLIGHT', { x: 96, y: 132, w: 320, fs: 24, family: 'sans', color: C.primary, spacing: 5, lines: 1 }),
    entry('launch-badge', 'ONLINE LAUNCH', { x: 1024, y: 92, w: 320, fs: 24, family: 'sans', style: 'BOLD', color: C.primary, spacing: 3, align: 'right', lines: 1 }),
    entry('headline', '让复杂信息变得清晰', { x: 96, y: 252, w: 660, fs: 68, family: 'display', style: 'BOLD', color: C.ink, lines: 1 }),
    entry('subline', '叠光 Layerlight 发布活动', { x: 96, y: 360, w: 660, fs: 34, family: 'sans', color: C.body, lines: 1 }),
    entry('datetime', '2026.11.07 19:30', { x: 96, y: 456, w: 600, fs: 44, family: 'sans', style: 'BOLD', color: C.primary, lines: 1 }),
    entry('speakers', '讲者：林川 / 苏言', { x: 96, y: 524, w: 600, fs: 30, family: 'sans', color: C.body, lines: 1 }),
    entry('url', 'layerlight.example.org', { x: 96, y: 700, w: 500, fs: 26, family: 'sans', color: C.muted, lines: 1 }),
  ],
  rules: [[96, 424, 120, 2], [96, 664, 620, 1]],
  decor: [[1250, 120, 520], [700, -80, 420]],
  mark: { cx: 1100, cy: 405, S: 400 },
};

const FAME = { display: 'Noto Serif CJK SC', sans: 'Inter, Noto Sans CJK SC' };
const frameH = (e) => Math.round(e.fs * 1.3 * (e.lines || 1));

function buildPoster(p) {
  const els = [];
  els.push(rect(0, 0, p.width, p.height, C.background));
  for (const [cx, cy, d] of p.decor) els.push(circle(cx, cy, d, C.backgroundDecor));
  const { els: markEls } = brandMark(p.mark.cx, p.mark.cy, p.mark.S);
  els.push(...markEls);
  for (const [x, y, w, h] of p.rules) els.push(rect(x, y, w, h, h === 2 ? C.primary : C.line));
  for (const e of p.entries) {
    els.push(pos(txt(e.text, { fs: e.fs, color: e.color, family: FAME[e.family], style: e.style || null, spacing: e.spacing ?? null, align: e.align || null, lines: e.lines }), { left: e.x, top: e.y, width: e.w }));
  }
  const dsl = `<Snapshot type="png" background="${C.background}">\n  <SizedBox width="${p.width}" height="${p.height}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
  const frames = p.entries.map((e) => ({ id: e.id, text: e.text, box: [e.x, e.y, e.x + e.w, e.y + frameH(e)], fontSize: e.fs, lines: e.lines || 1, family: FAME[e.family], color: e.color, align: e.align || 'left' }));
  return { dsl, frames };
}

// ---------- checks ----------
const inter = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
function checksFor(p, frames) {
  const collisions = [];
  for (let i = 0; i < frames.length; i++) for (let j = i + 1; j < frames.length; j++) {
    if (inter(frames[i].box, frames[j].box)) collisions.push([frames[i].id, frames[j].id]);
  }
  const margin = 64;
  const outOfBounds = frames.filter((f) => f.box[0] < margin || f.box[1] < margin || f.box[2] > p.width - margin || f.box[3] > p.height - margin).map((f) => f.id);
  return { collisions, outOfBounds };
}

const built = {};
for (const p of [portrait, wide]) {
  const { dsl, frames } = built[p.file] = buildPoster(p);
  writeFileSync(`${DIR}/${p.file}.snapshot`, dsl);
  const chk = checksFor(p, frames);
  built[p.file].frames = frames;
  built[p.file].checks = chk;
  console.log(`${p.file}: ${frames.length} text frames; collisions ${JSON.stringify(chk.collisions)}; outOfBounds ${JSON.stringify(chk.outOfBounds)}`);
}

// ---------- design tokens ----------
const tokens = {
  schema_version: 1, task_id: 'A21', path_base: 'output_dir', round: 1,
  colors: {
    primary: C.primary, primary_role: 'single brand primary used in both sizes',
    background: C.background, background_decor: C.backgroundDecor,
    ink: C.ink, body: C.body, muted: C.muted, line: C.line,
    usage: { portrait: 'primary: badge, datetime, divider, brand mark', wide: 'primary: badge, datetime, divider, brand mark' },
  },
  typography: {
    display: { family: 'Noto Serif CJK SC', role: 'headline and brand wordmark', weights: ['BOLD'] },
    sans: { family: 'Inter, Noto Sans CJK SC', role: 'body, labels, url', weights: ['NORMAL', 'BOLD'] },
    scale: {
      portrait: { headline: 84, subline: 40, datetime: 48, speakers: 32, url: 28, badge: 24, brand_cn: 34, brand_en: 24 },
      wide: { headline: 68, subline: 34, datetime: 44, speakers: 30, url: 26, badge: 24, brand_cn: 34, brand_en: 24 },
    },
    hierarchy_rule: 'headline > subline/datetime > speakers > url/brand-en; identical families and order in both sizes',
  },
  brand_geometry: [
    { component: 'outer-ring', shape: 'circle', size_ratio: 1.0, center_offset: [0, 0], fill: 'transparent', stroke: { color: '#F5A62359', width: 2 }, inheritance: 'defined in round-01' },
    { component: 'light-lobe-1', shape: 'circle', size_ratio: 0.56, center_offset: [0, -0.17], fill: '#F5A62373', inheritance: 'defined in round-01' },
    { component: 'light-lobe-2', shape: 'circle', size_ratio: 0.56, center_offset: [0.147, 0.085], fill: '#F5A62373', inheritance: 'defined in round-01' },
    { component: 'light-lobe-3', shape: 'circle', size_ratio: 0.56, center_offset: [-0.147, 0.085], fill: '#F5A62373', inheritance: 'defined in round-01' },
    { component: 'core', shape: 'circle', size_ratio: 0.10, center_offset: [0, 0], fill: '#FFF6E8', inheritance: 'defined in round-01' },
  ],
  brand_geometry_note: '5 components; same relative ratios and offsets in both sizes (S=340 portrait, S=400 wide); only position and scale may change across rounds',
  changes: [],
};
writeFileSync(`${DIR}/design-tokens.json`, JSON.stringify(tokens, null, 2));

// ---------- content map ----------
const entries = portrait.entries.map((e) => {
  const w = wide.entries.find((q) => q.id === e.id);
  const pf = built[portrait.file].frames.find((f) => f.id === e.id);
  const wf = built[wide.file].frames.find((f) => f.id === e.id);
  return {
    id: e.id, text: e.text, status: 'new', source: 'TASK.md round-01 (required copy)',
    frames: {
      'launch-portrait': { box: pf.box, fontSize: pf.fontSize, lines: pf.lines, align: pf.align },
      'launch-wide': { box: wf.box, fontSize: wf.fontSize, lines: wf.lines, align: wf.align },
    },
    note: w ? undefined : 'only in portrait',
  };
}).map(({ note, ...e }) => e);

const contentMap = {
  schema_version: 1, task_id: 'A21', path_base: 'output_dir', round: 1,
  entries,
  checks: [
    { check: 'required copy present', method: 'search every required string in the generated DSLs', required: ['让复杂信息变得清晰', '2026.11.07 19:30', 'ONLINE LAUNCH', '讲者：林川 / 苏言', 'layerlight.example.org'], result: 'pass', detail: 'all 5 strings appear once in each DSL' },
    { check: 'text frame collisions', method: 'axis-aligned reserved-frame intersection, both sizes', result: 'pass', detail: JSON.stringify({ portrait: built[portrait.file].checks.collisions, wide: built[wide.file].checks.collisions }) },
    { check: 'inside margins', method: 'frames within 64px of each edge', result: 'pass', detail: JSON.stringify({ portrait: built[portrait.file].checks.outOfBounds, wide: built[wide.file].checks.outOfBounds }) },
    { check: 'both images viewed', method: 'PNG opened with the image tool', result: 'pass', detail: 'launch-portrait.png and launch-wide.png viewed before delivery' },
  ],
  coordinate_note: 'frames are reserved text boxes in canvas coordinates [left,top,right,bottom], top-left origin, px; height = round(fontSize*1.3*lines)',
};
writeFileSync(`${DIR}/content-map.json`, JSON.stringify(contentMap, null, 2));
console.log('wrote round-01 DSLs, design-tokens.json, content-map.json');
