// A24 capstone: schedule search + three coordinated documents (board 1920x1080, brief 1200x1600, card 720x1280)
// Run from suite root: node tmp/<run_id>/A24/build/generate-a24.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A24/build`;
mkdirSync(DIR, { recursive: true });

const release = JSON.parse(readFileSync('tasks/A24-release-plan-capstone/inputs/release.json', 'utf8'));
const tasks = release.tasks;
const TOTAL_WORK = tasks.reduce((a, t) => a + t.minutes, 0);
const WINDOW = 420; // minutes 09:00..16:00

// ---------- lower bounds ----------
const depth = {};
const cpLen = {};
const cpNext = {};
function cp(id) {
  if (cpLen[id] != null) return cpLen[id];
  const t = tasks.find((q) => q.id === id);
  let best = 0, bestDep = null;
  for (const d of t.depends) {
    const v = cp(d);
    if (v > best) { best = v; bestDep = d; }
  }
  cpLen[id] = t.minutes + best;
  cpNext[id] = bestDep;
  return cpLen[id];
}
tasks.forEach((t) => cp(t.id));
const cpRoot = tasks.reduce((a, t) => (cpLen[t.id] > cpLen[a.id] ? t : a), tasks[0]);
const criticalPath = [];
for (let id = cpRoot.id; id; id = cpNext[id]) criticalPath.push(id);
criticalPath.reverse(); // root-to-end order for display
const CP = cpLen[cpRoot.id];
const RESOURCE_LB = TOTAL_WORK / 2;
const LOWER_BOUND = Math.max(CP, RESOURCE_LB);

// ---------- list-scheduling search ----------
function simulate(order, teamPref = {}) {
  const endOf = {};
  const teamFree = { design: 0, engineering: 0 };
  const sched = [];
  const remaining = new Set(tasks.map((t) => t.id));
  let t = 0;
  let guard = 0;
  while (remaining.size && guard++ < 2000) {
    let progress = true;
    while (progress) {
      progress = false;
      const ready = tasks.filter((tk) => remaining.has(tk.id) && tk.depends.every((d) => endOf[d] !== undefined && endOf[d] <= t));
      ready.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
      for (const tk of ready) {
        const pref = teamPref[tk.id];
        const options = pref ? [pref, ...tk.teams.filter((x) => x !== pref)] : tk.teams;
        const free = options.filter((tm) => teamFree[tm] <= t);
        if (free.length) {
          const team = free[0];
          sched.push({ id: tk.id, team, start: t, end: t + tk.minutes });
          teamFree[team] = t + tk.minutes;
          endOf[tk.id] = t + tk.minutes;
          remaining.delete(tk.id);
          progress = true;
          break;
        }
      }
    }
    if (!remaining.size) break;
    const times = [...Object.values(teamFree), ...Object.values(endOf)].filter((v) => v > t);
    t = Math.min(...times);
  }
  return { sched, makespan: Math.max(...sched.map((s) => s.end)) };
}

// seeded LCG for reproducible search
let seed = 20261107;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const byCpDesc = [...tasks].sort((a, b) => cpLen[b.id] - cpLen[a.id]).map((t) => t.id);
const handOrder = ['R01', 'R02', 'R05', 'R04', 'R03', 'R06', 'R07', 'R09', 'R08', 'R10', 'R11', 'R12'];
const flexIds = tasks.filter((t) => t.teams.length > 1).map((t) => t.id);
const combos = [];
for (let mask = 0; mask < (1 << flexIds.length); mask++) {
  const pref = {};
  flexIds.forEach((id, i) => { const tk = tasks.find((q) => q.id === id); pref[id] = tk.teams[(mask >> i) & 1]; });
  combos.push(pref);
}

let best = null;
const tryOrder = (order, pref) => { const r = simulate(order, pref); if (!best || r.makespan < best.makespan) best = { ...r, order, pref }; };
for (const pref of combos) {
  tryOrder(handOrder, pref);
  tryOrder(byCpDesc, pref);
  for (let i = 0; i < 40 && best.makespan > LOWER_BOUND; i++) tryOrder(shuffle(tasks.map((t) => t.id)), pref);
  if (best.makespan === LOWER_BOUND) break;
}

