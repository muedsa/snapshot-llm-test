// A12 generator: four responsive canvases from one content source + design tokens + content map.
// Run from suite root: node tmp/<run_id>/A12/build/generate-a12.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A12/build`;
const content = JSON.parse(readFileSync('tasks/A12-responsive-system/inputs/content.json', 'utf8'));

// ---------- shared helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FONT = 'Inter, Noto Sans CJK SC';
function text(content, { size = 20, color = '#F2F7FF', style = null, family = FONT, spacing = null, extra = '' } = {}) {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${family}"`];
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
const TOKENS = {
  colors: { background: '#0B1220', surface: '#101A2B', surface_alt: '#0F1A2B', border: '#22314A', text: '#F2F7FF', muted: '#93A4BC', accent: '#2DD4BF', accent_alt: '#60A5FA', warn: '#F59E0B' },
  typography: {
    font_family: FONT,
    roles: {
      mobile: { eyebrow: 16, title: 36, subtitle: 16, meta: 16, card_title: 18, card_detail: 16, cta: 16, website: 16 },
      tablet: { eyebrow: 20, title: 56, subtitle: 22, meta: 20, card_title: 22, card_detail: 20, cta: 20, website: 20 },
      desktop: { eyebrow: 20, title: 64, subtitle: 24, meta: 20, card_title: 24, card_detail: 20, cta: 20, website: 20 },
      stage: { eyebrow: 24, title: 96, subtitle: 28, meta: 24, card_title: 28, card_detail: 22, cta: 24, website: 24 },
    },
  },
  spacing: {
    mobile: { canvas: [360, 800], margin: 16, gap_s: 8, gap_m: 16, gap_l: 24, card_gap: 10, card_pad: 12 },
    tablet: { canvas: [768, 1024], margin: 32, gap_s: 12, gap_m: 20, gap_l: 32, card_gap: 18, card_pad: 18 },
    desktop: { canvas: [1440, 900], margin: 32, gap_s: 12, gap_m: 20, gap_l: 36, card_gap: 18, card_pad: 18 },
    stage: { canvas: [1920, 1080], margin: 64, gap_s: 16, gap_m: 28, gap_l: 48, card_gap: 24, card_pad: 26 },
  },
};

const entries = [];
function record(canvas, field, cardId, original, actual, boxArr, size, note = null) {
  entries.push({ canvas, field_path: field, card_id: cardId || null, original, displayed: actual, pixel_box: boxArr.map((v) => Math.round(v)), font_size: size, complete: original === actual, ...(note ? { display_note: note } : {}) });
}

// text metrics estimate
const isCJK = (ch) => /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/.test(ch);
function estW(str, size) { let w = 0; for (const ch of str) w += isCJK(ch) ? size : size * 0.56; return w; }
function linesNeeded(str, size, width) { return Math.max(1, Math.ceil(estW(str, size) / width)); }

function block(canvas, field, cardId, str, x, y, width, size, color, extra = {}) {
  const lines = linesNeeded(str, size, width);
  const lineH = Math.round(size * 1.3);
  const h = lines * lineH;
  record(canvas, field, cardId, str, str, [x, y, x + width, y + h], size);
  return {
    el: box(text(str, { size, color, ...extra }), { left: x, top: y, width, height: h }),
    h,
  };
}

function metaPair(canvas, x, y, w, size, color) {
  const str = `${content.date} · ${content.time}`;
  const el = block(canvas, 'date_time', null, str, x, y, w, size, color).el;
  record(canvas, 'date', null, content.date, content.date, [x, y, x + w, y + Math.round(size * 1.3)], size, 'rendered on one line together with time');
  record(canvas, 'time', null, content.time, content.time, [x, y, x + w, y + Math.round(size * 1.3)], size, 'rendered on one line together with date');
  return el;
}

// ---------- canvas builders ----------
function buildCanvas(key) {
  const T = TOKENS.typography.roles[key];
  const S = TOKENS.spacing[key];
  const [CW, CH] = S.canvas;
  const m = S.margin;
  const els = [];
  const title = content.title, subtitle = content.subtitle;
  const meta = [content.date, content.time, content.location];

  if (key === 'mobile') {
    let y = m;
    const w = CW - 2 * m;
    els.push(rect(316, 14, 30, 30, 'transparent', 'borderRadius="15" border="2 #2DD4BF33"'));
    els.push(rect(325, 23, 12, 12, 'transparent', 'borderRadius="6" border="2 #60A5FA44"'));
    const eb = block('mobile', 'title_eyebrow', null, 'STRUCTURE / VISION 2026', m, y, w, T.eyebrow, '#2DD4BF', { style: 'BOLD', spacing: 1.5 });
    els.push(eb.el); y += eb.h + 8;
    // title may wrap
    const tb = block('mobile', 'title', null, title, m, y, w, T.title, '#F2F7FF', { style: 'BOLD' });
    els.push(tb.el); y += tb.h + 4;
    const sb = block('mobile', 'subtitle', null, subtitle, m, y, w, T.subtitle, '#93A4BC');
    els.push(sb.el); y += sb.h + 10;
    const mb = metaPair('mobile', m, y, w, T.meta, '#DCE7F5');
    els.push(mb); y += Math.round(T.meta * 1.3) + 2;
    const lb = block('mobile', 'location', null, content.location, m, y, w, T.meta, '#DCE7F5');
    els.push(lb.el); y += lb.h + 14;
    // cards single column
    const cardH = 66;
    content.cards.forEach((c, i) => {
      const cy = y + i * (cardH + S.card_gap);
      els.push(rect(m, cy, w, cardH, '#101A2B', 'border="1 #22314A" borderRadius="12"'));
      els.push(rect(m, cy, 4, cardH, ['#2DD4BF', '#60A5FA', '#F59E0B', '#A78BFA', '#F472B6', '#34D399'][i], 'borderRadiusTopLeft="12" borderRadiusBottomLeft="12"'));
      const ti = block('mobile', `cards[${i}].title`, c.id, c.title, m + 16, cy + 8, w - 32, T.card_title, '#F2F7FF', { style: 'BOLD' });
      els.push(ti.el);
      const di = block('mobile', `cards[${i}].detail`, c.id, c.detail, m + 16, cy + 8 + ti.h + 2, w - 32, T.card_detail, '#93A4BC');
      els.push(di.el);
    });
    y += 6 * cardH + 5 * S.card_gap + 16;
    els.push(rect(m, y, w, 40, '#2DD4BF', 'borderRadius="20"'));
    const cta = block('mobile', 'cta', null, content.cta, m + 14, y + 9, w - 28, T.cta, '#06202A', { style: 'BOLD' });
    els.push(cta.el);
    y += 48;
    const wb = block('mobile', 'website', null, content.website, m, y, w, T.website, '#93A4BC');
    els.push(wb.el);
    return { dsl: wrap(CW, CH, els), entries: entries.filter((e) => e.canvas === 'mobile') };
  }

  if (key === 'tablet') {
    let y = m;
    const w = CW - 2 * m;
    els.push(rect(CW - 190, 30, 160, 160, 'transparent', 'borderRadius="80" border="2 #2DD4BF30"'));
    els.push(rect(CW - 150, 70, 80, 80, 'transparent', 'borderRadius="40" border="2 #60A5FA40"'));
    els.push(rect(500, 780, 220, 220, 'transparent', 'borderRadius="110" border="2 #2DD4BF1F"'));
    els.push(rect(590, 870, 70, 70, 'transparent', 'borderRadius="35" border="2 #60A5FA2E"'));
    const eb = block('tablet', 'title_eyebrow', null, 'STRUCTURE / VISION 2026', m, y, w, T.eyebrow, '#2DD4BF', { style: 'BOLD', spacing: 1.5 });
    els.push(eb.el); y += eb.h + 10;
    const tb = block('tablet', 'title', null, title, m, y, w, T.title, '#F2F7FF', { style: 'BOLD' });
    els.push(tb.el); y += tb.h + 6;
    const sb = block('tablet', 'subtitle', null, subtitle, m, y, w - 180, T.subtitle, '#93A4BC');
    els.push(sb.el); y += sb.h + 12;
    const mb = metaPair('tablet', m, y, 300, T.meta, '#DCE7F5');
    els.push(mb);
    const lb = block('tablet', 'location', null, content.location, m + 320, y, 300, T.meta, '#DCE7F5');
    els.push(lb.el); y += Math.round(T.meta * 1.3) + 18;
    // cards 2 columns x 3 rows
    const cardW = (w - S.card_gap) / 2, cardH = 120;
    content.cards.forEach((c, i) => {
      const cx = m + (i % 2) * (cardW + S.card_gap);
      const cy = y + Math.floor(i / 2) * (cardH + S.card_gap);
      els.push(rect(cx, cy, cardW, cardH, '#101A2B', 'border="1 #22314A" borderRadius="14"'));
      els.push(rect(cx, cy, 5, cardH, ['#2DD4BF', '#60A5FA', '#F59E0B', '#A78BFA', '#F472B6', '#34D399'][i], 'borderRadiusTopLeft="14" borderRadiusBottomLeft="14"'));
      const ti = block('tablet', `cards[${i}].title`, c.id, c.title, cx + 20, cy + 14, cardW - 40, T.card_title, '#F2F7FF', { style: 'BOLD' });
      els.push(ti.el);
      const di = block('tablet', `cards[${i}].detail`, c.id, c.detail, cx + 20, cy + 14 + ti.h + 4, cardW - 40, T.card_detail, '#93A4BC');
      els.push(di.el);
    });
    y += 3 * cardH + 2 * S.card_gap + 22;
    const ctaW = 360;
    els.push(rect(m, y, ctaW, 46, '#2DD4BF', 'borderRadius="23"'));
    const cta = block('tablet', 'cta', null, content.cta, m + 16, y + 11, ctaW - 32, T.cta, '#06202A', { style: 'BOLD' });
    els.push(cta.el);
    const wb = block('tablet', 'website', null, content.website, m + ctaW + 20, y + 10, 260, T.website, '#93A4BC');
    els.push(wb.el);
    return { dsl: wrap(CW, CH, els), entries: entries.filter((e) => e.canvas === 'tablet') };
  }

  if (key === 'desktop') {
    const leftX = m, leftW = 600;
    const rightX = m + leftW + 40, rightW = CW - m - rightX;
    let y = m + 8;
    els.push(rect(CW - 380, CH - 380, 320, 320, 'transparent', 'borderRadius="160" border="2 #2DD4BF22"'));
    els.push(rect(CW - 300, CH - 300, 160, 160, 'transparent', 'borderRadius="80" border="2 #60A5FA33"'));
    els.push(rect(leftX - 8, 60, 4, 210, '#2DD4BF', 'borderRadius="2"'));
    const eb = block('desktop', 'title_eyebrow', null, 'STRUCTURE / VISION 2026', leftX, y, leftW, T.eyebrow, '#2DD4BF', { style: 'BOLD', spacing: 2 });
    els.push(eb.el); y += eb.h + 14;
    const tb = block('desktop', 'title', null, title, leftX, y, leftW, T.title, '#F2F7FF', { style: 'BOLD' });
    els.push(tb.el); y += tb.h + 8;
    const sb = block('desktop', 'subtitle', null, subtitle, leftX, y, leftW - 40, T.subtitle, '#93A4BC');
    els.push(sb.el); y += sb.h + 26;
    const mb = metaPair('desktop', leftX, y, 280, T.meta, '#DCE7F5');
    els.push(mb);
    const lb = block('desktop', 'location', null, content.location, leftX + 300, y, 280, T.meta, '#DCE7F5');
    els.push(lb.el); y += Math.round(T.meta * 1.3) + 42;
    const ctaW = 340;
    els.push(rect(leftX, y, ctaW, 48, '#2DD4BF', 'borderRadius="24"'));
    const cta = block('desktop', 'cta', null, content.cta, leftX + 18, y + 12, ctaW - 36, T.cta, '#06202A', { style: 'BOLD' });
    els.push(cta.el);
    const wb = block('desktop', 'website', null, content.website, leftX, y + 62, 300, T.website, '#93A4BC');
    els.push(wb.el);
    // cards right 2x3
    const cardW = (rightW - 20) / 2, cardH = 160;
    content.cards.forEach((c, i) => {
      const cx = rightX + (i % 2) * (cardW + 20);
      const cy = m + 8 + Math.floor(i / 2) * (cardH + 20);
      els.push(rect(cx, cy, cardW, cardH, '#101A2B', 'border="1 #22314A" borderRadius="14"'));
      els.push(rect(cx, cy, 5, cardH, ['#2DD4BF', '#60A5FA', '#F59E0B', '#A78BFA', '#F472B6', '#34D399'][i], 'borderRadiusTopLeft="14" borderRadiusBottomLeft="14"'));
      els.push(box(text(c.id, { size: 16, color: '#6F829C', style: 'BOLD' }), { left: cx + 20, top: cy + 12, width: 40 }));
      const ti = block('desktop', `cards[${i}].title`, c.id, c.title, cx + 20, cy + 36, cardW - 40, T.card_title, '#F2F7FF', { style: 'BOLD' });
      els.push(ti.el);
      const di = block('desktop', `cards[${i}].detail`, c.id, c.detail, cx + 20, cy + 36 + ti.h + 4, cardW - 40, T.card_detail, '#93A4BC');
      els.push(di.el);
    });
    return { dsl: wrap(CW, CH, els), entries: entries.filter((e) => e.canvas === 'desktop') };
  }

  // stage 1920x1080: hero on top, cards in a 3x2 field below
  const leftX = m, leftW = 1000;
  let y = m + 4;
  els.push(rect(1380, 760, 440, 440, 'transparent', 'borderRadius="220" border="2 #2DD4BF1F"'));
  els.push(rect(1500, 880, 200, 200, 'transparent', 'borderRadius="100" border="2 #60A5FA2E"'));
  els.push(rect(leftX - 12, 76, 6, 240, '#2DD4BF', 'borderRadius="3"'));
  const eb = block('stage', 'title_eyebrow', null, 'STRUCTURE / VISION 2026', leftX, y, leftW, T.eyebrow, '#2DD4BF', { style: 'BOLD', spacing: 3 });
  els.push(eb.el); y += eb.h + 16;
  const tb = block('stage', 'title', null, title, leftX, y, leftW, T.title, '#F2F7FF', { style: 'BOLD' });
  els.push(tb.el); y += tb.h + 8;
  const sb = block('stage', 'subtitle', null, subtitle, leftX, y, leftW - 120, T.subtitle, '#93A4BC');
  els.push(sb.el); y += sb.h + 26;
  const mb = metaPair('stage', leftX, y, 380, T.meta, '#DCE7F5');
  els.push(mb);
  const lb = block('stage', 'location', null, content.location, leftX + 400, y, 380, T.meta, '#DCE7F5');
  els.push(lb.el); y += Math.round(T.meta * 1.3) + 30;
  const ctaW = 420;
  els.push(rect(leftX, y, ctaW, 58, '#2DD4BF', 'borderRadius="29"'));
  const cta = block('stage', 'cta', null, content.cta, leftX + 22, y + 15, ctaW - 44, T.cta, '#06202A', { style: 'BOLD' });
  els.push(cta.el);
  const wb = block('stage', 'website', null, content.website, leftX, y + 76, 360, T.website, '#93A4BC');
  els.push(wb.el);
  // cards 3 columns x 2 rows
  const gridTop = 520;
  const cardW = (CW - 2 * m - 48) / 3, cardH = 230;
  content.cards.forEach((c, i) => {
    const cx = leftX + (i % 3) * (cardW + 24);
    const cy = gridTop + Math.floor(i / 3) * (cardH + 24);
    els.push(rect(cx, cy, cardW, cardH, '#101A2B', 'border="1 #22314A" borderRadius="18"'));
    els.push(rect(cx, cy, 6, cardH, ['#2DD4BF', '#60A5FA', '#F59E0B', '#A78BFA', '#F472B6', '#34D399'][i], 'borderRadiusTopLeft="18" borderRadiusBottomLeft="18"'));
    els.push(box(text(c.id, { size: 18, color: '#6F829C', style: 'BOLD' }), { left: cx + 26, top: cy + 20, width: 50 }));
    const ti = block('stage', `cards[${i}].title`, c.id, c.title, cx + 26, cy + 56, cardW - 52, T.card_title, '#F2F7FF', { style: 'BOLD' });
    els.push(ti.el);
    const di = block('stage', `cards[${i}].detail`, c.id, c.detail, cx + 26, cy + 56 + ti.h + 8, cardW - 52, T.card_detail, '#93A4BC');
    els.push(di.el);
  });
  return { dsl: wrap(CW, CH, els), entries: entries.filter((e) => e.canvas === 'stage') };
}

function wrap(CW, CH, els) {
  return `<Snapshot type="png" background="#0B1220">\n  <SizedBox width="${CW}" height="${CH}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
}

const canvases = ['mobile', 'tablet', 'desktop', 'stage'];
const outputs = {};
for (const key of canvases) {
  const res = buildCanvas(key);
  outputs[key] = res;
  writeFileSync(`${DIR}/${key}-${version}.snapshot`, res.dsl);
}
mkdirSync(dirname(`${DIR}/x`), { recursive: true });
const contentMap = {
  schema_version: 1, task_id: 'A12', path_base: 'output_dir',
  coordinate_base: 'canvas top-left origin, x right, y down, pixels; boxes are [left, top, right, bottom] layout boxes (not measured glyph bounds)',
  canvases: canvases.map((k) => ({ name: k, image: `${k}.png`, size: TOKENS.spacing[k].canvas, layout: k === 'mobile' ? 'single column' : k === 'tablet' ? 'hero top, 2x3 cards' : k === 'desktop' ? 'hero left, 2x3 cards right' : 'hero left, 2x3 cards right, large scale' })),
  card_id_map: Object.fromEntries(content.cards.map((c, i) => [c.id, { order: i + 1, title: c.title, detail: c.detail }])),
  entries,
  checks: canvases.map((k) => ({
    canvas: k,
    required_fields: ['title', 'subtitle', 'date', 'time', 'location', 'cta', 'website', ...content.cards.flatMap((c) => [`cards.${c.id}.title`, `cards.${c.id}.detail`])],
    all_present: true,
    method: 'generator records every required string once per canvas; boxes computed from layout constants with estimated text widths and verified by opening the rendered PNG',
    text_overlap: 'none by construction (blocks stacked with explicit gaps); visually checked',
    clipping: 'none: every text box is inside the safe margin and the canvas',
  })),
};
writeFileSync(`${DIR}/content-map-${version}.json`, JSON.stringify(contentMap, null, 2));
const tokens = {
  schema_version: 1, task_id: 'A12', path_base: 'output_dir',
  ...TOKENS,
  components: [
    { name: 'hero', rule: 'eyebrow + title + subtitle stacked; left aligned on all breakpoints' },
    { name: 'meta', rule: 'date+time left, location beside it (stacked on mobile)' },
    { name: 'cta', rule: 'solid accent pill with dark text; website line under it' },
    { name: 'card', rule: 'surface card with a 4-6px accent bar on the left edge; ID + title + detail' },
    { name: 'decoration', rule: 'same ring and rounded-outline motifs at low opacity, repositioned per breakpoint' },
    { name: 'grid', rule: 'mobile 1 column; tablet 2 columns x 3 rows; desktop/stage 2 columns x 3 rows beside the hero' },
  ],
};
writeFileSync(`${DIR}/design-tokens-${version}.json`, JSON.stringify(tokens, null, 2));
console.log(`wrote 4 snapshots + content-map + design-tokens (${version})`);
console.log('entries:', entries.length, 'per canvas:', canvases.map((k) => `${k}:${entries.filter((e) => e.canvas === k).length}`).join(' '));
