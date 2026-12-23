// B06 cases 06-10: appointment slip, insurance deductible, parcel pickup, school notice, error code.
import { writeFileSync, mkdirSync } from 'node:fs';
import { wrap, makeHelpers } from './lib.mjs';

const V = process.argv[2] || 'v1';
const ROOT = 'tmp/run-20261223-1003-subq/B06/build';
const W = (id) => { mkdirSync(`${ROOT}/${id}`, { recursive: true }); return `${ROOT}/${id}`; };

// ---------- case-06 appointment ----------
{
  const dir = W('case-06');
  const C = { bg: '#F3F6FB', ink: '#1B2436', muted: '#5A677F', faint: '#8B97AC', line: '#D8E0EC', panel: '#FFFFFF', blue: '#2456A6', red: '#B23A3A', green: '#2F6B4A', amber: '#B4720A' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 700, hh = 1000, X = 48;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(rect(0, 0, w, 10, C.blue));
  els.push(pos(txt('临川市第一医院 · 检查预约单', { fs: 17, color: C.muted }), { left: X, top: 36 }));
  els.push(pos(serif('腹部超声检查', { fs: 38, style: 'BOLD' }), { left: X - 1, top: 64 }));
  els.push(pos(txt('患者 王秀兰 · 女 · 72 岁 · 就诊卡 88-2041', { fs: 17, color: C.muted }), { left: X, top: 120 }));
  // the when/where block: the two facts people miss
  els.push(rect(X, 168, 604, 130, C.panel, `border="1 ${C.line}" borderRadius="12"`));
  els.push(pos(txt('日期', { fs: 16, color: C.faint }), { left: X + 24, top: 188 }));
  els.push(pos(txt('11 月 18 日 周二 · 上午 8:30', { fs: 26, style: 'BOLD', color: C.blue }), { left: X + 24, top: 210 }));
  els.push(pos(txt('地点', { fs: 16, color: C.faint }), { left: X + 24, top: 254 }));
  els.push(pos(txt('门诊楼 3 层 · 超声科 302 室', { fs: 20 }), { left: X + 90, top: 252 }));
  // preparation checklist, most important first
  els.push(pos(txt('去之前要做的', { fs: 22, style: 'BOLD' }), { left: X, top: 330 }));
  const prep = [
    ['空腹', '检查前 6 小时不吃东西；可少量喝水。早上检查就前一晚 12 点后禁食。', C.red, '1'],
    ['带好', '就诊卡、预约单、既往检查报告；如有怀孕请告知。', C.blue, '2'],
    ['穿衣', '宽松、易掀起的上衣；不要戴项链。', C.muted, '3'],
    ['时间', '提前 15 分钟到 302 室门口报到。', C.muted, '4'],
  ];
  prep.forEach(([t, d, color, n], i) => {
    const y = 370 + i * 118;
    els.push(rect(X, y, 604, 100, C.panel, `border="1 ${C.line}" borderRadius="10"`));
    els.push(circle(X + 34, y + 50, 16, color));
    els.push(pos(txt(n, { fs: 18, color: '#FFFFFF', style: 'BOLD', align: 'center' }), { left: X + 18, top: y + 40, width: 32 }));
    els.push(pos(txt(t, { fs: 20, style: 'BOLD', color }), { left: X + 66, top: y + 16 }));
    els.push(pos(txt(d, { fs: 16, color: C.ink }), { left: X + 66, top: y + 48, width: 520 }));
  });
  els.push(pos(txt('改约：提前 1 天电话 0000-000000（示例）。迟到 20 分钟以上需重新预约。', { fs: 16, color: C.muted }), { left: X, top: 900, width: 604 }));
  els.push(pos(txt('示例机构与号码 · 虚构。', { fs: 16, color: C.faint }), { left: X, top: 950 }));
  writeFileSync(`${dir}/appointment-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-06 ok');
}

// ---------- case-07 deductible ----------
{
  const dir = W('case-07');
  const C = { bg: '#F7F8F5', ink: '#20251E', muted: '#65705F', faint: '#939C8C', line: '#DCE2D6', panel: '#FFFFFF', green: '#2E6B45', amber: '#B4720A', blue: '#2C5F8F', red: '#B23A3A' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1100, hh = 850, X = 56;
  const deductible = 1500, copay = 0.2;
  const selfPay = (t) => Math.min(t, deductible) + Math.max(0, t - deductible) * copay;
  const examples = [800, 1500, 3000, 10000];
  if (selfPay(3000) !== 1800) throw new Error('split');
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(serif('一张医疗账单，我自己付多少？', { fs: 36, style: 'BOLD' }), { left: X, top: 40 }));
  els.push(pos(txt('示例保单：免赔额 1500 元，超出部分共付比例 20%（保险付 80%）。', { fs: 18, color: C.muted }), { left: X + 1, top: 94 }));
  els.push(rect(X, 136, 988, 1, C.line));
  // the one rule, in plain words
  els.push(rect(X, 164, 988, 96, '#EDF3EA', `border="1 ${C.green}" borderRadius="12"`));
  els.push(pos(txt('先花满“免赔额”，之后每 100 元你付 20 元。', { fs: 24, style: 'BOLD', color: C.green }), { left: X + 26, top: 184 }));
  els.push(pos(txt('当年累计医疗费在 1500 元以内：全部自付。超过 1500 元：超出部分只付 20%。', { fs: 17, color: C.ink }), { left: X + 26, top: 222 }));
  // examples as stacked bars
  els.push(pos(txt('四个例子（元）', { fs: 20, style: 'BOLD' }), { left: X, top: 292 }));
  const maxT = 10000, barW = 620;
  examples.forEach((t, i) => {
    const y = 340 + i * 104;
    const self = selfPay(t), ins = t - self;
    const sw = Math.round((self / maxT) * barW), iw = Math.round((ins / maxT) * barW);
    els.push(pos(txt(`医疗费 ${t.toLocaleString()}`, { fs: 18, color: C.ink }), { left: X, top: y, width: 180 }));
    els.push(rect(X + 190, y, Math.max(sw, 2), 32, C.amber, 'borderRadius="4"'));
    els.push(rect(X + 190 + sw, y, Math.max(iw, 2), 32, C.blue, 'borderRadius="4"'));
    els.push(pos(mono(ins === 0 ? `自付 ${self.toLocaleString()} · 保险 0` : `自付 ${self.toLocaleString()}`, { fs: 16, color: C.amber }), { left: X + 190, top: y + 38 }));
    if (ins > 0) if (ins > 0) els.push(pos(mono(`保险 ${ins.toLocaleString()}`, { fs: 16, color: C.blue }), { left: X + 190 + sw + 12, top: y + 38 }));
  });
  // legend and the classic confusion
  els.push(rect(880, 340, 16, 16, C.amber));
  els.push(pos(txt('你付', { fs: 16 }), { left: 902, top: 338 }));
  els.push(rect(880, 370, 16, 16, C.blue));
  els.push(pos(txt('保险支付', { fs: 16 }), { left: 902, top: 368 }));
  els.push(rect(880, 420, 164, 1, C.line));
  els.push(pos(txt('常见误解', { fs: 17, style: 'BOLD', color: C.red }), { left: 880, top: 436 }));
  els.push(pos(txt('“有保险就不用钱”', { fs: 15, color: C.muted }), { left: 880, top: 464, width: 164 }));
  els.push(pos(txt('→ 免赔额以内仍自付', { fs: 15, color: C.muted }), { left: 880, top: 486, width: 164 }));
  els.push(pos(txt('“共付是总额的 20%”', { fs: 15, color: C.muted }), { left: 880, top: 520, width: 164 }));
  els.push(pos(txt('→ 只算超出免赔额的部分', { fs: 15, color: C.muted }), { left: 880, top: 542, width: 164 }));
  els.push(rect(X, 778, 988, 1, C.line));
  els.push(pos(txt('公式：自付 = min(医疗费, 1500) + max(0, 医疗费 − 1500) × 20%。示例保单，非真实产品。', { fs: 16, color: C.muted }), { left: X, top: 794 }));
  writeFileSync(`${dir}/deductible-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-07 ok | examples', examples.map((t) => `${t}->${selfPay(t)}`).join(' '));
}

// ---------- case-08 parcel pickup ----------
{
  const dir = W('case-08');
  const C = { bg: '#FFF9EF', ink: '#2B2419', muted: '#6F6250', faint: '#9C8F7C', line: '#E8DCC8', panel: '#FFFFFF', orange: '#B85C14', green: '#2F6B4A', red: '#B23A3A' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 600, hh = 900, X = 44;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(txt('快递取件卡 · 示例', { fs: 16, color: C.muted }), { left: X, top: 36 }));
  els.push(pos(serif('你的包裹到了', { fs: 40, style: 'BOLD' }), { left: X - 1, top: 62 }));
  els.push(pos(txt('一个包裹，在柜机等你', { fs: 18, color: C.muted }), { left: X, top: 118 }));
  // the code, huge
  els.push(rect(X, 166, 512, 164, C.ink, 'borderRadius="14"'));
  els.push(pos(txt('取件码', { fs: 16, color: '#CBBFA9' }), { left: X + 28, top: 186 }));
  els.push(pos(mono('8-3-4072', { fs: 64, style: 'BOLD', color: '#FFFFFF' }), { left: X + 26, top: 214 }));
  els.push(pos(txt('在柜机屏幕上输入，不要发给别人', { fs: 16, color: '#CBBFA9' }), { left: X + 30, top: 300 }));
  // where
  els.push(pos(txt('柜机位置', { fs: 16, color: C.faint }), { left: X, top: 356 }));
  els.push(pos(txt('江岸社区菜市场 · 东门', { fs: 24, style: 'BOLD' }), { left: X, top: 380 }));
  els.push(pos(txt('丰巢柜 A-12（进门右手第一排）', { fs: 18, color: C.muted }), { left: X, top: 416 }));
  els.push(rect(X, 460, 512, 1, C.line));
  els.push(pos(txt('营业时间', { fs: 16, color: C.faint }), { left: X, top: 478 }));
  els.push(pos(txt('市场 6:30–22:00；柜机 24 小时可用', { fs: 18 }), { left: X, top: 502 }));
  // deadline, in red
  els.push(rect(X, 548, 512, 96, '#FBEAE8', `border="1 ${C.red}" borderRadius="12"`));
  els.push(pos(txt('取件截止', { fs: 16, color: C.red }), { left: X + 24, top: 564 }));
  els.push(pos(txt('11 月 19 日 周三 20:00', { fs: 26, style: 'BOLD', color: C.red }), { left: X + 24, top: 586 }));
  els.push(pos(txt('超时包裹会退回，需重新寄', { fs: 16, color: C.red }), { left: X + 24, top: 620 }));
  // what to bring + what if
  els.push(pos(txt('带什么：手机（取件码）即可；代取需取件码。', { fs: 16 }), { left: X, top: 676 }));
  els.push(pos(txt('柜门打不开？先看屏幕提示，再拨柜机上的服务电话。', { fs: 16, color: C.muted }), { left: X, top: 708 }));
  els.push(pos(txt('包裹有破损：在柜机前拍照，再联系快递员（电话见短信）。', { fs: 16, color: C.muted }), { left: X, top: 740, width: 512 }));
  els.push(pos(txt('示例短信与柜机 · 虚构。', { fs: 16, color: C.faint }), { left: X, top: 826 }));
  writeFileSync(`${dir}/parcel-pickup-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-08 ok');
}

// ---------- case-09 school notice ----------
{
  const dir = W('case-09');
  const C = { bg: '#FDFBF6', ink: '#232A2A', muted: '#5F6B69', faint: '#8D9895', line: '#E2E4DC', panel: '#FFFFFF', teal: '#1F6B5E', yellow: '#F2D98B', red: '#B23A3A' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 800, hh = 1050, X = 56;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(txt('江岸小学 三年级 2 班 · 家长通知（示例）', { fs: 16, color: C.muted }), { left: X, top: 36 }));
  els.push(pos(serif('秋游 与 家长会', { fs: 40, style: 'BOLD' }), { left: X - 1, top: 62 }));
  els.push(pos(txt('下面三件事，请在这周内完成。', { fs: 19, color: C.muted }), { left: X, top: 120 }));
  els.push(rect(X, 160, 688, 1, C.line));
  // three actions
  const acts = [
    ['回复', '在群里回复“收到”，并说明孩子是否参加秋游。', '截止 11 月 17 日 周一', C.teal],
    ['带', '秋游当天：跳绳、运动鞋、水壶、午餐；不要带零食和电子产品。', '11 月 18 日 周二 出发 8:00', C.yellow],
    ['参加', '家长会：三楼报告厅，讨论本学期安排，请尽量到场。', '11 月 20 日 周四 19:00', C.teal],
  ];
  els.push(pos(txt('要做的三件事', { fs: 20, style: 'BOLD' }), { left: X, top: 184 }));
  acts.forEach(([k, d, when, color], i) => {
    const y = 222 + i * 196;
    els.push(rect(X, y, 688, 172, C.panel, `border="1 ${C.line}" borderRadius="12"`));
    els.push(rect(X, y, 72, 172, color, 'borderRadius="6"'));
    els.push(pos(serif(k, { fs: 30, style: 'BOLD', color: color === C.yellow ? C.ink : '#FFFFFF', align: 'center' }), { left: X, top: y + 60, width: 72 }));
    els.push(pos(txt(when, { fs: 16, style: 'BOLD', color: C.red }), { left: X + 100, top: y + 20 }));
    els.push(pos(txt(d, { fs: 18 }), { left: X + 100, top: y + 52, width: 560 }));
    els.push(pos(mono(`0${i + 1}`, { fs: 16, color: C.faint, align: 'right' }), { left: X + 590, top: y + 140, width: 70 }));
  });
  // short source note
  els.push(pos(txt('费用：秋游车费 20 元，交班主任（可选参加）。', { fs: 16, color: C.muted }), { left: X, top: 842 }));
  els.push(pos(txt('有疑问：班主任 王老师（示例）· 0000-000000。', { fs: 16, color: C.muted }), { left: X, top: 874 }));
  els.push(pos(txt('本图为信息设计示例，学校、姓名与日期均为虚构。', { fs: 16, color: C.faint }), { left: X, top: 950 }));
  writeFileSync(`${dir}/school-notice-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-09 ok');
}

// ---------- case-10 error code ----------
{
  const dir = W('case-10');
  const C = { bg: '#F4F5F7', ink: '#1D232B', muted: '#5D6875', faint: '#8E99A6', line: '#DDE2E8', panel: '#FFFFFF', blue: '#2C5F8F', red: '#B23A3A', green: '#2F6B4A', amber: '#B4720A' };
  const h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 700, hh = 1000, X = 48;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(txt('洗衣机 · 错误提示', { fs: 16, color: C.muted }), { left: X, top: 36 }));
  els.push(pos(txt('E3', { fs: 130, style: 'BOLD', color: C.red }), { left: X - 6, top: 58 }));
  els.push(pos(txt('机门没关好，或衣物偏向一侧', { fs: 26, style: 'BOLD' }), { left: X, top: 228 }));
  els.push(pos(txt('先别报修 —— 三分钟通常能自己解决。', { fs: 18, color: C.muted }), { left: X, top: 268 }));
  // first steps
  els.push(pos(txt('先做', { fs: 20, style: 'BOLD' }), { left: X, top: 310 }));
  const steps = [
    ['关好机门', '听到“咔”一声；门边不要夹衣物。', C.blue],
    ['把衣物抖散', '取出后重新均匀放入，别堆成一团。', C.blue],
    ['重按启动', '选一个简短程序（如“漂洗+脱水”）试试。', C.green],
  ];
  steps.forEach(([t, d, color], i) => {
    const y = 346 + i * 104;
    els.push(rect(X, y, 604, 88, C.panel, `border="1 ${C.line}" borderRadius="10"`));
    els.push(circle(X + 30, y + 44, 14, color));
    els.push(pos(txt(String(i + 1), { fs: 16, color: '#FFFFFF', style: 'BOLD', align: 'center' }), { left: X + 16, top: y + 36, width: 28 }));
    els.push(pos(txt(t, { fs: 19, style: 'BOLD' }), { left: X + 58, top: y + 14 }));
    els.push(pos(txt(d, { fs: 16, color: C.muted }), { left: X + 58, top: y + 46, width: 520 }));
  });
  // why + safety
  els.push(rect(X, 664, 604, 100, '#FDF4E7', `border="1 ${C.amber}" borderRadius="10"`));
  els.push(pos(txt('原因', { fs: 16, style: 'BOLD', color: C.amber }), { left: X + 20, top: 678 }));
  els.push(pos(txt('门锁感应不到关闭，或脱水时滚筒不平衡（常见于只洗一件大衣物）。', { fs: 16 }), { left: X + 20, top: 704, width: 560 }));
  els.push(pos(txt('安全：检修前拔掉电源，不要把手伸进滚筒。', { fs: 16, color: C.red }), { left: X, top: 782 }));
  // repair path
  els.push(rect(X, 824, 604, 1, C.line));
  els.push(pos(txt('还不行再报修', { fs: 18, style: 'BOLD' }), { left: X, top: 840 }));
  els.push(pos(txt('准备好：型号 XQG70-A1、购买日期、E3 出现的步骤。', { fs: 16, color: C.muted }), { left: X, top: 872, width: 604 }));
  els.push(pos(txt('客服 0000-000000（示例）· 本图为信息设计示例，机型与号码为虚构。', { fs: 16, color: C.faint }), { left: X, top: 930 }));
  writeFileSync(`${dir}/error-code-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-10 ok');
}