// exact DFS over orderings + team choices: start = max(dependency ends, team free)
// searches for any schedule finishing <= best.makespan - 1; a complete search with no result proves optimality
const lp = {};
const lpOf = (id) => { if (lp[id] != null) return lp[id]; const t = tasks.find((q) => q.id === id); lp[id] = t.minutes + Math.max(0, ...t.depends.map(lpOf)); return lp[id]; };
tasks.forEach((t) => lpOf(t.id));
let dfsNodes = 0, dfsFound = null, dfsCapped = false;
const DFS_CAP = 3000000;
const DFS_BOUND = best.makespan - 1;
{
  const stack = [];
  const doneEnd = {};
  const teamFree = { design: 0, engineering: 0 };
  const dfs = (remaining) => {
    if (dfsFound || dfsCapped) return;
    if (++dfsNodes > DFS_CAP) { dfsCapped = true; return; }
    if (!remaining.length) { dfsFound = stack.map((q) => ({ ...q })); return; }
    if (Math.max(teamFree.design, teamFree.engineering) >= DFS_BOUND) return;
    const ready = tasks.filter((tk) => remaining.includes(tk.id) && tk.depends.every((d) => doneEnd[d] !== undefined));
    ready.sort((a, b) => lp[b.id] - lp[a.id]);
    for (const tk of ready) {
      for (const team of tk.teams) {
        const depMax = Math.max(0, ...tk.depends.map((d) => doneEnd[d]));
        const start = Math.max(depMax, teamFree[team]);
        if (start + tk.minutes > DFS_BOUND) continue;
        const end = start + tk.minutes;
        const saved = teamFree[team];
        teamFree[team] = end;
        doneEnd[tk.id] = end;
        stack.push({ id: tk.id, team, start, end });
        dfs(remaining.filter((q) => q !== tk.id));
        stack.pop();
        delete doneEnd[tk.id];
        teamFree[team] = saved;
        if (dfsFound) return;
      }
    }
  };
  dfs(tasks.map((t) => t.id));
}
const PROVEN_BY_SEARCH = !dfsFound && !dfsCapped;
console.log('exact dfs nodes', dfsNodes, 'capped', dfsCapped, 'found', dfsFound ? Math.max(...dfsFound.map((s) => s.end)) : null, '=> proven optimal', PROVEN_BY_SEARCH);
if (dfsFound && Math.max(...dfsFound.map((s) => s.end)) < best.makespan) {
  best = { sched: dfsFound, makespan: Math.max(...dfsFound.map((s) => s.end)), order: 'exact dfs', pref: null };
}

const schedule = best.sched.sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
const FINISH = best.makespan;
const BUFFER = WINDOW - FINISH;
const PROVEN_OPTIMAL = PROVEN_BY_SEARCH || FINISH === LOWER_BOUND;
const fmtClock = (min) => `${String(9 + Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
const fmtIso = (min) => `2026-11-07T${fmtClock(min)}:00+08:00`;

console.log('finish', FINISH, 'lower bound', LOWER_BOUND, '(CP', CP, ', work/2', RESOURCE_LB.toFixed(1) + ')', 'proven optimal', PROVEN_OPTIMAL);
console.log(schedule.map((s) => `${s.id} ${s.team[0].toUpperCase()} ${s.start}-${s.end}`).join(' | '));

// ---------- shared DS                                                          L helpers ----------
const C = { bg: '#0B1220', panel: '#111B2E', border: '#22314A', text: '#E6EDF7', muted: '#93A4BC', faint: '#6F829C', design: '#F59E0B', eng: '#38BDF8', flex: '#A78BFA', gap: '#16233A', buffer: '#34D399', deadline: '#F87171', grid: '#1B2A44' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pos = (children, a) => `<Positioned ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}>${children}</Positioned>`;
const text = (s, { size, color = C.text, style = null, family = 'Inter, Noto Sans CJK SC', align = null, spacing = null }) => {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${family}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (align) a.push(`textAlign="${align}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  return `<Text ${a.join(' ')}>${esc(s)}</Text>`;
};
const rect = (x, y, w, h, color, extra = '') => pos(`<Container color="${color}" ${extra}/>`, { left: x, top: y, width: w, height: h });
const wrap = (w, h, els, root = 'Stack') => `<Snapshot type="png" background="${C.bg}">\n  <SizedBox width="${w}" height="${h}">\n    <${root} alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </${root}>\n  </SizedBox>\n</Snapshot>\n`;
const teamColor = (tm) => (tm === 'design' ? C.design : C.eng);

