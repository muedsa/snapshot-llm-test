// B01 case-02: SUBPHASE electronic music festival poster 1080x1620 (fictional festival & artists)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, frameCheck } from './lib.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B01/build/case-02';
mkdirSync(DIR, { recursive: true });

const C = { bg: '#0A0A0F', ink: '#F4F2EC', muted: '#8E8A99', lime: '#D7FF3E', magenta: '#FF3D81', cyan: '#38E1FF', panel: '#141420', border: '#26263A' };
const H = makeHelpers(C);
const { pos, txt, rect, circle } = H;
const W = 1080, Hh = 1620, X = 70;

const days = [
  { n: '01', date: '12.04', dow: '周五', color: C.magenta, artists: ['LUME', 'Kaito Mori', 'NOXA', 'Seo Yeon', 'Halcyon', 'Rin Oka'] },
  { n: '02', date: '12.05', dow: '周六', color: C.lime, artists: ['PALEBLOOM', 'Ana Vela', 'KIRA', 'Tomoko Ishii', 'VANTA', 'Luo Wei'] },
  { n: '03', date: '12.06', dow: '周日', color: C.cyan, artists: ['NEON SUTRA', 'Mira Sol', 'ZC//', 'Hanae', 'Quiet Kid', 'Juno Park'] },
];
const allArtists = days.flatMap((d) => d.artists);

const els = [];
els.push(rect(0, 0, W, Hh, C.bg));
// faint concentric rings top right
for (let k = 0; k < 4; k++) els.push(circle(980, 170, 260 + k * 90, 'transparent', `border="1 #FFFFFF0A"`));
// masthead
els.push(pos(txt('SUBPHASE', { fs: 160, style: 'BOLD', spacing: -4 }), { left: 62, top: 52 }));
els.push(pos(txt('电子音乐节 · 三日 · 18 组艺人', { fs: 30, color: C.muted }), { left: X, top: 264 }));
els.push(pos(txt('2026.12.04-06', { fs: 40, style: 'BOLD', color: C.lime }), { left: X, top: 312 }));
els.push(pos(txt('滨海艺术仓 · 3 号馆外场', { fs: 40, style: 'BOLD' }), { left: 430, top: 312 }));
els.push(rect(X, 380, 940, 2, C.ink));

// day bands
const bandY0 = 420, bandH = 250, bandGap = 22;
days.forEach((d, di) => {
  const y = bandY0 + di * (bandH + bandGap);
  els.push(rect(X, y, 940, bandH, C.panel, `border="1 ${C.border}" borderRadius="12"`));
  els.push(rect(X, y, 8, bandH, d.color, 'borderRadius="4"'));
  els.push(pos(txt(`DAY ${d.n}`, { fs: 44, style: 'BOLD', color: d.color }), { left: X + 26, top: y + 14 }));
  els.push(pos(txt(`${d.date} · ${d.dow}`, { fs: 28, color: C.muted }), { left: X + 26 + 170, top: y + 26 }));
  els.push(rect(X + 26, y + 72, 888, 1, C.border));
  d.artists.forEach((a, ai) => {
    const col = ai % 3, row = Math.floor(ai / 3);
    const ax = X + 26 + col * 300, ay = y + 92 + row * 68;
    els.push(pos(txt(a, { fs: ai === 0 ? 40 : 34, style: ai === 0 ? 'BOLD' : null, color: ai === 0 ? C.ink : '#D8D4E0' }), { left: ax, top: ay }));
    if (ai === 0) els.push(rect(ax, ay + 52, 120, 3, d.color));
  });
});

// ticket panel
const ty = bandY0 + 3 * (bandH + bandGap) + 8;
els.push(rect(X, ty, 940, 150, C.bg, `border="2 ${C.lime}" borderRadius="12"`));
els.push(pos(txt('三日通票', { fs: 28, color: C.muted }), { left: X + 26, top: ty + 18 }));
els.push(pos(txt('¥680', { fs: 56, style: 'BOLD', color: C.lime }), { left: X + 26, top: ty + 58 }));
els.push(pos(txt('单日票', { fs: 28, color: C.muted }), { left: X + 340, top: ty + 18 }));
els.push(pos(txt('¥280', { fs: 56, style: 'BOLD' }), { left: X + 340, top: ty + 58 }));
els.push(pos(txt('三日通票含全部舞台', { fs: 26, color: C.muted }), { left: X + 620, top: ty + 30 }));
els.push(pos(txt('subphase.example.org', { fs: 34, style: 'BOLD', color: C.cyan }), { left: X, top: ty + 190 }));
els.push(pos(txt('阵容为虚构示例 · 海报设计 SUBPHASE 视觉组', { fs: 20, color: C.muted }), { left: X, top: ty + 240 }));

const dsl = wrap(W, Hh, els, { background: C.bg });
writeFileSync(`${DIR}/festival-poster-${version}.snapshot`, dsl);
const chk = frameCheck([{ id: 'masthead', box: [62, 52, 62 + 168 * 4.4, 52 + 168] }], [W, Hh]);
console.log('wrote festival poster', version, '| artists', allArtists.length, 'unique', new Set(allArtists).size, '| day counts', days.map((d) => d.artists.length).join('/'));
