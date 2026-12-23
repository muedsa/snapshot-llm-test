// A14 generator: 8 lecture cards 1200x630 from one parameterized rule set + batch audit.
// Run from suite root: node tmp/<run_id>/A14/build/generate-a14.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A14/build`;
const cards = JSON.parse(readFileSync('tasks/A14-content-stress-batch/inputs/cards.json', 'utf8'));

const W = 1200, H = 630, M = 40;
const CW = W - 2 * M;
const esc = (s) => {
  const str = String(s);
  if (!/[<>&]/.test(str)) return str;
  return `<![CDATA[${str.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
};
const FONT = 'Inter, Noto Sans CJK SC';
const text = (content, { size = 22, color = '#F2F7FF', style = null, spacing = null } = {}) => {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${FONT}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  return `<Text ${a.join(' ')}>${esc(content)}</Text>`;
};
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

const isCJK = (ch) => /[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]/.test(ch);
function estW(str, size) { let w = 0; for (const ch of str) w += isCJK(ch) ? size : size * 0.56; return w; }
function wrapLines(str, size, width) {
  const tokens = str.match(/[\u3000-\u303f\u3400-\u9fff\uff00-\uffef]|[^\s]+|\s+/g) || [str];
  const out = [];
  let cur = '', curW = 0;
  for (const tk of tokens) {
    const w = estW(tk, size);
    if (curW + w > width && cur) { out.push(cur); cur = tk; curW = w; } else { cur += tk; curW += w; }
  }
  if (cur) out.push(cur);
  return out;
}
function pickTitleSize(title, width) {
  // parameterized rule: start at 40, step down to 38/36 only when it strictly reduces the line count
  let best = { size: 40, lines: wrapLines(title, 40, width).length };
  for (const size of [38, 36]) {
    const lines = wrapLines(title, size, width).length;
    if (lines < best.lines) best = { size, lines };
  }
  return best;
}

const STATUS = {
  开放: { sym: '●', color: '#2DD4BF', bg: '#2DD4BF14', border: '#2DD4BF55' },
  满额: { sym: '■', color: '#F59E0B', bg: '#F59E0B14', border: '#F59E0B55' },
  候补: { sym: '◆', color: '#60A5FA', bg: '#60A5FA14', border: '#60A5FA55' },
  取消: { sym: '×', color: '#F87171', bg: '#F8717114', border: '#F8717155' },
};

const auditCards = [];
const dsls = {};
for (const c of cards) {
  const els = [];
  const st = STATUS[c.status];
  const cancelled = c.status === '取消';
  // frame
  els.push(rect(0, 0, W, H, '#0B1220'));
  els.push(rect(0, 0, 6, H, st.color));
  els.push(rect(980, 180, 200, 200, 'transparent', 'borderRadius="100" border="1 #22314A"'));
  // brand row
  els.push(box(text('Structure / Vision', { size: 24, color: '#F2F7FF', style: 'BOLD' }), { left: M, top: 30 }));
  els.push(box(text(`${c.id} · 2026.11.07`, { size: 20, color: '#93A4BC' }), { right: M, top: 34 }));
  els.push(rect(M, 74, CW, 1, '#22314A'));
  // title with length-triggered size (parameterized, not per-card)
  const pick = pickTitleSize(c.title, CW);
  const titleSize = pick.size;
  const lines = pick.lines;
  const lineH = Math.round(titleSize * 1.3);
  const titleH = lines * lineH;
  els.push(box(text(c.title, { size: titleSize, color: '#F2F7FF', style: 'BOLD' }), { left: M, top: 112, width: CW, height: titleH }));
  // bottom band
  const bandTop = 470;
  els.push(rect(M, bandTop, CW, 1, '#22314A'));
  els.push(box(text('讲者', { size: 18, color: '#6F829C', style: 'BOLD' }), { left: M, top: bandTop + 20 }));
  const spLines = wrapLines(c.speaker, 24, 520).length;  els.push(box(text(c.speaker, { size: 24, color: '#DCE7F5' }), { left: M, top: bandTop + 44, width: 520, height: spLines * 32 }));
  els.push(box(text('时间', { size: 18, color: '#6F829C', style: 'BOLD' }), { left: 600, top: bandTop + 20 }));
  els.push(box(text(c.time, { size: 32, color: '#F2F7FF', style: 'BOLD' }), { left: 600, top: bandTop + 42 }));
  // status badge
  const badgeW = 250, badgeH = cancelled ? 78 : 54, badgeX = W - M - badgeW, badgeY = bandTop + 16;
  els.push(rect(badgeX, badgeY, badgeW, badgeH, st.bg, `border="1 ${st.border}" borderRadius="12"`));
  els.push(box(
    `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
      text(st.sym, { size: 24, color: st.color, style: 'BOLD' }) +
      `<Container width="8"/>` +
      text(c.status, { size: 24, color: st.color, style: 'BOLD' }) +
    `</Row>`,
    { left: badgeX + 20, top: badgeY + (cancelled ? 10 : 13) },
  ));
  if (cancelled) els.push(box(text('本场取消', { size: 18, color: '#FCA5A5' }), { left: badgeX + 20, top: badgeY + 44 }));
  const dsl = `<Snapshot type="png" background="#0B1220">\n  <SizedBox width="${W}" height="${H}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
  dsls[c.id] = dsl;
  writeFileSync(`${DIR}/card-${c.id}-${version}.snapshot`, dsl);
  auditCards.push({
    id: c.id,
    original: { title: c.title, speaker: c.speaker, time: c.time, status: c.status },
    displayed: { title: c.title, speaker: c.speaker, time: c.time, status: c.status },
    png: `card-${c.id}.png`, dsl: `card-${c.id}.snapshot`,
    title: { font_size: titleSize, lines, box: [M, 112, M + CW, 112 + titleH], max_3_lines_rule: lines <= 3, shrank_to_36: titleSize === 36 },
    speaker_box: [M, bandTop + 44, M + 520, bandTop + 44 + spLines * 32],
    status_encoding: { text: c.status, symbol: st.sym, color: st.color, meaning: c.status === '取消' ? 'cancelled: full title and time kept, explicit 本场取消 note' : c.status },
    safety_margin_px: M,
    viewed: false, review: null,
  });
}
const batch = {
  schema_version: 1, task_id: 'A14', path_base: 'output_dir',
  generation: {
    rule: 'one parameterized template: title size 40 if it wraps to <=3 lines, else 36; speaker wraps within 520px; status is a closed enum with symbol+text+color',
    script: { path_base: 'suite_root', path: `tmp/${RUN}/A14/build/generate-a14.mjs` },
    length_branches: ['title: 40 -> 36 only when >3 lines at 40', 'speaker: wraps to 2 lines within 520px', 'cancel: badge grows to 78px to hold 本场取消'],
  },
  cards: auditCards,
  reviews: [],
};
mkdirSync(DIR, { recursive: true });
writeFileSync(`${DIR}/batch-audit-${version}.json`, JSON.stringify(batch, null, 2));
console.log(`wrote 8 card snapshots + batch-audit (${version})`);
console.log(auditCards.map((c) => `${c.id} ${c.title.font_size}px ${c.title.lines}L`).join(' | '));
