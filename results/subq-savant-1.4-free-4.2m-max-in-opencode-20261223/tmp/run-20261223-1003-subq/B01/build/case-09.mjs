// B01 case-09: houseplant care card 720x1080 (general horticulture, not veterinary advice)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-09';
mkdirSync(DIR, { recursive: true });

const C = { bg: '#F2F5EC', panel: '#E6EDDD', ink: '#1E2A1E', muted: '#5E6E5C', faint: '#84937F', green: '#2F6B3A', accent: '#8AA84E', line: '#CBD8BE', warn: '#B45309', warnBg: '#FBEFDD' };
const H = makeHelpers(C);
const { pos, txt, rect, circle } = H;
const W = 720, Hh = 1080, X = 40;
const els = [];

els.push(rect(0, 0, W, Hh, C.bg));
// leaf illustration (two circles -> lens) top right
els.push(circle(596, 116, 150, '#DCE8CE'));
els.push(circle(636, 96, 150, C.bg));
els.push(pos(`<Transform matrix="rotate(38deg)" alignment="CENTER"><Container width="90" height="4" color="${C.green}" borderRadius="2"/></Transform>`, { left: 522, top: 154 }));
els.push(circle(596, 116, 4, C.green));

// title
els.push(pos(txt('养护卡', { fs: 18, color: C.muted, spacing: 4 }), { left: X, top: 40 }));
els.push(pos(txt('绿萝', { fs: 44, style: 'BOLD', family: 'Noto Serif CJK SC', color: C.ink }), { left: X, top: 66 }));
els.push(pos(txt('Epipremnum aureum · 天南星科', { fs: 18, color: C.muted }), { left: X, top: 126 }));
els.push(pos(txt('常见室内藤本 · 耐阴 · 生长快', { fs: 18, color: C.faint }), { left: X, top: 152 }));

// facts 2x2
const facts = [
  ['光照', '中等到明亮散射光', 'sun'],
  ['浇水', '表土干 2–3 cm 再浇透', 'drop'],
  ['温度', '18–28°C · 避免冷风', 'temp'],
  ['宠物', '对猫狗有毒', 'warn'],
];
facts.forEach(([k, v, icon], i) => {
  const x = X + (i % 2) * 330, y = 200 + Math.floor(i / 2) * 88;
  els.push(rect(x, y, 310, 74, C.panel, `border="1 ${C.line}" borderRadius="10"`));
  const ix = x + 30, iy = y + 37;
  if (icon === 'sun') { els.push(circle(ix, iy, 22, '#E8B84B')); for (let r = 0; r < 4; r++) { const a = r * 45; els.push(pos(`<Transform matrix="rotate(${a}deg)" alignment="CENTER"><Container width="34" height="2" color="#E8B84B"/></Transform>`, { left: ix - 17, top: iy - 1 })); } }
  if (icon === 'drop') { els.push(circle(ix, iy + 6, 20, '#4E8FB8')); els.push(pos(`<Transform matrix="rotate(45deg)" alignment="CENTER"><Container width="18" height="18" color="#4E8FB8" borderRadius="4"/></Transform>`, { left: ix - 9, top: iy - 13 })); }
  if (icon === 'temp') { els.push(rect(ix - 3, iy - 16, 6, 24, '#C2553F', 'borderRadius="3"')); els.push(circle(ix, iy + 12, 14, '#C2553F')); }
  if (icon === 'warn') { els.push(circle(ix, iy, 24, C.warnBg, `border="2 ${C.warn}"`)); els.push(pos(txt('!', { fs: 18, style: 'BOLD', color: C.warn, align: 'center' }), { left: ix - 6, top: iy - 10, width: 12 })); }
  els.push(pos(txt(k, { fs: 18, color: C.muted }), { left: x + 58, top: y + 12 }));
  els.push(pos(txt(v, { fs: 20, color: C.ink }), { left: x + 58, top: y + 36 }));
});

// season table
els.push(pos(txt('四季养护（春夏秋冬）', { fs: 24, style: 'BOLD' }), { left: X, top: 400 }));
els.push(rect(X, 442, 640, 1, C.line));
[['季节', 40], ['浇水', 240], ['施肥', 440]].forEach(([s, dx]) => els.push(pos(txt(s, { fs: 18, color: C.muted, style: 'BOLD' }), { left: X + dx, top: 452 })));
const seasons = [
  ['春', '7 天 / 次', '每 4 周'],
  ['夏', '5 天 / 次', '每 4 周'],
  ['秋', '10 天 / 次', '停肥'],
  ['冬', '14 天 / 次', '停肥'],
];
seasons.forEach(([s, w, f], i) => {
  const y = 486 + i * 46;
  if (i % 2 === 0) els.push(rect(X, y - 6, 640, 42, C.panel, 'borderRadius="6"'));
  els.push(pos(txt(s, { fs: 20, style: 'BOLD', color: C.green }), { left: X + 40, top: y }));
  els.push(pos(txt(w, { fs: 20 }), { left: X + 240, top: y }));
  els.push(pos(txt(f, { fs: 20 }), { left: X + 440, top: y }));
});

// tips
els.push(pos(txt('新手提示', { fs: 24, style: 'BOLD' }), { left: X, top: 696 }));
const tips = [
  '叶片发黄多半是浇水过多：先停水、松土、检查排水。',
  '叶尖干枯多为空气干燥：可喷雾或在托盘放湿石。',
  '每月擦一次叶片灰尘，光合作用更充分。',
  '修剪过长的藤蔓可促发侧芽，剪下的枝条可水培生根。',
];
tips.forEach((t, i) => els.push(pos(txt(`• ${t}`, { fs: 20, color: C.ink }), { left: X, top: 738 + i * 34 })));

// warning panel
els.push(rect(X, 904, 640, 76, C.warnBg, `border="1 ${C.warn}" borderRadius="10"`));
els.push(pos(txt('⚠ 对宠物有毒：猫狗误食可致口腔刺激与呕吐。', { fs: 20, style: 'BOLD', color: C.warn }), { left: X + 18, top: 916 }));
els.push(pos(txt('请悬挂或放置于宠物接触不到的位置。', { fs: 20, color: C.warn }), { left: X + 18, top: 948 }));

els.push(pos(txt('一般园艺提示，非兽医建议 · 症状请咨询兽医', { fs: 18, color: C.faint }), { left: X, top: 1014 }));

const dsl = wrap(W, Hh, els, { background: C.bg });
writeFileSync(`${DIR}/plant-care-card-${version}.snapshot`, dsl);
console.log('wrote plant care card', version);
