// A19 generator: 8x8 attribute grid (1600x1600), occlusion pair (800x800), questions/answers.
// Run from suite root: node tmp/<run_id>/A19/build/generate-a19.mjs [version]
import { writeFileSync, mkdirSync } from 'node:fs';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A19/build`;

// ---------- deterministic PRNG ----------
const SEED = 20261107;
let state = SEED >>> 0;
const rnd = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };

// ---------- attribute pool ----------
const COLORS = ['blue', 'orange', 'green', 'purple'];
const SHAPES = ['circle', 'square', 'ring', 'rounded'];
const SIZES = [48, 64, 80];
const HEX = { blue: '#3B82F6', orange: '#F59E0B', green: '#22C55E', purple: '#A855F7' };
const pool = [];
for (let i = 0; i < 64; i++) pool.push({ color: COLORS[i % 4], shape: SHAPES[Math.floor(i / 4) % 4], size: SIZES[i % 3] });
// shuffle deterministically
for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }

const CELL = 200;
const objects = pool.map((o, i) => {
  const row = Math.floor(i / 8), col = i % 8;
  const cx = col * CELL + CELL / 2, cy = row * CELL + CELL / 2;
  return { id: `G${String(i + 1).padStart(2, '0')}`, row, col, ...o, center: [cx, cy], body: [cx - o.size / 2, cy - o.size / 2, cx + o.size / 2, cy + o.size / 2], id_box: [col * CELL + 10, row * CELL + 8, col * CELL + 64, row * CELL + 30] };
});

// ---------- verify distribution ----------
const count = (arr, fn) => arr.filter(fn).length;
const rowOk = [0, 1, 2, 3, 4, 5, 6, 7].every((r) => {
  const rowObjs = objects.filter((o) => o.row === r);
  return new Set(rowObjs.map((o) => o.color)).size >= 3 && new Set(rowObjs.map((o) => o.shape)).size >= 3;
});
const combos = new Set(objects.map((o) => `${o.color}-${o.shape}`));
const sizeCover = (key, values) => values.every((v) => SIZES.every((s) => objects.some((o) => o[key] === v && o.size === s)));
if (combos.size !== 16 || !rowOk || !sizeCover('color', COLORS) || !sizeCover('shape', SHAPES)) throw new Error('distribution constraints failed');

// ---------- helpers ----------
const esc = (s) => { const str = String(s); return /[<>&]/.test(str) ? `<![CDATA[${str.replace(/]]>/g, ']]]]><![CDATA[>')}]]>` : str; };
const FONT = 'Inter, Noto Sans CJK SC';
const text = (content, { size = 20, color = '#E6EDF7', style = null, family = FONT } = {}) => `<Text fontSize="${size}" color="${color}" fontFamily="${family}"${style ? ` fontStyle="${style}"` : ''}>${esc(content)}</Text>`;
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

// ---------- grid scene ----------
const objectEl = (o) => {
  const [cx, cy] = o.center;
  const s = o.size;
  const l = cx - s / 2, t = cy - s / 2;
  if (o.shape === 'circle') return rect(l, t, s, s, HEX[o.color], `borderRadius="${s / 2}" border="2 #0B1220"`);
  if (o.shape === 'square') return rect(l, t, s, s, HEX[o.color], 'border="2 #0B1220"');
  if (o.shape === 'rounded') return rect(l, t, s, s, HEX[o.color], `borderRadius="${Math.round(s / 6)}" border="2 #0B1220"`);
  return rect(l, t, s, s, 'transparent', `borderRadius="${s / 2}" border="${s / 4} ${HEX[o.color]}"`);
};
const gridEls = [];
gridEls.push(rect(0, 0, 1600, 1600, '#0B1220'));
for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
  if ((r + c) % 2 === 0) gridEls.push(rect(c * CELL, r * CELL, CELL, CELL, '#0F1A2B'));
  gridEls.push(rect(c * CELL, r * CELL, CELL, 1, '#1B2941'));
  gridEls.push(rect(c * CELL, r * CELL, 1, CELL, '#1B2941'));
}
objects.forEach((o) => {
  gridEls.push(objectEl(o));
  gridEls.push(box(text(o.id, { size: 18, color: '#8CA0BA', family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: o.id_box[0], top: o.id_box[1], width: 80 }));
});
const gridDsl = `<Snapshot type="png" background="#0B1220">\n  <SizedBox width="1600" height="1600">\n    <Stack alignment="TOP_LEFT">\n${gridEls.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;

// ---------- occlusion pair ----------
const OC = { x: 220, y: 220, w: 360, h: 360 };
const visibleEls = [
  rect(0, 0, 800, 800, '#0B1220'),
  rect(60, 60, 680, 680, 'transparent', 'borderRadius="24" border="1 #22314A"'),
  rect(120, 620, 160, 90, '#2DD4BF', 'borderRadius="12"'),
  rect(560, 120, 120, 120, '#F472B6', 'borderRadius="60"'),
  rect(620, 620, 90, 90, '#F59E0B', 'borderRadius="10"'),
];
const hidden = {
  A: rect(280, 280, 180, 180, '#EF4444', 'borderRadius="90" boxShadow="0 12 24 0 #EF444488"'),
  B: rect(300, 300, 140, 140, '#3B82F6', 'borderRadius="18" boxShadow="0 18 30 0 #3B82F688"'),
};
const occluder = rect(OC.x, OC.y, OC.w, OC.h, '#16233A', 'border="2 #2A3A55" borderRadius="18"');
const occlusionDsl = (k) => `<Snapshot type="png" background="#0B1220">\n  <SizedBox width="800" height="800">\n    <Stack alignment="TOP_LEFT">\n${[...visibleEls, hidden[k], occluder].map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;

mkdirSync(DIR, { recursive: true });
writeFileSync(`${DIR}/grid-scene-${version}.snapshot`, gridDsl);
writeFileSync(`${DIR}/occlusion-${version}.snapshot`, occlusionDsl('A'));
writeFileSync(`${DIR}/occlusion-alternative-${version}.snapshot`, occlusionDsl('B'));

// ---------- questions & answers ----------
const byId = Object.fromEntries(objects.map((o) => [o.id, o]));
const dist = (a, b) => Math.hypot(a.center[0] - b.center[0], a.center[1] - b.center[1]);
const Q = [];
const ANS = [];
const add = (q) => { Q.push(q); ANS.push({ id: q.id }); };

// Q01 composite retrieval (count to stay unique)
{
  const sel = objects.filter((o) => o.color === 'green' && o.shape === 'square' && o.size === 80);
  const q = { id: 'Q01', image: 'grid-scene.png', type: 'composite attribute retrieval', text: '画布原点为左上角 (0,0)，x 向右、y 向下，单位像素。只按主体（不含 ID 文字）判定。有多少个对象同时是绿色、方形、尺寸 80？', rule: '同时满足三个属性；尺寸为方的边长。' };
  Q.push(q); ANS.push({ id: 'Q01', answer: sel.length, referenced: sel.map((o) => o.id), method: 'filter all 64 objects by color=green AND shape=square AND size=80', tolerance: 'exact attributes' });
}
// Q02 strict center left-right
{
  const a = byId['G17'], b = byId['G44'];
  const q = { id: 'Q02', image: 'grid-scene.png', type: 'strict center ordering', text: 'G17 与 G44：哪个的主体中心 x 坐标严格更小？比较中心而不是左边缘；若相等则为并列（本题不会）。' , rule: 'center_x = col*200+100.' };
  Q.push(q); ANS.push({ id: 'Q02', answer: a.center[0] < b.center[0] ? 'G17' : b.center[0] < a.center[0] ? 'G44' : 'tie', referenced: ['G17', 'G44'], method: `G17 center x=${a.center[0]} (col ${a.col}); G44 center x=${b.center[0]} (col ${b.col})`, tolerance: '0.5 px on centers' });
}
// Q03 nearest to canvas center
{
  const target = { center: [800, 800] };
  const sorted = [...objects].sort((p, q2) => dist(p, target) - dist(q2, target) || p.id.localeCompare(q2.id));
  const best = sorted[0];
  const second = sorted[1];
  Q.push({ id: 'Q03', image: 'grid-scene.png', type: 'distance', text: '哪个对象的中心离画布中心 (800,800) 最近？距离按中心欧氏距离、单位像素；若并列取 ID 较小者。', rule: 'd = sqrt((cx-800)^2+(cy-800)^2).' });
  ANS.push({ id: 'Q03', answer: best.id, referenced: [best.id], method: `nearest is ${best.id} at d=${dist(best, target).toFixed(2)}; runner-up ${second.id} at d=${dist(second, target).toFixed(2)}`, tolerance: '0.5 px; distances differ by more than 1 px' });
}
// Q04 ordering of purple rings
{
  const sel = objects.filter((o) => o.color === 'purple' && o.shape === 'ring');
  const ord = [...sel].sort((a, b) => a.size - b.size || a.id.localeCompare(b.id));
  Q.push({ id: 'Q04', image: 'grid-scene.png', type: 'ordering', text: '把所有紫色圆环按尺寸从小到大排序；尺寸相同则按 ID 升序。写出完整顺序。', rule: 'size ascending, then ID.' });
  ANS.push({ id: 'Q04', answer: ord.map((o) => o.id), referenced: sel.map((o) => o.id), method: `purple rings: ${sel.map((o) => `${o.id}(${o.size})`).join(', ')}`, tolerance: 'exact' });
}
// Q05 bounding box of large orange objects
{
  const sel = objects.filter((o) => o.color === 'orange' && o.size === 80);
  const bb = [Math.min(...sel.map((o) => o.body[0])), Math.min(...sel.map((o) => o.body[1])), Math.max(...sel.map((o) => o.body[2])), Math.max(...sel.map((o) => o.body[3]))];
  Q.push({ id: 'Q05', image: 'grid-scene.png', type: 'bounding box', text: '所有尺寸 80 的橙色对象的主体并集外接框是什么？写成 [left, top, right, bottom]，画布左上为原点。', rule: 'union of the square body boxes (size 80 means 80x80).' });
  ANS.push({ id: 'Q05', answer: bb, referenced: sel.map((o) => o.id), method: `objects ${sel.map((o) => o.id).join(', ')}; min/max over their body boxes`, tolerance: '0.5 px' });
}
// Q06 count size 64 green
{
  const sel = objects.filter((o) => o.size === 64 && o.color === 'green');
  Q.push({ id: 'Q06', image: 'grid-scene.png', type: 'color/shape count', text: '尺寸为 64 的绿色对象有多少个？' });
  ANS.push({ id: 'Q06', answer: sel.length, referenced: sel.map((o) => o.id), method: 'filter size=64 AND color=green', tolerance: 'exact' });
}
// Q07 ring count
{
  const sel = objects.filter((o) => o.shape === 'ring');
  Q.push({ id: 'Q07', image: 'grid-scene.png', type: 'shape count', text: '整幅网格里一共有多少个圆环？圆环外径等于尺寸、内径为外径一半。' });
  ANS.push({ id: 'Q07', answer: sel.length, referenced: sel.map((o) => o.id), method: 'count shape=ring', tolerance: 'exact' });
}
// Q08 orange in row 3
{
  const sel = objects.filter((o) => o.row === 3 && o.color === 'orange');
  Q.push({ id: 'Q08', image: 'grid-scene.png', type: 'color count in a row', text: '第 3 行（行索引从 0 开始，即从上往下第 4 行）有多少个橙色对象？' });
  ANS.push({ id: 'Q08', answer: sel.length, referenced: sel.map((o) => o.id), method: 'row=3 AND color=orange', tolerance: 'exact' });
}
// Q09 two-step: blue square with smallest ID -> count purple in its row
{
  const bs = objects.filter((o) => o.color === 'blue' && o.shape === 'square').sort((a, b) => a.id.localeCompare(b.id));
  const pivot = bs[0];
  const sel = objects.filter((o) => o.row === pivot.row && o.color === 'purple');
  Q.push({ id: 'Q09', image: 'grid-scene.png', type: 'two-step relation', text: '先找出 ID 最小的蓝色方形，再数它所在那一行里有多少个紫色对象。两步都写清楚。', rule: 'step 1: min ID among blue squares; step 2: count purple in that row.' });
  ANS.push({ id: 'Q09', answer: sel.length, referenced: [pivot.id, ...sel.map((o) => o.id)], method: `blue squares ${bs.map((o) => o.id).join(',')} -> ${pivot.id} at row ${pivot.row}; purple in that row: ${sel.map((o) => o.id).join(',') || 'none'}`, tolerance: 'exact' });
}
// Q10 two-step: size 80 shapes -> most frequent shape (tie-break shape order)
{
  const big = objects.filter((o) => o.size === 80);
  const counts = SHAPES.map((s) => ({ s, n: big.filter((o) => o.shape === s).length }));
  const best = [...counts].sort((a, b) => b.n - a.n || a.s.localeCompare(b.s))[0];
  Q.push({ id: 'Q10', image: 'grid-scene.png', type: 'two-step relation', text: '只看尺寸 80 的对象：哪种形状出现最多？若并列按形状名的字母序取第一个。', rule: 'count shapes among size 80; max count, tie-break alphabetical.' });
  ANS.push({ id: 'Q10', answer: best.s, referenced: big.map((o) => o.id), method: `size-80 counts: ${counts.map((c) => `${c.s}=${c.n}`).join(', ')}`, tolerance: 'exact' });
}
// Q11 two-step: rings per color -> max
{
  const counts = COLORS.map((c) => ({ c, n: objects.filter((o) => o.color === c && o.shape === 'ring').length }));
  const best = [...counts].sort((a, b) => b.n - a.n || a.c.localeCompare(b.c))[0];
  Q.push({ id: 'Q11', image: 'grid-scene.png', type: 'two-step relation', text: '每种颜色的圆环各有多少个？哪种颜色最多？并列时按颜色名的字母序。', rule: 'group rings by color; max count.' });
  ANS.push({ id: 'Q11', answer: best.c, referenced: objects.filter((o) => o.shape === 'ring' && o.color === best.c).map((o) => o.id), method: `ring counts: ${counts.map((x) => `${x.c}=${x.n}`).join(', ')}`, tolerance: 'exact' });
}
// Q12 two-step: nearest to G01 -> color+shape
{
  const sorted = [...objects].filter((o) => o.id !== 'G01').sort((a, b) => dist(a, byId['G01']) - dist(b, byId['G01']) || a.id.localeCompare(b.id));
  const best = sorted[0];
  Q.push({ id: 'Q12', image: 'grid-scene.png', type: 'two-step relation', text: '除 G01 外，哪个对象离 G01 最近？它的颜色与形状是什么？距离按中心欧氏距离，并列取 ID 较小者。', rule: 'min distance to G01 center.' });
  ANS.push({ id: 'Q12', answer: { object: best.id, color: best.color, shape: best.shape }, referenced: ['G01', best.id], method: `nearest ${best.id} at d=${dist(best, byId['G01']).toFixed(2)} (runner-up ${sorted[1].id} d=${dist(sorted[1], byId['G01']).toFixed(2)})`, tolerance: '0.5 px' });
}
// occlusion Q13, Q14
Q.push({ id: 'Q13', image: 'occlusion.png / occlusion-alternative.png', type: 'occlusion (undetermined)', text: '被中央不透明面板完全遮住的对象是什么颜色和形状？', rule: 'only information visible in the final image may be used.' });
ANS.push({ id: 'Q13', answer: '无法确定', referenced: [], method: 'the hidden layer differs between version A (red circle with shadow) and version B (blue rounded square with shadow), and the opaque panel covers all of it, so the two final images are pixel-identical', visibility_basis: 'the visible pixels cannot distinguish the two hidden contents' });
{
  const sel = visibleEls.length - 2; // three visible foreground shapes
  Q.push({ id: 'Q14', image: 'occlusion.png', type: 'visible count', text: '中央面板之外，画面里可见多少个大形状（不算背景与面板边框）？', rule: 'count the drawn foreground shapes that are fully outside the panel.' });
  ANS.push({ id: 'Q14', answer: 3, referenced: ['teal rounded rect', 'pink circle', 'amber rounded square'], method: 'three visible foreground shapes at (120,620), (560,120), (620,620)', tolerance: 'exact' });
}

const questions = { schema_version: 1, task_id: 'A19', path_base: 'output_dir', coordinate_origin: 'canvas top-left (0,0), x right, y down, pixels', questions: Q };
const answers = { schema_version: 1, task_id: 'A19', path_base: 'output_dir', answers: ANS };

const sceneData = {
  schema_version: 1, task_id: 'A19', path_base: 'output_dir',
  seed: SEED, algorithm: 'deterministic LCG shuffle of a balanced 64-item attribute pool; positions are row-major cells',
  grid: { size: [1600, 1600], cells: 8, cell_px: CELL, origin: 'top-left' },
  objects,
  distribution: {
    color_counts: Object.fromEntries(COLORS.map((c) => [c, count(objects, (o) => o.color === c)])),
    shape_counts: Object.fromEntries(SHAPES.map((s) => [s, count(objects, (o) => o.shape === s)])),
    size_counts: Object.fromEntries(SIZES.map((s) => [String(s), count(objects, (o) => o.size === s)])),
    color_shape_combinations_covered: [...combos].sort(),
    color_shape_combination_count: combos.size,
    per_row: [0, 1, 2, 3, 4, 5, 6, 7].map((r) => {
      const rowObjs = objects.filter((o) => o.row === r);
      return { row: r, colors: [...new Set(rowObjs.map((o) => o.color))], shapes: [...new Set(rowObjs.map((o) => o.shape))], color_count: new Set(rowObjs.map((o) => o.color)).size, shape_count: new Set(rowObjs.map((o) => o.shape)).size };
    }),
    checks: [
      { check: '4 colors x 16', passed: COLORS.every((c) => count(objects, (o) => o.color === c) === 16) },
      { check: '4 shapes x 16', passed: SHAPES.every((s) => count(objects, (o) => o.shape === s) === 16) },
      { check: 'all 16 color-shape combos', passed: combos.size === 16 },
      { check: 'each color and shape appears at 48/64/80', passed: sizeCover('color', COLORS) && sizeCover('shape', SHAPES) },
      { check: 'each row >=3 colors and >=3 shapes', passed: rowOk },
    ],
  },
};

writeFileSync(`${DIR}/questions-${version}.json`, JSON.stringify(questions, null, 2));
writeFileSync(`${DIR}/answers-${version}.json`, JSON.stringify(answers, null, 2));
writeFileSync(`${DIR}/scene-data-${version}.json`, JSON.stringify(sceneData, null, 2));
console.log(`wrote grid (${gridDsl.length} chars), occlusion A/B, questions(14), answers, scene-data`);
console.log('color counts', COLORS.map((c) => `${c}:${count(objects, (o) => o.color === c)}`).join(' '), 'shapes', SHAPES.map((s) => `${s}:${count(objects, (o) => o.shape === s)}`).join(' '));
console.log('rows ok', rowOk, 'combos', combos.size);
