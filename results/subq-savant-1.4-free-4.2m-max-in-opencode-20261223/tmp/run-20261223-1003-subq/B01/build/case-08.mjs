// B01 case-08: monthly bank statement 1000x1350 (fictional bank/account, exact cent arithmetic)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, frameCheck } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-08';
mkdirSync(DIR, { recursive: true });

const C = { paper: '#FAF8F3', panel: '#F2EEE5', ink: '#1A1A22', muted: '#6A6A78', faint: '#8C8C9A', green: '#0E7A4A', red: '#B42318', line: '#E2DED4', accent: '#1F4E8C' };
const H = makeHelpers(C);
const { pos, txt, rect } = H;
const W = 1000, Hh = 1350, X = 60;

// amounts in cents
const OPENING = 1248000;
const txns = [
  { date: '10-01', desc: '工资入账 · 澄川科技', cat: '收入', amount: 850000 },
  { date: '10-02', desc: '房租 · 青禾公寓', cat: '居住', amount: -320000 },
  { date: '10-05', desc: '超市购物 · 山谷会员店', cat: '餐饮', amount: -32640 },
  { date: '10-08', desc: '地铁充值 · 交通卡', cat: '交通', amount: -10000 },
  { date: '10-11', desc: '咖啡店 · 磨豆社', cat: '餐饮', amount: -4800 },
  { date: '10-14', desc: '电费 · 澄川电力', cat: '生活缴费', amount: -18360 },
  { date: '10-18', desc: '网购 · 网店订单 8821', cat: '购物', amount: -129900 },
  { date: '10-21', desc: '餐厅 · 江畔小馆', cat: '餐饮', amount: -28600 },
  { date: '10-24', desc: '医药 · 仁和药房', cat: '健康', amount: -64200 },
  { date: '10-27', desc: '转账收入 · 项目分成', cat: '收入', amount: 150000 },
  { date: '10-29', desc: '手机话费 · 星讯', cat: '生活缴费', amount: -9960 },
  { date: '10-31', desc: '健身年卡 · 临江运动', cat: '健康', amount: -708200 },
];
let bal = OPENING;
const rows = txns.map((t) => { bal += t.amount; return { ...t, balance: bal }; });
const CLOSING = bal;
if (CLOSING !== 921340) throw new Error(`closing ${CLOSING} != expected 921340`);
const net = CLOSING - OPENING;
const debits = txns.filter((t) => t.amount < 0).reduce((a, t) => a + t.amount, 0);
const credits = txns.filter((t) => t.amount > 0).reduce((a, t) => a + t.amount, 0);
if (debits + credits !== net) throw new Error('amounts do not reconcile');
const catTotals = {};
for (const t of txns.filter((q) => q.amount < 0)) catTotals[t.cat] = (catTotals[t.cat] || 0) + t.amount;
const catSum = Object.values(catTotals).reduce((a, b) => a + b, 0);
if (catSum !== debits) throw new Error(`category sum ${catSum} != debits ${debits}`);
const yuan = (cents, sign = true) => `${sign && cents > 0 ? '+' : ''}${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const abs = (cents) => (Math.abs(cents) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const els = [];
const frames = [];
els.push(rect(0, 0, W, Hh, C.paper));
// header
els.push(pos(txt('月度对账单', { fs: 40, style: 'BOLD', family: 'Noto Serif CJK SC' }), { left: X, top: 44 }));
els.push(pos(txt('澄川银行 · CHENGCHUAN BANK', { fs: 18, color: C.muted, spacing: 1 }), { left: X, top: 102 }));
els.push(pos(txt('2026-10', { fs: 30, style: 'BOLD', color: C.accent, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC', align: 'right' }), { left: 760, top: 60, width: 180 }));
els.push(rect(X, 140, 880, 1, C.line));
// account
els.push(pos(txt('户名 林知遥 · 账号 **** 4821 · 对账周期 2026-10-01 至 2026-10-31', { fs: 16, color: C.muted }), { left: X, top: 158 }));
// summary cards
const cards = [
  ['期初余额', `¥ ${abs(OPENING)}`, C.ink],
  ['期末余额', `¥ ${abs(CLOSING)}`, C.ink],
  ['本期净变动', `${net < 0 ? '−' : '+'} ¥ ${abs(net)}`, net < 0 ? C.red : C.green],
];
cards.forEach(([k, v, color], i) => {
  const x = X + i * 300;
  els.push(rect(x, 200, 280, 86, C.panel, `border="1 ${C.line}" borderRadius="10"`));
  els.push(pos(txt(k, { fs: 16, color: C.muted }), { left: x + 16, top: 212 }));
  els.push(pos(txt(v, { fs: 28, style: 'BOLD', color }), { left: x + 16, top: 240 }));
  frames.push({ id: `card-${i}`, box: [x, 200, x + 280, 286] });
});
// table
const COLS = [['日期', 60, 70], ['摘要', 140, 360], ['类别', 510, 90], ['金额', 610, 160], ['余额', 780, 160]];
els.push(rect(X, 320, 880, 1, C.line));
COLS.forEach(([label, x, w], i) => els.push(pos(txt(label, { fs: 14, style: 'BOLD', color: C.muted, align: i >= 3 ? 'right' : null }), { left: x, top: 330, width: w })));
els.push(rect(X, 356, 880, 1, C.line));
const ROW = 48, RY = 366;
rows.forEach((t, i) => {
  const y = RY + i * ROW;
  if (i % 2 === 1) els.push(rect(X, y, 880, ROW, '#F4F0E7'));
  els.push(pos(txt(t.date, { fs: 16, color: C.muted, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 60, top: y + 14 }));
  els.push(pos(txt(t.desc, { fs: 16 }), { left: 140, top: y + 14 }));
  els.push(pos(txt(t.cat, { fs: 16, color: C.muted }), { left: 510, top: y + 14 }));
  els.push(pos(txt(yuan(t.amount), { fs: 16, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC', color: t.amount > 0 ? C.green : C.ink, align: 'right' }), { left: 610, top: y + 14, width: 160 }));
  els.push(pos(txt(abs(t.balance), { fs: 16, color: C.muted, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC', align: 'right' }), { left: 780, top: y + 14, width: 160 }));
});
els.push(rect(X, RY + 12 * ROW, 880, 1, C.line));
els.push(pos(txt(`合计：支出 ${abs(debits)} · 收入 ${abs(credits)} · 净额 ${yuan(net)}`, { fs: 16, style: 'BOLD' }), { left: X, top: RY + 12 * ROW + 10 }));

// category summary
const cy = 1050;
els.push(pos(txt('支出分类', { fs: 20, style: 'BOLD' }), { left: X, top: cy }));
const cats = Object.entries(catTotals).sort((a, b) => a[1] - b[1]);
const maxCat = Math.max(...cats.map(([, v]) => -v));
cats.forEach(([name, v], i) => {
  const col = i % 2, row = Math.floor(i / 2);
  const x = X + col * 450, y = cy + 36 + row * 38;
  els.push(pos(txt(name, { fs: 16, color: C.muted }), { left: x, top: y }));
  els.push(rect(x + 70, y + 5, 240, 12, '#EAE4D8', 'borderRadius="6"'));
  els.push(rect(x + 70, y + 5, Math.max(6, Math.round((-v / maxCat) * 240)), 12, C.accent, 'borderRadius="6"'));
  els.push(pos(txt(abs(v), { fs: 16, align: 'right' }), { left: x + 320, top: y, width: 110 }));
});
// footer
els.push(rect(X, 1290, 880, 1, C.line));
els.push(pos(txt('本对账单为虚构示例（虚构银行与账户）· 每笔金额与余额可逐行验算', { fs: 14, color: C.faint }), { left: X, top: 1304 }));

const dsl = wrap(W, Hh, els, { background: C.paper });
writeFileSync(`${DIR}/bank-statement-${version}.snapshot`, dsl);
const chk = frameCheck(frames, [W, Hh]);
console.log('wrote bank statement', version, '| closing', CLOSING, 'net', net, 'debits', debits, 'credits', credits, '| cat sum ok | frame check', JSON.stringify(chk));
