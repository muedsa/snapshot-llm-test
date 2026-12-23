// B04 cases 06-10: 80% feature, history timeline, sea-sparkle guide, evolution feature, editorial credits.
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap } from './lib.mjs';

const V = process.argv[2] || 'v1';
const ROOT = 'tmp/run-20261223-1003-subq/B04/build';
const W = (id) => { mkdirSync(`${ROOT}/${id}`, { recursive: true }); return `${ROOT}/${id}`; };
const DARK = { bg: '#050A14', panel: '#0B1526', border: '#1B2C44', ink: '#EAF2FF', muted: '#8FA3C0', faint: '#5D7290', cyan: '#4FD8E8', amber: '#F5B841', coral: '#FF6B6B', violet: '#A78BFA', green: '#7DE0A8' };
const LIGHT = { bg: '#F5F1E8', panel: '#EDE6D8', border: '#D8CDBA', ink: '#1C2430', muted: '#5F6B7A', faint: '#8B95A3', cyan: '#0E7C8C', amber: '#B4720A', coral: '#B23A3A', violet: '#6D5BB5', green: '#2F7A52' };

// ---------- case-06 the 80% feature ----------
{
  const dir = W('case-06');
  const C = DARK, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1080, hh = 1080, X = 60;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(txt('数字', { fs: 20, color: C.cyan, spacing: 6 }), { left: X, top: 60 }));
  els.push(pos(txt('80%', { fs: 340, style: 'BOLD', color: C.cyan }), { left: X - 14, top: 130 }));
  els.push(pos(txt('的海洋水柱动物会发光', { fs: 36 }), { left: X + 6, top: 580 }));
  els.push(pos(txt('其中以 200–1000 m 的微光带最常见；数字为估算，取决于如何计数。', { fs: 22, color: C.muted }), { left: X + 8, top: 634, width: 940 }));
  // proportion bar
  els.push(rect(X, 730, 960, 36, '#152238', 'borderRadius="18"'));
  els.push(rect(X, 730, 768, 36, C.cyan, 'borderRadius="18"'));
  els.push(pos(mono('80%', { fs: 20, color: '#05101C', style: 'BOLD' }), { left: X + 16, top: 737 }));
  els.push(pos(mono('20%', { fs: 20, color: C.muted }), { left: X + 800, top: 737 }));
  els.push(pos(txt('会发光', { fs: 18, color: C.muted }), { left: X, top: 776 }));
  els.push(pos(txt('其余', { fs: 18, color: C.muted }), { left: X + 790, top: 776 }));
  // jelly icon
  els.push(circle(900, 420, 90, '#4FD8E822', 'border="2 #4FD8E866"'));
  for (let i = 0; i < 5; i++) els.push(rect(870 + i * 14, 460, 4, 40 + (i % 2) * 18, '#4FD8E866', 'borderRadius="2"'));
  // sources
  els.push(rect(X, 900, 960, 1, C.border));
  els.push(pos(txt('来源：NOAA Ocean Exploration「What is bioluminescence?」（S02）；2015 背景文（S04）称「约 80%」。', { fs: 18, color: C.muted }), { left: X, top: 920, width: 960 }));
  els.push(pos(txt('不同页面给出 75%+ 与 80% 的估算，本辑统一写作 80% 并标明估算。', { fs: 18, color: C.faint }), { left: X, top: 958, width: 960 }));
  els.push(pos(txt('此为来源结论，不是精确测量值。', { fs: 18, color: C.amber }), { left: X, top: 1000 }));
  writeFileSync(`${dir}/eighty-percent-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-06 ok');
}

// ---------- case-07 history timeline ----------
{
  const dir = W('case-07');
  const C = LIGHT, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1400, hh = 800, AXIS = 430;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(serif('认识它的人', { fs: 42, style: 'BOLD' }), { left: 70, top: 50 }));
  els.push(pos(txt('从潮湿的木头到实验室：人类如何一步步理解生物发光', { fs: 20, color: C.muted }), { left: 72, top: 108 }));
  els.push(rect(100, AXIS, 1240, 2, C.ink));
  const nodes = [
    { x: 140, year: '古代', title: '亚里士多德 / 普林尼', text: '提到潮湿木头会发光。', up: true },
    { x: 330, year: '17 世纪', title: '博伊尔', text: '用实验表明发光需要空气。', up: false },
    { x: 520, year: '1753', title: '贝克', text: '把夜光藻认作会发光的动物。', up: true },
    { x: 720, year: '19 世纪', title: '达尔文', text: '航海日志记录海面发光。', up: false },
    { x: 900, year: '1854', title: '海勒尔', text: '发现朽木之光来自真菌菌丝。', up: true },
    { x: 1130, year: '1920', title: '哈维', text: '出版《动物光的本质》，总结早期研究。', up: false },
  ];
  for (const n of nodes) {
    els.push(circle(n.x, AXIS + 1, 18, C.ink));
    els.push(circle(n.x, AXIS + 1, 8, C.bg));
    const ty = n.up ? AXIS - 150 : AXIS + 60;
    els.push(rect(n.x, n.up ? ty + 92 : AXIS + 12, 2, n.up ? AXIS - ty - 92 : ty - 12 - AXIS, C.border));
    els.push(pos(mono(n.year, { fs: 22, color: C.cyan, style: 'BOLD' }), { left: n.x - 60, top: ty }));
    els.push(pos(txt(n.title, { fs: 22, style: 'BOLD' }), { left: n.x - 60, top: ty + 30 }));
    els.push(pos(txt(n.text, { fs: 16, color: C.muted }), { left: n.x - 60, top: ty + 60, width: 220 }));
  }
  els.push(pos(txt('示意时间线 · 非等比例 · 年份来自来源（S01）；“古代/世纪”为来源中的表述', { fs: 16, color: C.faint }), { left: 70, top: 720 }));
  els.push(pos(txt('越靠右并不严格等于越晚。', { fs: 16, color: C.faint }), { left: 70, top: 750 }));
  writeFileSync(`${dir}/history-timeline-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-07 ok');
}

