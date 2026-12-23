// B03 case-03: independent zine cover 1000x1400 - duotone via ColorFiltered over a geometric collage
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-03';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle } = H;

const W = 1000, Hh = 1400;
const INK = '#1E1A16', PAPER = '#E8DFC8';

// collage drawn in cream/ink, then duotoned by ColorFiltered
const collage = [];
collage.push(rect(0, 0, W, 980, PAPER));
collage.push(circle(300, 330, 420, INK));
collage.push(circle(720, 250, 260, PAPER));
collage.push(pos(`<Transform matrix="rotate(-28deg)" alignment="CENTER"><Container width="900" height="46" color="${INK}"/></Transform>`, { left: 50, top: 640 }));
collage.push(pos(`<Transform matrix="rotate(-28deg)" alignment="CENTER"><Container width="900" height="16" color="${PAPER}"/></Transform>`, { left: 50, top: 676 }));
for (let i = 0; i < 12; i++) collage.push(circle(110 + i * 66, 820, 20, INK));
collage.push(rect(620, 430, 300, 300, INK));
collage.push(circle(770, 580, 180, PAPER));
collage.push(rect(0, 900, W, 80, INK));

const els = [];
els.push(rect(0, 0, W, Hh, PAPER));
els.push(pos(`<ColorFiltered color="#B4453A" blendMode="MULTIPLY"><SizedBox width="${W}" height="980"><Stack alignment="TOP_LEFT">${collage.join('')}</Stack></SizedBox></ColorFiltered>`, { left: 0, top: 0 }));
// masthead
els.push(pos(txt('NOISE / NOTE · 独立刊物', { fs: 22, color: '#F3EBD8', spacing: 3 }), { left: 56, top: 48 }));
els.push(pos(txt('第 04 期', { fs: 22, color: '#F3EBD8', align: 'right' }), { left: 800, top: 48, width: 144 }));
// big title
els.push(pos(serif('NOISE', { fs: 130, color: INK, style: 'BOLD' }), { left: 44, top: 990 }));
els.push(pos(serif('NOTE', { fs: 130, color: INK, style: 'BOLD' }), { left: 44, top: 1170 }));
// secondary
els.push(pos(txt('结构 · 本期主题', { fs: 30, color: '#2F6B4A' }), { left: 540, top: 1010 }));
els.push(pos(txt('从缝隙、节点与承重看日常之物。', { fs: 22, color: '#6E5F4E' }), { left: 540, top: 1054 }));
els.push(pos(txt('2026 冬 · 半年刊 · 68 页', { fs: 20, color: '#8A968B' }), { left: 540, top: 1092 }));
// barcode-ish footer
for (let i = 0; i < 26; i++) els.push(rect(540 + i * 9, 1360, 4, 34, '#2B2118'));
els.push(pos(mono('ISSN 0000-0000', { fs: 18, color: '#6E5F4E' }), { left: 800, top: 1366 }));

writeFileSync(`${DIR}/zine-cover-${version}.snapshot`, wrap(W, Hh, els, { background: PAPER }));
console.log('wrote zine cover', version);
