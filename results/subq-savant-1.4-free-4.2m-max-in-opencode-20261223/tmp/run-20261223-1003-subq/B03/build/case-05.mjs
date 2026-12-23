// B03 case-05: concert ticket 1200x520 - ClipPath SVG d with notches
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-05';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle } = H;

const W = 1200, Hh = 520;
// ticket silhouette with half-circle notches at x=820 (top and bottom)
const path = 'M24 0 H796 A26 26 0 0 0 844 0 H1176 Q1200 0 1200 24 V496 Q1200 520 1176 520 H844 A26 26 0 0 0 796 520 H24 Q0 520 0 496 V24 Q0 0 24 0 Z';
const els = [];
els.push(rect(0, 0, W, Hh, '#0D1220'));
els.push(pos(`<ClipPath path="${path}" fillRule="NON_ZERO"><Container color="#141B2E"/></ClipPath>`, { left: 0, top: 0, width: W, height: Hh }));
// content
els.push(pos(txt('入场券 · ADMIT ONE', { fs: 16, color: '#D7FF3E', spacing: 4 }), { left: 52, top: 44 }));
els.push(pos(serif('SUBPHASE', { fs: 64, color: '#F4F2EC', style: 'BOLD' }), { left: 48, top: 78 }));
els.push(pos(txt('电子音乐节 · 滨海艺术仓', { fs: 22, color: '#8E8A99' }), { left: 52, top: 166 }));
els.push(pos(txt('2026.12.05 19:30', { fs: 30, color: '#F4F2EC' }), { left: 52, top: 232 }));
els.push(pos(txt('A 区 · 32 排 · 座位 18', { fs: 30, color: '#F4F2EC' }), { left: 52, top: 288 }));
els.push(pos(txt('入口 B · 提前 30 分钟进场', { fs: 22, color: '#8E8A99' }), { left: 52, top: 350 }));
els.push(pos(mono('SP-1205-032', { fs: 20, color: '#8E8A99' }), { left: 52, top: 430 }));
// stub
els.push(pos(txt('存根', { fs: 16, color: '#38E1FF', spacing: 3 }), { left: 880, top: 44 }));
els.push(pos(txt('A 区', { fs: 44, color: '#F4F2EC', style: 'BOLD' }), { left: 880, top: 84 }));
els.push(pos(txt('32 排 18 号', { fs: 24, color: '#F4F2EC' }), { left: 880, top: 146 }));
els.push(pos(txt('票价 ¥280', { fs: 22, color: '#8E8A99' }), { left: 880, top: 190 }));
// stub barcode
for (let i = 0; i < 24; i++) els.push(rect(880 + i * 10, 250, i % 3 === 0 ? 5 : 3, 120, '#F4F2EC'));
els.push(pos(mono('032 18 1205', { fs: 16, color: '#8E8A99' }), { left: 880, top: 384 }));
els.push(pos(txt('请保留至离场 · 虚构演出示例', { fs: 16, color: '#5C5A66' }), { left: 52, top: 474 }));

writeFileSync(`${DIR}/concert-ticket-${version}.snapshot`, wrap(W, Hh, els, { background: '#0D1220' }));
console.log('wrote concert ticket', version);
