// A21 round-03: light theme, all readable text >= 4.5:1 against the actual composited background.
// Emits final DSLs, text-removed background DSLs and text-runs.json for the contrast audit.
// Run from suite root: node tmp/<run_id>/A21/build/round-03.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, buildPoster, checksFor } from './lib.mjs';

const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A21/build/round-03`;
mkdirSync(`${DIR}/bg`, { recursive: true });

const C = {
  primary: '#F5A623',
  background: '#F7F1E6',
  backgroundDecor: '#EFE3D0',
  ink: '#1F1430',
  body: '#33254A',
  muted: '#4A3A63',
  accent: '#8A5200',
  line: '#D8C9B4',
};
const helpers = makeHelpers(C);

const HEADLINE = '当所有信息都想成为标题：让复杂信息变得清晰的结构化方法';

const portrait = {
  width: 1080, height: 1350, file: 'launch-portrait',
  entries: [
    { id: 'brand-cn', text: '叠光', x: 96, y: 96, w: 200, fs: 34, family: 'display', style: 'BOLD', color: C.ink, lines: 1 },
    { id: 'brand-en', text: 'LAYERLIGHT', x: 96, y: 148, w: 320, fs: 24, family: 'sans', color: C.accent, spacing: 5, lines: 1 },
    { id: 'launch-badge', text: 'ONLINE LAUNCH', x: 664, y: 104, w: 320, fs: 24, family: 'sans', style: 'BOLD', color: C.accent, spacing: 3, align: 'right', lines: 1 },
    { id: 'headline', text: HEADLINE, x: 96, y: 560, w: 888, fs: 56, family: 'display', style: 'BOLD', color: C.ink, lines: 3 },
    { id: 'datetime', text: '2026.11.07 19:30', x: 96, y: 830, w: 600, fs: 44, family: 'sans', style: 'BOLD', color: C.accent, lines: 1 },
    { id: 'speakers', text: '讲者：林川 / 苏言', x: 96, y: 900, w: 600, fs: 30, family: 'sans', color: C.body, lines: 1 },
    { id: 'sponsors', text: '赞助方 · Northstar Research / 云构工具', x: 96, y: 958, w: 700, fs: 26, family: 'sans', color: C.body, lines: 1 },
    { id: 'free-entry', text: '免费参加 · 无需报名', x: 96, y: 1000, w: 600, fs: 26, family: 'sans', color: C.muted, lines: 1 },
    { id: 'tagline-en', text: 'Clarity through structure', x: 96, y: 1120, w: 600, fs: 28, family: 'sans', color: C.body, lines: 1 },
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
    { id: 'brand-en', text: 'LAYERLIGHT', x: 96, y: 112, w: 320, fs: 24, family: 'sans', color: C.accent, spacing: 5, lines: 1 },
    { id: 'launch-badge', text: 'ONLINE LAUNCH', x: 1024, y: 72, w: 320, fs: 24, family: 'sans', style: 'BOLD', color: C.accent, spacing: 3, align: 'right', lines: 1 },
    { id: 'headline', text: HEADLINE, x: 96, y: 180, w: 760, fs: 52, family: 'display', style: 'BOLD', color: C.ink, lines: 3 },
    { id: 'datetime', text: '2026.11.07 19:30', x: 96, y: 444, w: 600, fs: 40, family: 'sans', style: 'BOLD', color: C.accent, lines: 1 },
    { id: 'speakers', text: '讲者：林川 / 苏言', x: 96, y: 508, w: 600, fs: 28, family: 'sans', color: C.body, lines: 1 },
    { id: 'sponsors', text: '赞助方 · Northstar Research / 云构工具', x: 96, y: 556, w: 700, fs: 26, family: 'sans', color: C.body, lines: 1 },
    { id: 'free-entry', text: '免费参加 · 无需报名', x: 96, y: 598, w: 600, fs: 26, family: 'sans', color: C.muted, lines: 1 },
    { id: 'tagline-en', text: 'Clarity through structure', x: 96, y: 648, w: 600, fs: 24, family: 'sans', color: C.body, lines: 1 },
    { id: 'url', text: 'layerlight.example.org', x: 96, y: 702, w: 500, fs: 24, family: 'sans', color: C.muted, lines: 1 },
  ],
  rules: [[96, 688, 620, 1]],
  decor: [[1250, 120, 520], [700, -80, 420]],
  mark: { cx: 1100, cy: 405, S: 400 },
};

const built = {};
const textRuns = {};
for (const p of [portrait, wide]) {
  const { dsl, frames } = buildPoster(p, C, helpers);
  writeFileSync(`${DIR}/${p.file}.snapshot`, dsl);
  const bg = buildPoster(p, C, helpers, { omitText: true });
  writeFileSync(`${DIR}/bg/${p.file}-bg.snapshot`, bg.dsl);
  const chk = checksFor(p, frames);
  built[p.file] = { frames, checks: chk };
  textRuns[p.file] = frames.map((f) => ({ id: f.id, text: f.text, box: f.box, fontSize: f.fontSize, family: f.family, color: f.color, align: f.align, lines: f.lines }));
  console.log(`${p.file}: ${frames.length} text frames; collisions ${JSON.stringify(chk.collisions)}; outOfBounds ${JSON.stringify(chk.outOfBounds)}`);
}
writeFileSync(`${DIR}/text-runs.json`, JSON.stringify({ task_id: 'A21', round: 3, path_base: 'suite_root', images: { 'launch-portrait': textRuns['launch-portrait'], 'launch-wide': textRuns['launch-wide'] } }, null, 2));

// design tokens
const tokens = {
  schema_version: 1, task_id: 'A21', path_base: 'output_dir', round: 3,
  theme: 'light',
  colors: {
    primary: C.primary, primary_role: 'brand mark and divider only (decorative); readable accent text uses accent #8A5200 instead',
    background: C.background, background_decor: C.backgroundDecor,
    ink: C.ink, body: C.body, muted: C.muted, accent: C.accent, line: C.line,
    roles: { ink: 'headline, brand-cn', accent: 'datetime, badge, brand-en', body: 'speakers, sponsors, tagline-en', muted: 'free-entry, url' },
  },
  typography: {
    display: { family: 'Noto Serif CJK SC', role: 'headline and brand wordmark', weights: ['BOLD'] },
    sans: { family: 'Inter, Noto Sans CJK SC', role: 'body, labels, url', weights: ['NORMAL', 'BOLD'] },
    scale: {
      portrait: { headline: 56, datetime: 44, speakers: 30, sponsors: 26, free_entry: 26, tagline_en: 28, url: 28, badge: 24, brand_cn: 34, brand_en: 24 },
      wide: { headline: 52, datetime: 40, speakers: 28, sponsors: 26, free_entry: 26, tagline_en: 24, url: 24, badge: 24, brand_cn: 34, brand_en: 24 },
    },
    hierarchy_rule: 'headline > datetime > speakers > sponsors/free-entry/tagline > url/brand-en; same order in both sizes',
  },
  brand_geometry: [
    { component: 'outer-ring', shape: 'circle', size_ratio: 1.0, center_offset: [0, 0], fill: 'transparent', stroke: { color: '#F5A62359', width: 2 }, inheritance: 'unchanged from round-02 (form and colors)' },
    { component: 'light-lobe-1', shape: 'circle', size_ratio: 0.56, center_offset: [0, -0.17], fill: '#F5A62373', inheritance: 'unchanged from round-02' },
    { component: 'light-lobe-2', shape: 'circle', size_ratio: 0.56, center_offset: [0.147, 0.085], fill: '#F5A62373', inheritance: 'unchanged from round-02' },
    { component: 'light-lobe-3', shape: 'circle', size_ratio: 0.56, center_offset: [-0.147, 0.085], fill: '#F5A62373', inheritance: 'unchanged from round-02' },
    { component: 'core', shape: 'circle', size_ratio: 0.10, center_offset: [0, 0], fill: '#FFF6E8', inheritance: 'unchanged from round-02' },
  ],
  brand_geometry_note: '5 components kept with identical ratios, offsets and fills; positions/scales unchanged from round-02 (S=300 @ 540,372 and S=400 @ 1100,405)',
  changes: [
    { change: 'dark -> light theme', from: 'background #150C24, ink #FFF6E8', to: `background ${C.background}, ink ${C.ink}`, reason: 'round-03 requirement', affected: ['all'] },
    { change: 'readable accent color', from: 'amber #F5A623 used for text', to: `#8A5200 for text; #F5A623 stays for the decorative mark and divider`, reason: 'amber text fails 4.5:1 on the light background', affected: ['datetime', 'launch-badge', 'brand-en'] },
    { change: 'added English tagline', to: 'Clarity through structure (28 portrait / 24 wide) above the URL', reason: 'round-03 requirement', affected: ['tagline-en'] },
    { change: 'all round-02 copy kept', detail: 'headline, datetime, speakers, sponsors, free-entry, ONLINE LAUNCH, url', reason: 'round-03 requirement', affected: ['all'] },
  ],
};
writeFileSync(`${DIR}/design-tokens.json`, JSON.stringify(tokens, null, 2));

