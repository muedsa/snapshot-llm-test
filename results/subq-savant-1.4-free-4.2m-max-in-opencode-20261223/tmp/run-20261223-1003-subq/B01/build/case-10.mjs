// B01 case-10: open-source release notes 1200x900 (fictional project snapkit)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-10';
mkdirSync(DIR, { recursive: true });

const C = { bg: '#0D1117', panel: '#161B22', border: '#30363D', ink: '#E6EDF3', muted: '#8B949E', faint: '#6E7681', green: '#3FB950', blue: '#58A6FF', red: '#F85149', amber: '#D29922', purple: '#BC8CFF' };
const H = makeHelpers(C);
const { pos, txt, rect, circle } = H;
const W = 1200, Hh = 900;

const added = [['Stack 支持 gap 属性', '#412'], ['新增 Transform.skew', '#418'], ['Text 支持 letterSpacing', '#421'], ['CLI --watch 模式', '#425']];
const fixed = [['borderRadius 百分比解析错误', '#401'], ['Stack 中 Positioned 越界裁剪', '#409'], ['字体回退顺序', '#415']];
const breaking = [['移除 legacy 布局引擎（v1 API）'], ['Snapshot.type 默认值改为 png']];
const deprecated = [['Container.shadow → boxShadow'], ['Image.fit → objectFit']];

const els = [];
els.push(rect(0, 0, W, Hh, C.bg));
// header
els.push(pos(txt('snapkit', { fs: 34, style: 'BOLD', family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 60, top: 44 }));
els.push(rect(206, 50, 96, 34, 'transparent', `border="1 ${C.green}" borderRadius="17"`));
els.push(pos(txt('v2.4.0', { fs: 18, color: C.green, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC', align: 'center' }), { left: 206, top: 56, width: 96 }));
els.push(pos(txt('发布说明 · 2026-10-30', { fs: 20, color: C.muted }), { left: 60, top: 92 }));
els.push(pos(txt('Snapshot DSL 工具包', { fs: 18, color: C.faint, align: 'right' }), { left: 860, top: 52, width: 280 }));
els.push(rect(60, 130, 1080, 1, C.border));

// summary chips
const chips = [[`${added.length} 新增`, C.green], [`${fixed.length} 修复`, C.blue], [`${breaking.length} 破坏性`, C.red], [`${deprecated.length} 弃用`, C.amber]];
let chx = 60;
for (const [label, color] of chips) {
  const w = 30 + label.length * 14;
  els.push(rect(chx, 148, w, 30, 'transparent', `border="1 ${color}" borderRadius="15"`));
  els.push(pos(txt(label, { fs: 16, color, align: 'center' }), { left: chx, top: 153, width: w }));
  chx += w + 14;
}

// section renderer
function section(title, items, color, x, y, w, prefix) {
  els.push(pos(txt(title, { fs: 22, style: 'BOLD' }), { left: x, top: y }));
  let yy = y + 40;
  for (const it of items) {
    const [name, pr] = it;
    els.push(circle(x + 9, yy + 11, 16, color));
    els.push(pos(txt(prefix === '!' ? '!' : prefix === '~' ? '~' : prefix === '-' ? '-' : '+', { fs: 15, style: 'BOLD', color: '#0D1117', align: 'center' }), { left: x + 1, top: yy + 4, width: 16 }));
    els.push(pos(txt(name, { fs: 16, color: C.ink }), { left: x + 26, top: yy, width: w - 110 }));
    if (pr) els.push(pos(txt(pr, { fs: 15, color: C.faint, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC', align: 'right' }), { left: x + w - 80, top: yy + 2, width: 80 }));
    yy += 32;
  }
  return yy;
}
let ly = 210;
ly = section(`新增 (${added.length})`, added, C.green, 60, ly, 520, '+');
ly += 14;
ly = section(`修复 (${fixed.length})`, fixed, C.blue, 60, ly, 520, '~');
let ry = 210;
ry = section(`破坏性变更 (${breaking.length})`, breaking, C.red, 640, ry, 500, '!');
ry += 14;
ry = section(`弃用 (${deprecated.length})`, deprecated, C.amber, 640, ry, 500, '-');

// upgrade guide
const uy = Math.max(ly, ry) + 26;
els.push(rect(60, uy, 1080, 1, C.border));
els.push(pos(txt('升级指引', { fs: 22, style: 'BOLD' }), { left: 60, top: uy + 16 }));
els.push(rect(60, uy + 54, 520, 104, C.panel, `border="1 ${C.border}" borderRadius="8"`));
const code = ['$ npm i snapkit@2.4.0', '# 迁移检查（可选）', '$ snapkit migrate --check'];
code.forEach((l, i) => els.push(pos(txt(l, { fs: 16, color: i === 1 ? C.faint : C.ink, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 76, top: uy + 68 + i * 26 })));
els.push(pos(txt('1. 先升级依赖并运行迁移检查。', { fs: 16, color: C.muted }), { left: 620, top: uy + 58 }));
els.push(pos(txt('2. 移除 legacy 引擎相关调用（见破坏性变更）。', { fs: 16, color: C.muted }), { left: 620, top: uy + 86 }));
els.push(pos(txt('3. 重跑视觉回归用例后再发布。', { fs: 16, color: C.muted }), { left: 620, top: uy + 114 }));

// contributors
els.push(rect(60, Hh - 110, 1080, 1, C.border));
els.push(pos(txt('贡献者', { fs: 16, color: C.faint }), { left: 60, top: Hh - 90 }));
['林川', '苏言', 'Mira Sol', '周立恒'].forEach((n, i) => {
  els.push(circle(170 + i * 130, Hh - 76, 22, [C.green, C.blue, C.amber, C.purple][i]));
  els.push(pos(txt(n, { fs: 16, color: C.muted }), { left: 186 + i * 130, top: Hh - 86 }));
});
els.push(pos(txt('完整变更：github.example/snapkit/releases', { fs: 16, color: C.faint, align: 'right' }), { left: 760, top: Hh - 86, width: 380 }));
els.push(pos(txt('虚构项目与变更记录 · 仅作排版示例', { fs: 15, color: C.faint, align: 'right' }), { left: 760, top: Hh - 62, width: 380 }));

const dsl = wrap(W, Hh, els, { background: C.bg });
writeFileSync(`${DIR}/release-notes-${version}.snapshot`, dsl);
console.log('wrote release notes', version, '| counts', added.length, fixed.length, breaking.length, deprecated.length);