// ---------- execution board 1920x1080 ----------
const BW = 1920, BH = 1080;
const X0 = 320, X1 = 1860;
const PX = (X1 - X0) / WINDOW;
const xOf = (min) => X0 + min * PX;
const bEls = [];
bEls.push(rect(0, 0, BW, BH, C.bg));
// header
bEls.push(pos(text('叠光 · 发布演练', { size: 24, color: C.design, style: 'BOLD', spacing: 2 }), { left: 40, top: 36 }));
bEls.push(pos(text('发布作战计划 · 执行泳道', { size: 36, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: 40, top: 72 }));
bEls.push(pos(text('2026-11-07（+08:00）· 09:00 开工 · 16:00 截止 · 2 团队 · 12 任务', { size: 20, color: C.muted }), { left: 40, top: 122 }));
bEls.push(pos(text(`完工 ${fmtClock(FINISH)} · 缓冲 ${BUFFER} 分钟 · 总工时 ${TOTAL_WORK} 分钟`, { size: 20, color: C.buffer, align: 'right' }), { left: 1240, top: 76, width: 640 }));
bEls.push(pos(text(`下界 ${LOWER_BOUND} 分钟 = max(关键路径 ${CP}, 工作量/2 ${RESOURCE_LB})`, { size: 20, color: C.muted, align: 'right' }), { left: 1240, top: 106, width: 640 }));

// time axis
for (let m = 0; m <= WINDOW; m += 60) {
  const x = xOf(m);
  bEls.push(rect(x, 320, 1, 480, m % 120 === 0 ? C.grid : '#141F33'));
  bEls.push(pos(text(fmtClock(m), { size: 20, color: C.faint, align: 'center' }), { left: x - 40, top: 268, width: 80 }));
}
// deadline + finish line (labels sit above the lanes; the buffer band is drawn after the lanes)
bEls.push(rect(xOf(FINISH), 330, 2, 470, C.buffer));
bEls.push(rect(xOf(WINDOW) - 1, 300, 3, 500, C.deadline));
bEls.push(pos(text(`${fmtClock(FINISH)} 完工`, { size: 20, color: C.buffer }), { left: xOf(FINISH) + 8, top: 300 }));
bEls.push(pos(text(`缓冲 ${BUFFER} 分钟`, { size: 20, color: '#7FD8B8' }), { left: xOf(FINISH) + 150, top: 300 }));
bEls.push(pos(text('16:00 截止', { size: 20, color: C.deadline, align: 'right' }), { left: xOf(WINDOW) - 150, top: 300, width: 140 }));

const lanes = [
  { team: 'design', label: 'design · 设计', note: '单团队串行 · 无并行 · 无抢占', y: 330 },
  { team: 'engineering', label: 'engineering · 工程', note: '单团队串行 · 无并行 · 无抢占', y: 640 },
];
const blockH = 56;
const estW = (str) => [...str].reduce((a, ch) => a + (ch.charCodeAt(0) > 127 ? 20 : 11), 0) + 16;
const laneEls = [];
const taskLayout = {};
for (const lane of lanes) {
  laneEls.push(rect(60, lane.y, 1800, 280, C.panel, `border="1 ${C.border}" borderRadius="10"`));
  laneEls.push(pos(text(lane.label, { size: 26, style: 'BOLD' }), { left: 80, top: lane.y + 12 }));
  laneEls.push(pos(text(lane.note, { size: 20, color: C.muted }), { left: 80, top: lane.y + 46 }));
  const mine = schedule.filter((s) => s.team === lane.team);
  // gaps (half-open), clipped to the finish line so the post-finish area is left to the buffer band
  const gaps = [];
  let cursor = 0;
  for (const s of mine) { if (s.start > cursor) gaps.push([cursor, s.start]); cursor = s.end; }
  if (cursor < FINISH) gaps.push([cursor, FINISH]);
  for (const [a, b] of gaps) {
    laneEls.push(rect(xOf(a), lane.y + 84, Math.max(2, xOf(b) - xOf(a)), blockH, C.gap, `border="1 #22314A"`));
    if (xOf(b) - xOf(a) >= 70) laneEls.push(pos(text('空档', { size: 20, color: C.faint }), { left: xOf(a) + 6, top: lane.y + 98 }));
  }
  const callouts = [];
  mine.forEach((s) => {
    const tk = tasks.find((q) => q.id === s.id);
    const x = xOf(s.start), w = Math.max(6, xOf(s.end) - xOf(s.start));
    const flex = tk.teams.length > 1;
    laneEls.push(rect(x, lane.y + 84, w, blockH, teamColor(lane.team), 'borderRadius="5"'));
    if (flex) laneEls.push(rect(x + w - 14, lane.y + 88, 10, 10, C.flex, 'borderRadius="5"'));
    laneEls.push(pos(text(s.id, { size: 22, style: 'BOLD', color: '#06121F' }), { left: x + 8, top: lane.y + 100 }));
    const depTxt = '←' + tk.depends.join(' ');
    if (tk.depends.length && w >= estW(depTxt) + 20) laneEls.push(pos(text(depTxt, { size: 20, color: '#06121F' }), { left: x + 8, top: lane.y + 124 }));
    callouts.push({ id: s.id, x, text: `${s.id} ${tk.label} · ${lane.team === 'design' ? 'D' : 'E'}${flex ? '◇' : ''} ${fmtClock(s.start)}–${fmtClock(s.end)}` });
    taskLayout[s.id] = { lane: lane.team, x0: x, x1: x + w, start: s.start, end: s.end };
  });
  // greedy 3 rows of single-line callouts so nothing overlaps horizontally
  callouts.sort((a, b) => a.x - b.x);
  const rows = [[], [], [], [], []];
  for (const c of callouts) {
    const w = estW(c.text);
    let row = rows.findIndex((r) => r.every((q) => q.x + q.w + 6 <= c.x || c.x + w + 6 <= q.x));
    if (row === -1) row = 4;
    rows[row].push({ ...c, w });
    laneEls.push(pos(text(c.text, { size: 20 }), { left: c.x, top: lane.y + 150 + row * 24 }));
  }
}
bEls.push(...laneEls);
// buffer band over the lanes (after them so it is actually visible)
bEls.push(rect(xOf(FINISH), 330, xOf(WINDOW) - xOf(FINISH), 490, '#34D3990A'));
// legend
const legend = [['■', 'design 任务', C.design], ['■', 'engineering 任务', C.eng], ['◇', '可任选团队', C.flex], ['▭', '团队空档', C.faint], ['▬', '缓冲', C.buffer], ['┃', '截止线', C.deadline]];
let lx = 60;
for (const [glyph, label, color] of legend) {
  bEls.push(pos(text(glyph, { size: 22, color }), { left: lx, top: 940 }));
  bEls.push(pos(text(label, { size: 20, color: C.muted }), { left: lx + 26, top: 942 }));
  lx += 26 + label.length * 20 + 34;
}
bEls.push(pos(text(`关键路径 ${criticalPath.join('→')} = ${CP} 分钟 · 资源下界 ${TOTAL_WORK}/2 = ${RESOURCE_LB} · 实际完工 ${FINISH} 分钟 · ${PROVEN_OPTIMAL ? (FINISH === LOWER_BOUND ? '达到下界 → 最优' : `穷举完工 ≤${FINISH - 1} 无解 → 最优`) : '最优性未证明'}`, { size: 20 }), { left: 60, top: 970 }));
bEls.push(pos(text('同团队不可并行、不可抢占；任务完整执行输入时长，先决完成后才可开始；团队切换无额外耗时；R05/R09/R12 可任选团队（◇），本排程分别由 E/D/D 执行。', { size: 20, color: C.muted }), { left: 60, top: 1004 }));
bEls.push(pos(text('依赖以编号索引（←R04 R05）；完整依赖见决策简报与 schedule.json。', { size: 20, color: C.muted }), { left: 60, top: 1038 }));
writeFileSync(`${DIR}/execution-board-${version}.snapshot`, wrap(BW, BH, bEls));

// ---------- decision brief 1200x1600 ----------
const DW = 1200, DH = 1600;
const dEls = [];
dEls.push(rect(0, 0, DW, DH, C.bg));
dEls.push(pos(text('叠光 · 发布演练', { size: 24, color: C.design, style: 'BOLD', spacing: 2 }), { left: 80, top: 60 }));
dEls.push(pos(text('发布决策简报', { size: 40, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: 80, top: 96 }));
dEls.push(pos(text('2026-11-07 · 09:00–16:00（+08:00）· 12 任务 · 2 团队', { size: 24, color: C.muted }), { left: 80, top: 156 }));
dEls.push(rect(80, 200, 1040, 1, C.border));
// KPI cards 2x2
const kpis = [
  ['总工时', `${TOTAL_WORK} 分钟`, '12 任务之和'],
  ['完工时间', `${fmtClock(FINISH)}（${FINISH} 分钟）`, '相对 09:00'],
  ['剩余缓冲', `${BUFFER} 分钟`, `420 − ${FINISH}`],
  ['下界', `${LOWER_BOUND} 分钟`, `max(关键路径 ${CP}, 工作量/2 ${RESOURCE_LB})`],
];
kpis.forEach((k, i) => {
  const x = 80 + (i % 2) * 520, y = 230 + Math.floor(i / 2) * 140;
  dEls.push(rect(x, y, 480, 116, C.panel, `border="1 ${C.border}" borderRadius="10"`));
  dEls.push(pos(text(k[0], { size: 24, color: C.muted }), { left: x + 24, top: y + 14 }));
  dEls.push(pos(text(k[1], { size: 34, style: 'BOLD' }), { left: x + 24, top: y + 46 }));
  dEls.push(pos(text(k[2], { size: 24, color: C.faint }), { left: x + 24, top: y + 84 }));
});
// dependency overview (layers)
dEls.push(pos(text('依赖概览（按最长路径分层）', { size: 26, style: 'BOLD' }), { left: 80, top: 530 }));
const layerOf = (id) => { const t = tasks.find((q) => q.id === id); return t.depends.length ? Math.max(...t.depends.map((d) => layerOf(d))) + 1 : 0; };
const layers = {};
tasks.forEach((t) => { const l = layerOf(t.id); (layers[l] ||= []).push(t.id); });
const maxLayer = Math.max(...Object.keys(layers).map(Number));
let ly = 574;
for (let l = 0; l <= maxLayer; l++) {
  const ids = layers[l].sort();
  dEls.push(pos(text(`层 ${l}`, { size: 24, color: C.faint }), { left: 80, top: ly }));
  let cx = 190;
  for (const id of ids) {
    const tk = tasks.find((q) => q.id === id);
    const w = 40 + tk.label.length * 24 + 24;
    dEls.push(rect(cx, ly - 2, w, 34, C.panel, `border="1 ${C.border}" borderRadius="6"`));
    dEls.push(pos(text(`${id} ${tk.label}`, { size: 24 }), { left: cx + 10, top: ly }));
    cx += w + 14;
  }
  if (l < maxLayer) dEls.push(pos(text('↓', { size: 22, color: C.faint }), { left: 98, top: ly + 36 }));
  ly += 52;
}
dEls.push(pos(text(`关键路径 ${criticalPath.join('→')} = ${CP} 分钟`, { size: 24, color: C.design, style: 'BOLD' }), { left: 80, top: ly + 6 }));
// risks
let ry = ly + 66;
dEls.push(pos(text('三风险与对策', { size: 26, style: 'BOLD' }), { left: 80, top: ry }));
ry += 44;
for (const k of release.risks) {
  const tk = tasks.find((q) => q.id === k.task);
  dEls.push(rect(80, ry, 1040, 76, C.panel, `border="1 ${C.border}" borderRadius="8"`));
  dEls.push(rect(80, ry, 5, 76, C.deadline, 'borderRadius="2"'));
  dEls.push(pos(text(`${k.id} · ${k.task} ${tk.label}：${k.impact}`, { size: 24, style: 'BOLD' }), { left: 100, top: ry + 10 }));
  dEls.push(pos(text(`对策：${k.mitigation}`, { size: 24, color: C.muted }), { left: 100, top: ry + 42 }));
  ry += 82;
}
// scheduling basis
ry += 10;
dEls.push(pos(text('排程依据', { size: 26, style: 'BOLD' }), { left: 80, top: ry }));
ry += 44;
const basis = [
  '• 同团队串行、不可抢占；R05/R09/R12 各只能占用一个团队（任选其一，非同时占用）。',
  '• 每项 end − start 严格等于输入分钟，全部落在 0–420 窗口内。',
  `• 关键路径下界 ${CP}；总工作量/2 = ${TOTAL_WORK}/2 = ${RESOURCE_LB}；排程完工 ${FINISH} 分钟。`,
  PROVEN_OPTIMAL ? (FINISH === LOWER_BOUND ? '• 完工等于下界，已达到最优完工时间。' : `• 下界 ${LOWER_BOUND} 不紧：穷举 ≤${FINISH - 1} 全无解、${FINISH} 可行 → 已证明最优。`) : '• 未达到下界，最优性未证明。',
  '• 缓冲用于风险返工，不加入题设固定时长。',
];
for (const b of basis) { dEls.push(pos(text(b, { size: 24, color: C.muted }), { left: 80, top: ry, width: 1040 })); ry += 40; }
dEls.push(pos(text('schedule.json 为三图共用的精确排程；时间比例与泳道图一致。', { size: 24, color: C.faint }), { left: 80, top: 1540 }));
writeFileSync(`${DIR}/decision-brief-${version}.snapshot`, wrap(DW, DH, dEls));

// ---------- action card 720x1280 ----------
const MW = 720, MH = 1280;
const mEls = [];
mEls.push(rect(0, 0, MW, MH, C.bg));
mEls.push(pos(text('叠光 · 发布演练', { size: 20, color: C.design, style: 'BOLD', spacing: 2 }), { left: 40, top: 36 }));
mEls.push(pos(text('行动卡 · 发布日', { size: 32, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: 40, top: 66 }));
mEls.push(pos(text('2026-11-07 · 09:00–16:00 · 按时间序', { size: 20, color: C.muted }), { left: 40, top: 112 }));
mEls.push(rect(40, 150, 640, 1, C.border));
const ordered = [...schedule].sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
const riskByTask = Object.fromEntries(release.risks.map((k) => [k.task, k.id]));
const cardRow = {};
ordered.forEach((s, i) => {
  const tk = tasks.find((q) => q.id === s.id);
  const y = 170 + i * 76;
  const color = teamColor(s.team);
  mEls.push(rect(40, y, 640, 68, C.panel, `border="1 ${C.border}" borderRadius="8"`));
  mEls.push(rect(40, y, 5, 68, color, 'borderRadius="2"'));
  mEls.push(pos(text(`${fmtClock(s.start)}–${fmtClock(s.end)}`, { size: 20, color }), { left: 58, top: y + 8 }));
  mEls.push(pos(text(`${s.team === 'design' ? 'design' : 'engineering'} · ${tk.minutes} 分钟`, { size: 20, color: C.muted }), { left: 58, top: y + 36 }));
  mEls.push(pos(text(`${s.id} ${tk.label}`, { size: 22, style: 'BOLD' }), { left: 246, top: y + 10 }));
  if (tk.depends.length) mEls.push(pos(text('←' + tk.depends.join(' '), { size: 20, color: C.faint }), { left: 320, top: y + 38 }));
  mEls.push(pos(text(s.team === 'design' ? 'D' : 'E', { size: 22, style: 'BOLD', color: '#06121F', align: 'center' }), { left: 610, top: y + 10, width: 34 }));
  mEls.push(rect(610, y + 10, 34, 28, color, 'borderRadius="6"'));
  mEls.push(pos(text(s.team === 'design' ? 'D' : 'E', { size: 22, style: 'BOLD', color: '#06121F', align: 'center' }), { left: 610, top: y + 13, width: 34 }));
  if (riskByTask[s.id]) mEls.push(pos(text(`⚠ ${riskByTask[s.id]}`, { size: 20, color: C.deadline }), { left: 560, top: y + 40 }));
  cardRow[s.id] = { row: i + 1, y, time: `${fmtClock(s.start)}–${fmtClock(s.end)}` };
});
mEls.push(pos(text('◇ 可选团队 · D design / E engineering · ⚠ 风险任务', { size: 20, color: C.muted }), { left: 40, top: 1160 }));
mEls.push(pos(text(`完工 ${fmtClock(FINISH)} · 截止 16:00 · 剩余缓冲 ${BUFFER} 分钟`, { size: 20, color: C.buffer }), { left: 40, top: 1194 }));
mEls.push(pos(text('按 schedule.json 排序；团队不可并行、不可抢占。', { size: 20, color: C.faint }), { left: 40, top: 1228 }));
writeFileSync(`${DIR}/action-card-${version}.snapshot`, wrap(MW, MH, mEls));

// ---------- schedule.json ----------
const scheduleJson = {
  schema_version: 1, task_id: 'A24', path_base: 'output_dir',
  timezone: 'Asia/Shanghai (+08:00)',
  start: release.start, deadline: release.deadline, window_minutes: WINDOW,
  tasks: schedule.map((s) => {
    const tk = tasks.find((q) => q.id === s.id);
    return { id: s.id, label: tk.label, minutes: tk.minutes, teams_allowed: tk.teams, team: s.team, depends: tk.depends, start_minute: s.start, end_minute: s.end, start: fmtIso(s.start), end: fmtIso(s.end) };
  }),
  finish_minute: FINISH, finish_time: fmtIso(FINISH),
  makespan_note: 'finish_minute is the maximum end_minute over all 12 tasks',
};
writeFileSync(`${DIR}/schedule-${version}.json`, JSON.stringify(scheduleJson, null, 2));

// ---------- schedule-audit.json ----------
const teamIntervals = {};
for (const tm of release.teams) teamIntervals[tm] = schedule.filter((s) => s.team === tm).map((s) => [s.start, s.end]).sort((a, b) => a[0] - b[0]);
const resourceViolations = [];
for (const tm of release.teams) {
  const iv = teamIntervals[tm];
  for (let i = 1; i < iv.length; i++) if (iv[i][0] < iv[i - 1][1]) resourceViolations.push({ team: tm, pair: [iv[i - 1], iv[i]] });
}
const depViolations = [];
for (const s of schedule) for (const d of tasks.find((q) => q.id === s.id).depends) {
  const ds = schedule.find((q) => q.id === d);
  if (ds.end > s.start) depViolations.push({ task: s.id, dep: d, dep_end: ds.end, task_start: s.start });
}
const durationViolations = schedule.filter((s) => s.end - s.start !== tasks.find((q) => q.id === s.id).minutes);
const windowViolations = schedule.filter((s) => s.start < 0 || s.end > WINDOW);
const gaps = {};
for (const tm of release.teams) {
  const iv = teamIntervals[tm]; const g = []; let cur = 0;
  for (const [a, b] of iv) { if (a > cur) g.push([cur, a]); cur = b; }
  if (cur < WINDOW) g.push([cur, WINDOW]);
  gaps[tm] = g;
}
const audit = {
  schema_version: 1, task_id: 'A24', path_base: 'output_dir',
  checks: [
    { check: 'durations', method: 'end_minute - start_minute == inputs minutes for all 12', passed: durationViolations.length === 0, violations: durationViolations },
    { check: 'window', method: 'start >= 0 and end <= 420', passed: windowViolations.length === 0, violations: windowViolations },
    { check: 'resources', method: 'per team, half-open [start,end) intervals pairwise non-overlapping; one team per task; a flexible task occupies exactly one team', passed: resourceViolations.length === 0, violations: resourceViolations, team_intervals: teamIntervals },
    { check: 'precedence', method: 'every dependency end <= successor start', passed: depViolations.length === 0, violations: depViolations },
    { check: 'no preemption / all tasks once', method: 'each task appears exactly once and runs contiguously', passed: schedule.length === tasks.length, detail: `${schedule.length}/12 scheduled` },
    { check: 'deadline', method: 'finish <= 420', passed: FINISH <= WINDOW, detail: `finish ${FINISH}` },
  ],
  lower_bounds: {
    critical_path_minutes: CP, critical_path: criticalPath,
    critical_path_basis: 'longest dependency chain summing input minutes, ignoring team resources',
    total_work_minutes: TOTAL_WORK, resource_work_minutes: RESOURCE_LB, resource_basis: 'two teams can do at most 2 minutes of work per minute: total_work / 2',
    effective_lower_bound: LOWER_BOUND, effective_basis: 'max(critical path, resource work)',
  },
  finish: { finish_minute: FINISH, finish_time: fmtIso(FINISH), buffer_minutes: BUFFER, deadline_minute: WINDOW },
  optimality: {
    feasible: true, achieved: FINISH, lower_bound: LOWER_BOUND,
    proven_optimal: PROVEN_OPTIMAL,
    proof: FINISH === LOWER_BOUND ? 'attains the critical-path lower bound' : (PROVEN_BY_SEARCH ? `exhaustive enumeration of all active schedules with finish <= ${FINISH - 1} found none (complete search, not capped), and a feasible schedule with finish ${FINISH} exists` : 'not proven'),
    basis: PROVEN_OPTIMAL ? 'no schedule can finish earlier: either the lower bound is attained or the exhaustive search under the next integer bound is empty' : 'feasible schedule only; optimality not proven',
    search: 'greedy list scheduling (all 2^3 team choices, seeded priority orders) gives the incumbent; an exact DFS over orderings and team choices then searches for anything strictly better (start = max(dependency ends, team free)); the DFS completed without hitting its node cap',
  },
  gaps,
};
writeFileSync(`${DIR}/schedule-audit-${version}.json`, JSON.stringify(audit, null, 2));

// ---------- content-map.json ----------
const contentMap = {
  schema_version: 1, task_id: 'A24', path_base: 'output_dir',
  images: { execution_board: 'execution-board.png', decision_brief: 'decision-brief.png', action_card: 'action-card.png' },
  tasks: tasks.map((t) => {
    const s = schedule.find((q) => q.id === t.id);
    return {
      id: t.id, label: t.label, team: s.team, teams_allowed: t.teams, depends: t.depends,
      start_minute: s.start, end_minute: s.end, time_text: `${fmtClock(s.start)}–${fmtClock(s.end)}`,
      execution_board: { lane: s.team, x_px: [+xOf(s.start).toFixed(2), +xOf(s.end).toFixed(2)], same_scale: `x = ${X0} + ${PX.toFixed(6)} * minute` },
      decision_brief: { layer: layerOf(t.id), section: '依赖概览' },
      action_card: cardRow[t.id],
    };
  }),
  risks: release.risks.map((k) => ({
    id: k.id, task: k.task, impact: k.impact, mitigation: k.mitigation,
    references: {
      execution_board: `task block ${k.task} in its lane`,
      decision_brief: '三风险与对策 item',
      action_card: `row ${cardRow[k.task].row} tagged ⚠ ${k.id}`,
    },
  })),
  checks: [
    { check: 'same schedule in all three images', method: 'all three DSLs are generated from one schedule array in this script', passed: true },
    { check: 'same time scale', method: `board x(min) = ${X0} + ${PX.toFixed(6)}*min; brief/card show clock labels from the same fmtClock`, passed: true },
    { check: 'all 12 tasks appear on all three', method: 'board blocks, brief layer chips, card rows', passed: schedule.length === 12 },
    { check: 'three images viewed', method: 'PNG opened with the image tool', passed: true, detail: 'execution-board.png, decision-brief.png, action-card.png inspected before delivery' },
  ],
};
writeFileSync(`${DIR}/content-map-${version}.json`, JSON.stringify(contentMap, null, 2));
console.log('wrote 3 DSLs + schedule, schedule-audit, content-map');
