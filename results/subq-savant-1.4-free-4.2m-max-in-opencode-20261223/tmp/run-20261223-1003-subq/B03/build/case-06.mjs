// B03 case-06: weather glass widget 800x800 - BackdropFilter over a gradient sky
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-06';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle } = H;

const W = 800, Hh = 800;
const els = [];
// sky
els.push(pos(`<Container width="800" height="800" gradientType="linear" gradientBegin="0 -1" gradientEnd="0 1" gradientColors="#1B2A52,#3C5A8C,#E8A25A" gradientStops="0 0.55 1"/>`, { left: 0, top: 0 }));
// sun low
els.push(circle(620, 470, 160, '#F5C36BAA'));
// clouds
[[200, 200, 120], [260, 190, 90], [140, 210, 80], [520, 140, 110], [580, 130, 80]].forEach(([x, y, d]) => els.push(circle(x, y, d, '#FFFFFF22')));
// glass panel
els.push(pos(`<ClipRRect borderRadius="28"><BackdropFilter sigmaX="18" sigmaY="18"><Container width="640" height="320" color="#FFFFFF26"/></BackdropFilter></ClipRRect>`, { left: 80, top: 420, width: 640, height: 320 }));
els.push(rect(80, 420, 640, 320, 'transparent', `border="1 #FFFFFF40" borderRadius="28"`));
// content over the glass
els.push(pos(txt('临川', { fs: 26, color: '#FFFFFF', style: 'BOLD' }), { left: 112, top: 448 }));
els.push(pos(txt('11 月 15 日 · 18:42', { fs: 17, color: '#FFFFFFB0' }), { left: 112, top: 484 }));
els.push(pos(txt('22°', { fs: 160, color: '#FFFFFF', style: 'BOLD' }), { left: 104, top: 508 }));
els.push(pos(txt('多云', { fs: 30, color: '#FFFFFF', style: 'BOLD' }), { left: 420, top: 540 }));
els.push(pos(txt('湿度 62% · 微风 2 级', { fs: 20, color: '#FFFFFFB0' }), { left: 420, top: 586 }));
els.push(pos(txt('傍晚转凉，带件外套。', { fs: 20, color: '#FFFFFFB0' }), { left: 420, top: 620 }));
els.push(pos(txt('玻璃面板：BackdropFilter 18px 模糊', { fs: 16, color: '#FFFFFF80' }), { left: 112, top: 706 }));
els.push(pos(txt('示例天气 · 非实时数据', { fs: 16, color: '#FFFFFF70', align: 'right' }), { left: 480, top: 706, width: 208 }));

writeFileSync(`${DIR}/weather-glass-${version}.snapshot`, wrap(W, Hh, els, { background: '#1B2A52' }));
console.log('wrote weather glass', version);
