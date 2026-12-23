// A02 generator: conference schedule swimlanes (1920x1200) + mobile guide (720x1280).
// Run from suite root: node tmp/<run_id>/A02/build/generate-a02.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A02/build`;
const OUT_WIDE = `${DIR}/agenda-wide-${version}.snapshot`;
const OUT_MOBILE = `${DIR}/agenda-mobile-${version}.snapshot`;
const OUT_AUDIT = `${DIR}/schedule-audit-${version}.json`;

// ---------- data ----------
const csv = readFileSync('tasks/A02-conference-schedule/inputs/agenda.csv', 'utf8').trim().split(/\r?\n/);
const head = csv[0].split(',');
const events = csv.slice(1).map((line) => {
  const c = line.split(',');
  const o = {};
  head.forEach((k, i) => (o[k] = c[i]));
  o.startMin = toMin(o.start);
  o.endMin = toMin(o.end);
  o.duration = o.endMin - o.startMin;
  return o;
});
const venues = JSON.parse(readFileSync('tasks/A02-conference-schedule/inputs/venues.json', 'utf8'));
const CAT = venues.categories;
const CAT_COLOR = { keynote: '#F59E0B', workshop: '#2DD4BF', talk: '#60A5FA', demo: '#A78BFA', panel: '#F472B6' };
const VENUE_NAME = { A: '主会场', B: '工作坊厅', C: '实验剧场' };
const VENUE_ORDER = ['A', 'B', 'C'];