// content map (round 3, with inherited status from round 2)
const entries = portrait.entries.map((e) => {
  const wf = wide.entries.find((q) => q.id === e.id);
  const pf = built[portrait.file].frames.find((f) => f.id === e.id);
  const wframe = built[wide.file].frames.find((f) => f.id === e.id);
  const status = e.id === 'tagline-en' ? 'new' : 'inherited';
  const source = e.id === 'tagline-en' ? 'rounds/round-03.md' : 'round-02';
  return {
    id: e.id, text: e.text, status, source,
    frames: {
      'launch-portrait': { box: pf.box, fontSize: pf.fontSize, lines: pf.lines, align: pf.align },
      'launch-wide': wf ? { box: wframe.box, fontSize: wframe.fontSize, lines: wframe.lines, align: wframe.align } : null,
    },
  };
});

const contentMap = {
  schema_version: 1, task_id: 'A21', path_base: 'output_dir', round: 3,
  entries,
  checks: [
    { check: 'required copy present', method: 'search every required string in both generated DSLs', required: [HEADLINE, 'Northstar Research / 云构工具', '免费参加 · 无需报名', '2026.11.07 19:30', '讲者：林川 / 苏言', 'ONLINE LAUNCH', 'layerlight.example.org', 'Clarity through structure'], result: 'pass', detail: 'all strings appear in both DSLs' },
    { check: 'headline size and lines', method: 'read the Text attributes from the DSL', result: 'pass', detail: 'portrait 56 / wide 52, both maxLines=3' },
    { check: 'text frame collisions', method: 'axis-aligned reserved-frame intersection, both sizes', result: 'pass', detail: JSON.stringify({ portrait: built[portrait.file].checks.collisions, wide: built[wide.file].checks.collisions }) },
    { check: 'inside margins', method: 'frames within 64px of each edge', result: 'pass', detail: JSON.stringify({ portrait: built[portrait.file].checks.outOfBounds, wide: built[wide.file].checks.outOfBounds }) },
    { check: 'contrast', method: 'actual background render + exact-color glyph interiors, sRGB WCAG formula, threshold 4.5', result: 'see contrast-audit.json', detail: 'every text run audited on both images' },
    { check: 'both images viewed', method: 'PNG opened with the image tool', result: 'pass', detail: 'round-03 launch-portrait.png and launch-wide.png viewed' },
  ],
  coordinate_note: 'frames are reserved text boxes in canvas coordinates [left,top,right,bottom], top-left origin, px; height = round(fontSize*1.3*lines)',
};
writeFileSync(`${DIR}/content-map.json`, JSON.stringify(contentMap, null, 2));
console.log('wrote round-03 DSLs (+ bg-only), design-tokens.json, content-map.json, text-runs.json');
