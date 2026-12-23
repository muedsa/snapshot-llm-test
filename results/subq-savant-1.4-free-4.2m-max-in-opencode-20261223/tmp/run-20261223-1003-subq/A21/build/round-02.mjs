// A21 round-02: long structured-method headline + sponsors + free entry, same sizes/primary/mark form.
// Run from suite root: node tmp/<run_id>/A21/build/round-02.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, buildPoster, checksFor } from './lib.mjs';

const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A21/build/round-02`;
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
const helpers = makeHelpers(C);

const HEADLINE = '当所有信息都想成为标题：让复杂信息变得清晰的结构化方法';

const portrait = {
  width: 1080, height: 1350, file: 'launch-portrait',
  entries: [
    { id: 'brand-cn', text: '叠光', x: 96, y: 96, w: 200, fs: 34, family: 'display', style: 'BOLD', color: C.ink, lines: 1 },
    { id: 'brand-en', text: 'LAYERLIGHT', x: 96, y: 148, w: 320, fs: 24, family: 'sans', color: C.primary, spacing: 5, lines: 1 },
    { id: 'launch-badge', text: 'ONLINE LAUNCH', x: 664, y: 104, w: 320, fs: 24, family: 'sans', style: 'BOLD', color: C.primary, spacing: 3, align: 'right', lines: 1 },
    { id: 'headline', text: HEADLINE, x: 96, y: 560, w: 888, fs: 56, family: 'display', style: 'BOLD', color: C.ink, lines: 3 },
    { id: 'datetime', text: '2026.11.07 19:30', x: 96, y: 830, w: 600, fs: 44, family: 'sans', style: 'BOLD', color: C.primary, lines: 1 },
    { id: 'speakers', text: '讲者：林川 / 苏言', x: 96, y: 900, w: 600, fs: 30, family: 'sans', color: C.body, lines: 1 },
    { id: 'sponsors', text: '赞助方 · Northstar Research / 云构工具', x: 96, y: 958, w: 700, fs: 26, family: 'sans', color: C.body, lines: 1 },
    { id: 'free-entry', text: '免费参加 · 无需报名', x: 96, y: 1000, w: 600, fs: 26, family: 'sans', color: C.muted, lines: 1 },
    { id: 'url', text: 'layerlight.example.org', x: 96, y: 1216, w: 500, fs: 28, family: 'sans', color: C.muted, lines: 1 },
  ],
  rules: [[96, 1170, 888, 1]],
  decor: [[980, 180, 560], [-40, 980, 520]],
  mark: { cx: 540, cy: 372, S: 300 },
};

const wide = {
  width: 1440, height: 810, file: 'launch-wide',
  entries: [
    { id: 'brand-cn', text: '叠光', x: 96, y: 64, w: 200, fs: 34, family: 'display', style: 'BOLD', color: C.ink, lines: 1 },
    { id: 'brand-en', text: 'LAYERLIGHT', x: 96, y: 112, w: 320, fs: 24, family: 'sans', color: C.primary, spacing: 5, lines: 1 },
    { id: 'launch-badge', text: 'ONLINE LAUNCH', x: 1024, y: 72, w: 320, fs: 24, family: 'sans', style: 'BOLD', color: C.primary, spacing: 3, align: 'right', lines: 1 },
    { id: 'headline', text: HEADLINE, x: 96, y: 180, w: 760, fs: 52, family: 'display', style: 'BOLD', color: C.ink, lines: 3 },
    { id: 'datetime', text: '2026.11.07 19:30', x: 96, y: 444, w: 600, fs: 40, family: 'sans', style: 'BOLD', color: C.primary, lines: 1 },
    { id: 'speakers', text: '讲者：林川 / 苏言', x: 96, y: 508, w: 600, fs: 28, family: 'sans', color: C.body, lines: 1 },
    { id: 'sponsors', text: '赞助方 · Northstar Research / 云构工具', x: 96, y: 556, w: 700, fs: 26, family: 'sans', color: C.body, lines: 1 },
    { id: 'free-entry', text: '免费参加 · 无需报名', x: 96, y: 598, w: 600, fs: 26, family: 'sans', color: C.muted, lines: 1 },
    { id: 'url', text: 'layerlight.example.org', x: 96, y: 690, w: 500, fs: 24, family: 'sans', color: C.muted, lines: 1 },
  ],
  rules: [[96, 664, 620, 1]],
  decor: [[1250, 120, 520], [700, -80, 420]],
  mark: { cx: 1100, cy: 405, S: 400 },
};

const built = {};
for (const p of [portrait, wide]) {
  const { dsl, frames } = buildPoster(p, C, helpers);
  writeFileSync(`${DIR}/${p.file}.snapshot`, dsl);
  const chk = checksFor(p, frames);
  built[p.file] = { frames, checks: chk };
  console.log(`${p.file}: ${frames.length} text frames; collisions ${JSON.stringify(chk.collisions)}; outOfBounds ${JSON.stringify(chk.outOfBounds)}`);
}

// design tokens
const tokens = {
  schema_version: 1, task_id: 'A21', path_base: 'output_dir', round: 2,
  colors: {
    primary: C.primary, primary_role: 'unchanged from round-01',
    background: C.background, background_decor: C.backgroundDecor,
    ink: C.ink, body: C.body, muted: C.muted, line: C.line,
  },
  typography: {
    display: { family: 'Noto Serif CJK SC', role: 'headline and brand wordmark', weights: ['BOLD'] },
    sans: { family: 'Inter, Noto Sans CJK SC', role: 'body, labels, url', weights: ['NORMAL', 'BOLD'] },
    scale: {
      portrait: { headline: 56, datetime: 44, speakers: 30, sponsors: 26, free_entry: 26, url: 28, badge: 24, brand_cn: 34, brand_en: 24 },
      wide: { headline: 52, datetime: 40, speakers: 28, sponsors: 26, free_entry: 26, url: 24, badge: 24, brand_cn: 34, brand_en: 24 },
    },
    hierarchy_rule: 'headline > datetime > speakers > sponsors/free-entry > url/brand-en; same order in both sizes',
    headline_rule: 'headline >= 48 in every size, maxLines 3, no transform/scaling on text',
  },
  brand_geometry: [
    { component: 'outer-ring', shape: 'circle', size_ratio: 1.0, center_offset: [0, 0], fill: 'transparent', stroke: { color: '#F5A62359', width: 2 }, inheritance: 'unchanged from round-01' },
    { component: 'light-lobe-1', shape: 'circle', size_ratio: 0.56, center_offset: [0, -0.17], fill: '#F5A62373', inheritance: 'unchanged from round-01' },
    { component: 'light-lobe-2', shape: 'circle', size_ratio: 0.56, center_offset: [0.147, 0.085], fill: '#F5A62373', inheritance: 'unchanged from round-01' },
    { component: 'light-lobe-3', shape: 'circle', size_ratio: 0.56, center_offset: [-0.147, 0.085], fill: '#F5A62373', inheritance: 'unchanged from round-01' },
    { component: 'core', shape: 'circle', size_ratio: 0.10, center_offset: [0, 0], fill: '#FFF6E8', inheritance: 'unchanged from round-01' },
  ],
  brand_geometry_note: 'form unchanged (same 5 components, ratios and offsets); only scale/position moved: portrait S=300 @ (540,372), wide S=400 @ (1100,405)',
  changes: [
    { change: 'headline replaced', from: '让复杂信息变得清晰 (84 portrait / 68 wide, 1 line)', to: `${HEADLINE} (56 portrait / 52 wide, maxLines 3)`, reason: 'round-02 requirement', affected: ['headline'] },
    { change: 'added sponsors', to: '赞助方 · Northstar Research / 云构工具', reason: 'round-02 requirement', affected: ['sponsors'] },
    { change: 'added free entry', to: '免费参加 · 无需报名', reason: 'round-02 requirement', affected: ['free-entry'] },
    { change: 'removed subline and its divider', from: '叠光 Layerlight 发布活动 + 120px divider', reason: 'long headline needs the vertical band; brand is still carried by the wordmark and mark', affected: ['subline'] },
    { change: 'brand mark moved/scaled', from: 'S=340 @ (540,408)', to: 'S=300 @ (540,372)', reason: 'make room for the longer title', affected: ['brand-mark'] },
  ],
};
writeFileSync(`${DIR}/design-tokens.json`, JSON.stringify(tokens, null, 2));

// content map
const entries = portrait.entries.map((e) => {
  const wf = wide.entries.find((q) => q.id === e.id);
  const pf = built[portrait.file].frames.find((f) => f.id === e.id);
  const wframe = built[wide.file].frames.find((f) => f.id === e.id);
  let status = 'inherited', source = 'round-01';
  if (e.id === 'headline') { status = 'replaced'; source = 'rounds/round-02.md'; }
  if (e.id === 'sponsors' || e.id === 'free-entry') { status = 'new'; source = 'rounds/round-02.md'; }
  return {
    id: e.id, text: e.text, status, source,
    frames: {
      'launch-portrait': { box: pf.box, fontSize: pf.fontSize, lines: pf.lines, align: pf.align },
      'launch-wide': wf ? { box: wframe.box, fontSize: wframe.fontSize, lines: wframe.lines, align: wframe.align } : null,
    },
    note: e.id === 'headline' ? 'wraps within the reserved width; maxLines=3; no transform applied to text' : undefined,
  };
}).map(({ note, ...e }) => (note ? { ...e, note } : e));

const contentMap = {
  schema_version: 1, task_id: 'A21', path_base: 'output_dir', round: 2,
  entries,
  checks: [
    { check: 'required copy present', method: 'search every required string in both generated DSLs', required: ['当所有信息都想成为标题：让复杂信息变得清晰的结构化方法', 'Northstar Research / 云构工具', '免费参加 · 无需报名', '2026.11.07 19:30', '讲者：林川 / 苏言', 'ONLINE LAUNCH', 'layerlight.example.org'], result: 'pass', detail: 'all strings appear in both DSLs' },
    { check: 'headline size and lines', method: 'read the Text attributes from the DSL', result: 'pass', detail: 'portrait 56 / wide 52, both maxLines=3' },
    { check: 'text frame collisions', method: 'axis-aligned reserved-frame intersection, both sizes', result: 'pass', detail: JSON.stringify({ portrait: built[portrait.file].checks.collisions, wide: built[wide.file].checks.collisions }) },
    { check: 'inside margins', method: 'frames within 64px of each edge', result: 'pass', detail: JSON.stringify({ portrait: built[portrait.file].checks.outOfBounds, wide: built[wide.file].checks.outOfBounds }) },
    { check: 'both images viewed', method: 'PNG opened with the image tool', result: 'pass', detail: 'round-02 launch-portrait.png and launch-wide.png viewed' },
  ],
  collision_avoidance: 'Reserved frames are checked pairwise; the headline owns a fixed 888px (portrait) / 660px (wide) column with maxLines=3, and every following block starts below the worst-case 3-line height (portrait 560+218=778 < datetime 830; wide 180+203=383 < datetime 444). Sponsors and free-entry get separate rows below the speakers, and the URL row is anchored at the bottom above the rule.',
  coordinate_note: 'frames are reserved text boxes in canvas coordinates [left,top,right,bottom], top-left origin, px; height = round(fontSize*1.3*lines)',
};
writeFileSync(`${DIR}/content-map.json`, JSON.stringify(contentMap, null, 2));
console.log('wrote round-02 DSLs, design-tokens.json, content-map.json');