// ---------- case-08 sea-sparkle guide ----------
{
  const dir = W('case-08');
  const C = DARK, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 900, hh = 1200, X = 56;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(serif('海上的蓝光', { fs: 42, color: C.ink, style: 'BOLD' }), { left: X, top: 48 }));
  els.push(pos(txt('观测指南 · 蓝眼泪', { fs: 22, color: C.cyan }), { left: X + 1, top: 104 }));
  // wave illustration with glowing dots
  els.push(rect(X, 160, 788, 240, C.panel, `border="1 ${C.border}" borderRadius="12"`));
  for (let k = 0; k < 3; k++) {
    els.push(pos(`<Transform matrix="rotate(${-6 + k * 3}deg)" alignment="CENTER"><Container width="720" height="2" color="#1B3A5C"/></Transform>`, { left: 90, top: 240 + k * 52 }));
  }
  let seed = 99;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 46; i++) {
    const x = X + 12 + rnd() * 764, y = 260 + rnd() * 120;
    els.push(circle(+x.toFixed(1), +y.toFixed(1), 3 + Math.floor(rnd() * 5), `#4FD8E8${(40 + Math.floor(rnd() * 60)).toString(16)}`));
  }
  els.push(pos(mono('甲藻受扰动时发出蓝光（见正文说明）', { fs: 16, color: C.muted }), { left: X + 1, top: 412 }));
  // sections
  const blocks = [
    ['是什么', '海面出现蓝色闪烁，常被称作“蓝眼泪”。发光的微生物中包括甲藻（dinoflagellates）。'],
    ['何时', '月相：无月或新月前后的暗夜；远离城市灯光；水面平静或有轻浪。'],
    ['何地', '避光的海湾、河口；温暖季节的沿海水面更常见。'],
    ['怎么看', '搅动水面、看浪花与船迹；用眼睛适应黑暗后再看。'],
    ['不要做', '不要用白灯或闪光灯；不要触摸或捕捉发光生物。'],
  ];
  blocks.forEach(([t, d], i) => {
    const y = 470 + i * 112;
    els.push(circle(78, y + 18, 22, i === 0 ? C.cyan : '#1B3A5C', `border="1 ${C.cyan}"`));
    els.push(pos(mono(String(i + 1), { fs: 16, color: C.cyan, align: 'center' }), { left: 67, top: y + 10, width: 22 }));
    els.push(pos(txt(t, { fs: 24, style: 'BOLD' }), { left: 108, top: y }));
    els.push(pos(txt(d, { fs: 18, color: C.muted }), { left: 108, top: y + 34, width: 700 }));
  });
  els.push(rect(X, 1050, 788, 1, C.border));
  els.push(pos(txt('提示：甲藻为发光生物之一（S01 已证实）；具体场景的“蓝眼泪”成因与实用建议属常见经验，非本特辑来源的结论。', { fs: 15, color: C.faint }), { left: X, top: 1068, width: 788 }));
  els.push(pos(txt('请遵守当地规定，勿扰动受保护生物。', { fs: 16, color: C.faint }), { left: X, top: 1120 }));
  writeFileSync(`${dir}/sea-sparkle-guide-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-08 ok');
}

// ---------- case-09 94 evolutions ----------
{
  const dir = W('case-09');
  const C = DARK, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1000, hh = 1000;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(pos(txt('演化', { fs: 20, color: C.cyan, spacing: 6 }), { left: 60, top: 48 }));
  els.push(pos(serif('至少 94 次独立演化', { fs: 64, style: 'BOLD', color: C.ink }), { left: 56, top: 84 }));
  els.push(pos(txt('同一个“发光”把戏，在不同的动物谱系里被一次次重新发明。', { fs: 22, color: C.muted }), { left: 58, top: 170 }));
  // 94 dots ring
  const cx = 500, cy = 500, R = 250;
  for (let i = 0; i < 94; i++) {
    const a = (i / 94) * Math.PI * 2 - Math.PI / 2;
    els.push(circle(+(cx + Math.cos(a) * R).toFixed(1), +(cy + Math.sin(a) * R).toFixed(1), 10, i % 7 === 0 ? C.amber : C.cyan));
  }
  els.push(circle(cx, cy, 260, 'transparent', `border="1 ${C.border}"`));
  els.push(pos(txt('94', { fs: 120, style: 'BOLD', color: C.ink, align: 'center' }), { left: cx - 120, top: cy - 90, width: 240 }));
  els.push(pos(txt('次独立出现', { fs: 26, color: C.muted, align: 'center' }), { left: cx - 120, top: cy + 40, width: 240 }));
  // callouts
  els.push(pos(txt('5.4 亿年前', { fs: 34, style: 'BOLD', color: C.amber }), { left: 64, top: 770 }));
  els.push(pos(txt('最早的发光出现在八放珊瑚中（来源估计）。', { fs: 18, color: C.muted }), { left: 66, top: 806 }));
  els.push(pos(txt('11 个门', { fs: 34, style: 'BOLD', color: C.amber }), { left: 64, top: 840 }));
  els.push(pos(txt('腔肠素（coelenterazine）出现在 11 个动物门里。', { fs: 18, color: C.muted }), { left: 66, top: 876 }));
  els.push(pos(txt('“至少 94 次”是来源的估计，不同统计口径会有差异。', { fs: 16, color: C.faint }), { left: 64, top: 906 }));
  els.push(pos(mono('S01 · Wikipedia “Bioluminescence”', { fs: 16, color: C.faint }), { left: 64, top: 936 }));
  writeFileSync(`${dir}/evolution-feature-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-09 ok');
}

