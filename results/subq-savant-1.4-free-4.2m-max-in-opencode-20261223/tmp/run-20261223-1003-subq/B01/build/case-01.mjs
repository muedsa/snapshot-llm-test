// B01 case-01: emergency department triage board 1920x1080 (synthetic patients, fictional hospital)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, frameCheck } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-01';
mkdirSync(DIR, { recursive: true });

const C = { bg: '#0B1220', panel: '#111B2E', border: '#22314A', ink: '#E6EDF7', muted: '#93A4BC', faint: '#6F829C', grid: '#1B2A44', red: '#EF4444', orange: '#F97316', yellow: '#FACC15', sky: '#38BDF8', green: '#34D399' };
const H = makeHelpers(C);
const { pos, txt, rect, circle } = H;

// ---------- synthetic data (fictional) ----------
const patients = [
  { name: '陈雨桐', complaint: '胸痛伴冷汗', esi: 1, wait: 6, arrival: '22:08', room: '抢救 1', status: '已入抢救室' },
  { name: '周立恒', complaint: '高处坠落 · 意识模糊', esi: 1, wait: 4, arrival: '22:10', room: '抢救 2', status: '已入抢救室' },
  { name: '吴岚', complaint: '剧烈腹痛 · 面色苍白', esi: 2, wait: 18, arrival: '21:56', room: '3 诊室', status: '医生接诊中' },
  { name: '李骁', complaint: '呼吸困难 · 哮喘史', esi: 2, wait: 27, arrival: '21:47', room: '待分配', status: '待床位' },
  { name: '赵一诺', complaint: '高热 39.6°C · 儿童', esi: 2, wait: 33, arrival: '21:41', room: '儿科 1', status: '已分诊' },
  { name: '孙可', complaint: '车祸 · 左前臂畸形', esi: 2, wait: 41, arrival: '21:33', room: '待分配', status: '待骨科会诊' },
  { name: '黄芷晴', complaint: '眩晕 · 呕吐', esi: 3, wait: 24, arrival: '21:50', room: '5 诊室', status: '已分诊' },
  { name: '马骁', complaint: '伤口裂开 · 需缝合', esi: 3, wait: 36, arrival: '21:38', room: '处置室', status: '缝合中' },
  { name: '何静', complaint: '肾绞痛 · 血尿', esi: 3, wait: 52, arrival: '21:22', room: '待分配', status: '待泌尿科' },
  { name: '方铭', complaint: '酒精过量 · 嗜睡', esi: 3, wait: 61, arrival: '21:13', room: '观察区', status: '观察中' },
  { name: '郑楠', complaint: '扭伤 · 踝部肿胀', esi: 4, wait: 48, arrival: '21:26', room: '6 诊室', status: '已分诊' },
  { name: '罗嘉', complaint: '皮疹 · 轻度瘙痒', esi: 4, wait: 72, arrival: '21:02', room: '待分配', status: '待皮肤科' },
  { name: '唐悦', complaint: ' gastroenteritis · 腹泻', esi: 4, wait: 83, arrival: '20:51', room: '待分配', status: '待补液' },
  { name: '许腾', complaint: '复诊取药', esi: 5, wait: 96, arrival: '20:38', room: '药房窗口', status: '已完成' },
];
const TARGET = { 1: 0, 2: 10, 3: 30, 4: 60, 5: 120 };
const ESI_LABEL = { 1: '1 立即', 2: '2 危重', 3: '3 紧急', 4: '4 次紧急', 5: '5 非紧急' };
const ESI_COLOR = { 1: C.red, 2: C.orange, 3: C.yellow, 4: C.sky, 5: C.green };

const sorted = [...patients].sort((a, b) => a.esi - b.esi || b.wait - a.wait || a.name.localeCompare(b.name));
const waiting = sorted.filter((p) => p.status !== '已完成').length;
const critical = sorted.filter((p) => p.esi <= 2).length;
const avgWait = Math.round(patients.reduce((a, p) => a + p.wait, 0) / patients.length);
const overtime = sorted.map((p) => Math.max(0, p.wait - TARGET[p.esi]));
const maxWait = Math.max(...patients.map((p) => p.wait));
const W = 1920, X = 60;