function toMin(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}
function hhmm(min) {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

// ---------- audit calculations ----------
const DAY_START = toMin('09:00'), DAY_END = toMin('16:00');
const LUNCH = { start: toMin('12:00'), end: toMin('13:00') };
const byVenue = Object.fromEntries(VENUE_ORDER.map((v) => [v, events.filter((e) => e.venue === v).sort((a, b) => a.startMin - b.startMin)]));
const venueGaps = [];
for (const v of VENUE_ORDER) {
  let cursor = DAY_START;
  for (const e of byVenue[v]) {
    if (e.startMin > cursor) {
      // split around the common lunch break
      const a = cursor, b = e.startMin;
      if (b <= LUNCH.start || a >= LUNCH.end) venueGaps.push({ venue: v, start: hhmm(a), end: hhmm(b), minutes: b - a });
      else {
        if (a < LUNCH.start) venueGaps.push({ venue: v, start: hhmm(a), end: hhmm(LUNCH.start), minutes: LUNCH.start - a });
        if (b > LUNCH.end) venueGaps.push({ venue: v, start: hhmm(LUNCH.end), end: hhmm(b), minutes: b - LUNCH.end });
      }
    }
    cursor = Math.max(cursor, e.endMin);
  }
  if (cursor < DAY_END) {
    const a = cursor, b = DAY_END;
    if (b <= LUNCH.start || a >= LUNCH.end) venueGaps.push({ venue: v, start: hhmm(a), end: hhmm(b), minutes: b - a });
    else {
      if (a < LUNCH.start) venueGaps.push({ venue: v, start: hhmm(a), end: hhmm(LUNCH.start), minutes: LUNCH.start - a });
      if (b > LUNCH.end) venueGaps.push({ venue: v, start: hhmm(LUNCH.end), end: hhmm(b), minutes: b - LUNCH.end });
    }
  }
}
const conflicts = [];
for (const v of VENUE_ORDER) {
  const list = byVenue[v];
  for (let i = 1; i < list.length; i++) {
    if (list[i].startMin < list[i - 1].endMin) {
      conflicts.push({ venue: v, a: list[i - 1].id, b: list[i].id, overlap: `${hhmm(list[i].startMin)}–${hhmm(list[i - 1].endMin)}` });
    }
  }
}

// ---------- helpers ----------
const FONT = 'Inter, Noto Sans CJK SC';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = (s) => esc(s).replace(/"/g, '&quot;');
function text(content, { size = 20, color = '#E6EDF7', style = null, family = FONT, spacing = null, extra = '' } = {}) {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${escA(family)}"`];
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

// ================= WIDE 1920x1200 =================
const W = 1920, H = 1200, PAD = 40;
const AXIS_X0 = 200, AXIS_X1 = 1880;
const PX_PER_MIN = (AXIS_X1 - AXIS_X0) / (DAY_END - DAY_START); // 4
const xTime = (min) => AXIS_X0 + (min - DAY_START) * PX_PER_MIN;
const laneTop0 = 180, laneH = 206, laneGap = 8;
const laneTop = (i) => laneTop0 + i * (laneH + laneGap);
const laneBottomAll = laneTop(2) + laneH;
const blockTop = (i) => laneTop(i) + 36;
const blockH = 134;

const hourLabels = [];
for (let h = 9; h <= 16; h++) {
  const x = xTime(h * 60);
  hourLabels.push(box(
    `<Container alignment="CENTER">` + text(`${String(h).padStart(2, '0')}:00`, { size: 18, color: '#8CA0BA' }) + `</Container>`,
    { left: x - 40, top: 146, width: 80 },
  ));
}

const wideBlocks = {};
const laneEls = VENUE_ORDER.map((v, i) => {
  const top = laneTop(i);
  const laneHours = [];
  for (let h = 9; h <= 16; h++) {
    const x = xTime(h * 60) - PAD;
    if (h > 9 && h < 16) laneHours.push(rect(x, 0, 1, laneH, '#1B2941'));
  }
  for (let m = DAY_START + 30; m < DAY_END; m += 60) laneHours.push(rect(xTime(m) - PAD, 0, 1, laneH, '#141F33'));
  const blocks = byVenue[v].map((e) => {
    const x = xTime(e.startMin);
    const w = e.duration * PX_PER_MIN - 4;
    const color = CAT_COLOR[e.category];
    wideBlocks[e.id] = [x, blockTop(i), x + w, blockTop(i) + blockH];
    const inner = w - 24;
    const cap1 = Math.floor(inner / 20);
    const showTitle = e.title.length <= cap1 * 2;
    const showSpeaker = showTitle && inner >= 200;
    const timeStr = inner < 100 ? e.start : `${e.start}–${e.end}`;
    const titleEl = showTitle
      ? text(e.title, { size: 20, color: '#F2F7FF', extra: 'maxLines="2" overflow="CLIP"' })
      : '';
    const speakerEl = showSpeaker ? `<Container height="4"/>` + text(e.speaker, { size: 18, color: '#A9B8CC' }) : '';
    return box(
      `<Container color="${color}22" borderLeft="4 SOLID ${color}" borderRadius="8" padding="10 12">` +
        `<Column crossAxisAlignment="START">` +
          `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
            text(e.id.slice(1), { size: 20, color, style: 'BOLD' }) +
            (inner >= 150 ? `<Container width="8"/>` + text(CAT[e.category], { size: 16, color: '#A9B8CC' }) : '') +
          `</Row>` +
          `<Container height="4"/>` +
          text(`${timeStr}`, { size: 18, color: '#C7D5E7' }) +
          (titleEl ? `<Container height="6"/>` + titleEl : '') +
          speakerEl +
        `</Column>` +
      `</Container>`,
      { left: x - PAD + 2, top: 36, width: w, height: blockH },
    );
  }).join('');
  return box(
    `<Container color="#0F1A2B" border="1 #1E2C44" borderRadius="12">` +
      `<Stack alignment="TOP_LEFT">` +
        laneHours.join('') +
        box(
          `<Column crossAxisAlignment="START">` +
            text(v, { size: 30, color: ['#2DD4BF', '#60A5FA', '#A78BFA'][i], style: 'BOLD' }) +
            text(VENUE_NAME[v], { size: 18, color: '#C7D5E7' }) +
            `<Container height="2"/>` +
            text(`${venues[v].capacity} 座`, { size: 16, color: '#7E90A8' }) +
          `</Column>`,
          { left: 20, top: 30, width: 140 },
        ) +
        blocks +
      `</Stack>` +
    `</Container>`,
    { left: PAD, top, width: AXIS_X1 - PAD, height: laneH },
  );
});

const lunch = box(
  `<Container color="#F59E0B12" border="1 #F59E0B33" borderRadius="8" alignment="TOP_CENTER" padding="6 0">` +
    text('公共午休 12:00–13:00', { size: 18, color: '#FBBF24' }) +
  `</Container>`,
  { left: xTime(LUNCH.start), top: laneTop0 - 8, width: (LUNCH.end - LUNCH.start) * PX_PER_MIN, height: laneBottomAll - laneTop0 + 16 },
);

// legend
const legendEls = Object.entries(CAT).map(([k, label]) =>
  `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
    `<Container width="12" height="12" borderRadius="3" color="${CAT_COLOR[k]}"/>` +
    `<Container width="6"/>` +
    text(label, { size: 18, color: '#A9B8CC' }) +
  `</Row>` + `<Container width="18"/>`).join('');

// index
const IDX_COL_W = 597, IDX_GAP = 24, IDX_X0 = PAD, IDX_TOP = 858, IDX_ROW_H = 56;
const sorted = [...events].sort((a, b) => a.startMin - b.startMin || a.venue.localeCompare(b.venue));
const idxEls = sorted.map((e, i) => {
  const col = i % 3, row = Math.floor(i / 3);
  const x = IDX_X0 + col * (IDX_COL_W + IDX_GAP);
  const y = IDX_TOP + row * IDX_ROW_H;
  const color = CAT_COLOR[e.category];
  return box(
    `<Column crossAxisAlignment="START">` +
      `<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">` +
        `<Container width="34" height="24" borderRadius="5" color="${color}26" alignment="CENTER">` +
          text(e.id.slice(1), { size: 18, color, style: 'BOLD' }) +
        `</Container>` +
        `<Container width="8"/>` +
        text(e.title, { size: 20, color: '#F2F7FF' }) +
      `</Row>` +
      `<Container height="4"/>` +
      text(`${e.start}–${e.end} · ${e.speaker} · ${CAT[e.category]} · ${e.venue} 会场`, { size: 18, color: '#8CA0BA' }) +
    `</Column>`,
    { left: x, top: y, width: IDX_COL_W },
  );
}).join('');

const wideHeader = [
  box(text('Structure / Vision 2026', { size: 36, color: '#F2F7FF', style: 'BOLD' }), { left: PAD, top: 34 }),
  box(text('全日日程 · 2026.11.07 · 云构中心 · A / B / C 会场 · Asia/Shanghai', { size: 20, color: '#93A4BC' }), { left: PAD, top: 82 }),
  box(`<Row mainAxisSize="MIN" crossAxisAlignment="CENTER">${legendEls}</Row>`, { right: PAD, top: 44 }),
  box(text('15 场活动 · 3 会场 · 09:00–16:00', { size: 18, color: '#6F829C' }), { right: PAD, top: 76 }),
];

const wideDsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${[...wideHeader, ...hourLabels, ...laneEls, lunch,
  box(text('活动索引 · 与泳道块编号对应', { size: 18, color: '#6F829C', style: 'BOLD' }), { left: PAD, top: 830 }),
  idxEls,
  box(text('读图：横轴为 09:00–16:00 线性时间，块宽与起止时长成比例；块内放不下标题时以下方索引为准，未改变任何时间。', { size: 18, color: '#5E7089' }), { left: PAD, top: 1152 }),
  box(text('会场容量：A 320 · B 80 · C 160', { size: 18, color: '#5E7089' }), { right: PAD, top: 1152 }),
].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

// ================= MOBILE 720x1280 =================
const MW = 720, MH = 1280, MPAD = 28;
const morning = sorted.filter((e) => e.startMin < LUNCH.start);
const afternoon = sorted.filter((e) => e.startMin >= LUNCH.end);
const itemH = 62, itemPitch = 66;
const morningTop = 156;
const lunchTop = morningTop + 8 * itemPitch + 4;
const afternoonHeaderTop = lunchTop + 50;
const afternoonTop = afternoonHeaderTop + 34;

const mobileBoxes = {};
function mobileItem(e, top) {
  const color = CAT_COLOR[e.category];
  mobileBoxes[e.id] = [MPAD, top, MW - MPAD, top + itemH];
  return box(
    `<Container color="#101A2B" border="1 #1E2C44" borderLeft="4 SOLID ${color}" borderRadius="10" padding="8 14">` +
      `<Row crossAxisAlignment="CENTER">` +
        `<Container width="36">` + text(e.id.slice(1), { size: 20, color, style: 'BOLD' }) + `</Container>` +
        `<Container width="6"/>` +
        `<Column crossAxisAlignment="START">` +
          text(e.title, { size: 20, color: '#F2F7FF' }) +
          `<Container height="3"/>` +
          text(`${e.start}–${e.end} · ${e.venue} 会场 · ${CAT[e.category]}`, { size: 18, color: '#8CA0BA' }) +
        `</Column>` +
      `</Row>` +
    `</Container>`,
    { left: MPAD, top, width: MW - MPAD * 2, height: itemH },
  );
}
const morningItems = morning.map((e, i) => mobileItem(e, morningTop + i * itemPitch)).join('');
const afternoonItems = afternoon.map((e, i) => mobileItem(e, afternoonTop + i * itemPitch)).join('');

const mobileDsl =
`<Snapshot type="png" background="#0B1220">
  <SizedBox width="${MW}" height="${MH}">
    <Stack alignment="TOP_LEFT">
${[
  box(text('Structure / Vision 2026', { size: 26, color: '#F2F7FF', style: 'BOLD' }), { left: MPAD, top: 24 }),
  box(text('全日导览 · 2026.11.07', { size: 18, color: '#93A4BC' }), { left: MPAD, top: 60 }),
  box(text('云构中心 · A / B / C 会场 · 讲者详见完整日程', { size: 18, color: '#93A4BC' }), { left: MPAD, top: 86 }),
  box(
    `<Row mainAxisAlignment="SPACE_BETWEEN" crossAxisAlignment="CENTER">` +
      text('上午 · 09:00–12:00', { size: 20, color: '#F2F7FF', style: 'BOLD' }) +
      text(`${morning.length} 场`, { size: 18, color: '#6F829C' }) +
    `</Row>`,
    { left: MPAD, top: 130, width: MW - MPAD * 2 },
  ),
  morningItems,
  box(
    `<Container color="#F59E0B14" border="1 #F59E0B33" borderRadius="10" alignment="CENTER">` +
      text('公共午休 12:00–13:00 · 三会场同步', { size: 18, color: '#FBBF24' }) +
    `</Container>`,
    { left: MPAD, top: lunchTop, width: MW - MPAD * 2, height: 42 },
  ),
  box(
    `<Row mainAxisAlignment="SPACE_BETWEEN" crossAxisAlignment="CENTER">` +
      text('下午 · 13:00–16:00', { size: 20, color: '#F2F7FF', style: 'BOLD' }) +
      text(`${afternoon.length} 场`, { size: 18, color: '#6F829C' }) +
    `</Row>`,
    { left: MPAD, top: afternoonHeaderTop, width: MW - MPAD * 2 },
  ),
  afternoonItems,
  box(text('共 15 场 · 容量 A 320 / B 80 / C 160', { size: 18, color: '#5E7089' }), { left: MPAD, top: 1246 }),
  box(text('时间均为 Asia/Shanghai', { size: 18, color: '#5E7089' }), { right: MPAD, top: 1246 }),
].map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

mkdirSync(dirname(OUT_WIDE), { recursive: true });
writeFileSync(OUT_WIDE, wideDsl);
writeFileSync(OUT_MOBILE, mobileDsl);
const audit = {
  schema_version: 1,
  task_id: 'A02',
  path_base: 'output_dir',
  generated_at: new Date().toISOString(),
  time_axis: {
    timezone: 'Asia/Shanghai',
    date: '2026-11-07',
    day_start: '09:00',
    day_end: '16:00',
    canvas: { wide: [1920, 1200], mobile: [720, 1280] },
    pixel_start_x: AXIS_X0,
    pixel_end_x: AXIS_X1,
    px_per_minute: PX_PER_MIN,
    mapping: 'x_px = 200 + (minute - 540) * 4 on the wide canvas; mobile is a grouped list, not a time-scaled axis',
  },
  events: events.map((e) => ({
    id: e.id, venue: e.venue, start: e.start, end: e.end, duration_min: e.duration,
    title: e.title, speaker: e.speaker, category: e.category,
  })),
  venue_gaps: venueGaps,
  lunch_break: { start: '12:00', end: '13:00', shared_by_all_venues: true, separate_from_events: true },
  conflicts,
  content_map: sorted.map((e) => ({
    event: e.id,
    fields: ['id', 'title', 'speaker', 'start-end', 'category', 'venue'],
    wide: { image: 'agenda-wide.png', block_box: wideBlocks[e.id].map((n) => Math.round(n * 1000) / 1000), title_shown_in_block: e.title.length <= Math.floor((wideBlocks[e.id][2] - wideBlocks[e.id][0] - 24) / 20) * 2 },
    mobile: { image: 'agenda-mobile.png', card_box: mobileBoxes[e.id].map((n) => Math.round(n * 1000) / 1000), speaker_in_mobile: false },
  })),
};
writeFileSync(OUT_AUDIT, JSON.stringify(audit, null, 2));
console.log(`wrote ${OUT_WIDE}, ${OUT_MOBILE}, ${OUT_AUDIT}`);
console.log(`conflicts=${conflicts.length} gaps=${venueGaps.length}`);