// ---------- case-10 editorial credits ----------
{
  const dir = W('case-10');
  const C = LIGHT, h = makeHelpers(C), { pos, txt, serif, mono, rect, circle } = h;
  const w = 1200, hh = 900, X = 64;
  const els = [rect(0, 0, w, hh, C.bg)];
  els.push(rect(0, 0, w, 10, C.cyan));
  els.push(pos(serif('编辑说明', { fs: 42, style: 'BOLD' }), { left: X, top: 44 }));
  els.push(pos(txt('深海之光 · 第 01 辑 · 叠光编辑部 · 2026', { fs: 18, color: C.muted }), { left: X + 1, top: 102 }));
  els.push(rect(X, 140, 520, 1, C.border));
  els.push(pos(txt('我们想知道：在几乎没有阳光的深海里，光从哪里来，又有什么用？', { fs: 22 }), { left: X, top: 160, width: 520 }));
  els.push(pos(txt('十件作品分别回答一层：从化学机制到来源。', { fs: 17, color: C.muted }), { left: X, top: 246, width: 520 }));
  // claim legend
  els.push(pos(txt('主张标记', { fs: 20, style: 'BOLD' }), { left: X, top: 290 }));
  const legend = [['事实', '来自已读来源，可定位', C.cyan], ['来源观点', '来源的估计或解释', C.amber], ['解释', '本刊编辑的解读', C.violet], ['演示', '示意图形 / 虚构数据', C.faint]];
  legend.forEach(([k, d, color], i) => {
    const y = 330 + i * 36;
    els.push(rect(X, y + 4, 14, 14, color, 'borderRadius="3"'));
    els.push(pos(txt(k, { fs: 18, style: 'BOLD' }), { left: X + 24, top: y }));
    els.push(pos(txt(d, { fs: 16, color: C.muted }), { left: X + 100, top: y + 2 }));
  });
  // sources column
  const SX = 660;
  els.push(pos(txt('来源（全部于 2026-12-23 访问）', { fs: 20, style: 'BOLD' }), { left: SX, top: 290 }));
  const sources = [
    ['S01', 'Wikipedia · Bioluminescence', 'en.wikipedia.org/wiki/Bioluminescence'],
    ['S02', 'NOAA Ocean Exploration · What is bioluminescence?', 'oceanexplorer.noaa.gov/ocean-fact/bioluminescence/'],
    ['S03', 'NOAA Ocean Service · What is bioluminescence?', 'oceanservice.noaa.gov/facts/biolum.html'],
    ['S04', 'Johnsen, S. · 2015 深海海底背景文', 'archive.oceanexplorer.noaa.gov'],
    ['S05', 'NOAA · Bioluminescence factsheet', 'oceanexplorer.noaa.gov'],
  ];
  sources.forEach(([id, title, url], i) => {
    const y = 330 + i * 64;
    els.push(pos(mono(id, { fs: 16, color: C.cyan }), { left: SX, top: y }));
    els.push(pos(txt(title, { fs: 16 }), { left: SX + 44, top: y, width: 470 }));
    els.push(pos(mono(url, { fs: 14, color: C.faint }), { left: SX + 44, top: y + 24, width: 470 }));
  });
  els.push(rect(X, 740, 1072, 1, C.border));
  els.push(pos(txt('声明：动物示意均为几何图形；深度、比例与部分场景为演示，非照片。所有机构与刊物名均为虚构。', { fs: 16, color: C.muted }), { left: X, top: 760, width: 1072 }));
  els.push(pos(txt('本特辑不依赖实时新闻；事实类主张与来源定位见 sources.json。', { fs: 16, color: C.muted }), { left: X, top: 790, width: 1072 }));
  els.push(pos(mono('排版：Snapshot DSL · 字体：Noto Serif CJK SC / Inter / DejaVu Sans Mono', { fs: 14, color: C.faint }), { left: X, top: 834 }));
  writeFileSync(`${dir}/editorial-credits-${V}.snapshot`, wrap(w, hh, els, { background: C.bg }));
  console.log('case-10 ok');
}