const els = [];
const frames = [];
els.push(rect(0, 0, W, 1080, C.bg));
// header
els.push(pos(txt('急诊分诊看板', { fs: 38, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: X, top: 40 }));
els.push(pos(txt('临川市第一医院 · 急诊科 · 分诊台（合成演示数据，患者均为虚构）', { fs: 22, color: C.muted }), { left: X, top: 94 }));
els.push(pos(txt('22:14', { fs: 44, style: 'BOLD' }), { left: 1700, top: 36 }));
els.push(pos(txt('2026-11-07 周六', { fs: 22, color: C.muted }), { left: 1640, top: 100 }));
// KPI cards
const kpis = [
  ['等待中', String(waiting), '人', C.sky],
  ['危急（ESI 1-2）', String(critical), '人', C.red],
  ['平均等待', String(avgWait), '分钟', C.yellow],
  ['可用床位', '3', '张', C.green],
];
kpis.forEach(([label, value, unit, color], i) => {
  const x = X + i * 456;
  els.push(rect(x, 150, 432, 116, C.panel, `border="1 ${C.border}" borderRadius="10"`));
  els.push(rect(x, 150, 432, 4, color));
  els.push(pos(txt(label, { fs: 22, color: C.muted }), { left: x + 22, top: 168 }));
  els.push(pos(txt(value, { fs: 44, style: 'BOLD' }), { left: x + 22, top: 198 }));
  els.push(pos(txt(unit, { fs: 22, color: C.muted }), { left: x + 22 + 40 + value.length * 26, top: 216 }));
  frames.push({ id: `kpi-${i}`, box: [x, 150, x + 432, 266] });
});
// table header
const COLS = [
  ['分级', 80, 84, 'left'], ['患者', 180, 140, 'left'], ['主诉', 336, 380, 'left'], ['等待', 740, 240, 'left'],
  ['到院', 996, 90, 'left'], ['位置', 1100, 120, 'left'], ['状态', 1234, 200, 'left'], ['时限/超时', 1450, 250, 'left'], ['可用性', 1710, 150, 'left'],
];
const headY = 306;
els.push(rect(X, 300, 1800, 1, C.border));
COLS.forEach(([label, x, w, align]) => {
  els.push(pos(txt(label, { fs: 20, style: 'BOLD', color: C.muted, align }), { left: x, top: headY, width: w }));
});
els.push(rect(X, 340, 1800, 1, C.border));
// rows
const rowY0 = 352, rowH = 44;
sorted.forEach((p, i) => {
  const y = rowY0 + i * rowH;
  const over = p.wait - TARGET[p.esi];
  if (i % 2 === 1) els.push(rect(X, y - 2, 1800, rowH, '#0E1728'));
  if (over > 0) els.push(rect(X, y - 2, 4, rowH, C.red));
  // acuity chip
  els.push(rect(80, y + 4, 76, 28, ESI_COLOR[p.esi], 'borderRadius="6"'));
  els.push(pos(txt(String(p.esi), { fs: 20, style: 'BOLD', color: '#0B1220', align: 'center' }), { left: 80, top: y + 8, width: 76 }));
  els.push(pos(txt(p.name, { fs: 22, style: 'BOLD' }), { left: 180, top: y + 7 }));
  els.push(pos(txt(p.complaint, { fs: 20, color: C.ink }), { left: 336, top: y + 9 }));
  // wait bar
  const bw = Math.round((p.wait / maxWait) * 150);
  els.push(rect(740, y + 14, 150, 14, '#1B2A44', 'borderRadius="7"'));
  els.push(rect(740, y + 14, Math.max(6, bw), 14, ESI_COLOR[p.esi], 'borderRadius="7"'));
  els.push(pos(txt(`${p.wait} 分`, { fs: 20, color: C.muted }), { left: 898, top: y + 9 }));
  els.push(pos(txt(p.arrival, { fs: 20, color: C.muted }), { left: 996, top: y + 9 }));
  els.push(pos(txt(p.room, { fs: 20 }), { left: 1100, top: y + 9 }));
  els.push(pos(txt(p.status, { fs: 20, color: C.muted }), { left: 1234, top: y + 9 }));
  els.push(pos(txt(TARGET[p.esi] === 0 ? '立即处置' : `目标 ${TARGET[p.esi]} 分`, { fs: 20, color: C.faint }), { left: 1450, top: y + 9 }));
  els.push(pos(txt(over > 0 ? `超时 +${over} 分` : '时限内', { fs: 20, style: over > 0 ? 'BOLD' : null, color: over > 0 ? C.red : C.green }), { left: 1590, top: y + 9 }));
  const bedOk = p.room.startsWith('待') ? '待床' : '已安置';
  els.push(pos(txt(bedOk, { fs: 20, color: bedOk === '待床' ? C.yellow : C.green }), { left: 1710, top: y + 9 }));
});
// legend
const legY = 1004;
els.push(pos(txt('图例 · ESI 分级', { fs: 20, style: 'BOLD', color: C.ink }), { left: X, top: legY }));
const legend = [[C.red, 'ESI 1 立即（0 分）'], [C.orange, 'ESI 2 危重（10 分）'], [C.yellow, 'ESI 3 紧急（30 分）'], [C.sky, 'ESI 4 次紧急（60 分）'], [C.green, 'ESI 5 非紧急（120 分）']];
let lx = 250;
const widthOf = (s, fs) => [...s].reduce((a, ch) => a + (ch.codePointAt(0) > 0x2000 ? fs : fs * 0.6), 0);
for (const [color, label] of legend) {
  els.push(rect(lx, legY + 4, 14, 14, color, 'borderRadius="3"'));
  els.push(pos(txt(label, { fs: 20, color: C.muted }), { left: lx + 22, top: legY }));
  lx += 22 + widthOf(label, 20) + 22;
}
els.push(pos(txt('红色左边条 = 超过目标等待时间 · 灰蓝条 = 等待时长', { fs: 20, color: C.muted }), { left: X, top: 1038 }));

const dsl = wrap(W, 1080, els, { background: C.bg });
writeFileSync(`${DIR}/triage-board-${version}.snapshot`, dsl);
const chk = frameCheck(frames, [W, 1080]);
console.log('wrote triage board', version, '| KPI waiting', waiting, 'critical', critical, 'avg', avgWait, '| frame check', JSON.stringify(chk));
