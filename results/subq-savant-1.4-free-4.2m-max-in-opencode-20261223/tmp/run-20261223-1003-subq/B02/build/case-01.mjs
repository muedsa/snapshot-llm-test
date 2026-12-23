// B02 case-01: repair-day poster 1080x1620
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, badge, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B02/build/case-01';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle, stitch } = H;

const W = 1080, Hh = 1620;
const els = [];
els.push(rect(0, 0, W, Hh, T.paper));
// top green block
els.push(rect(0, 0, W, 500, T.green));
els.push(...badge(H, 900, 120, 104));
els.push(pos(serif('回春修理铺', { fs: 66, color: T.paper, style: 'BOLD' }), { left: 72, top: 84 }));
els.push(pos(txt('SECOND SPRING REPAIR CAFE', { fs: 24, color: T.cream, spacing: 5 }), { left: 76, top: 176 }));
els.push(pos(txt('临川市江岸社区 · 江岸路 18 号', { fs: 26, color: '#CFE3D2' }), { left: 76, top: 218 }));
els.push(...stitch(76, 300, 620, T.orange, true, 12, 10, 4));
els.push(pos(serif('修复日', { fs: 92, color: T.cream, style: 'BOLD' }), { left: 72, top: 336 }));
els.push(pos(txt('REPAIR DAY · 无需报名 · 免费', { fs: 28, color: '#CFE3D2', spacing: 2 }), { left: 76, top: 462 }));
// date block
els.push(pos(txt('11.15', { fs: 210, color: T.ink, style: 'BOLD' }), { left: 66, top: 545 }));
els.push(pos(txt('周日 10:00–16:00', { fs: 40, color: T.green, style: 'BOLD' }), { left: 76, top: 822 }));
// orange action block
els.push(rect(72, 880, 936, 250, T.orange));
els.push(pos(serif('带什么来？', { fs: 40, color: T.cream, style: 'BOLD' }), { left: 104, top: 904 }));
els.push(pos(txt('小家电 · 衣物缝补 · 木器 · 自行车 · 玩具', { fs: 30, color: T.cream }), { left: 104, top: 970 }));
els.push(pos(txt('能修就修，修不好给建议；配件成本另计。', { fs: 26, color: '#FFE7CF' }), { left: 104, top: 1018 }));
els.push(pos(txt('家电请先断电并说明故障。', { fs: 26, color: '#FFE7CF' }), { left: 104, top: 1056 }));
// bottom info
els.push(...stitch(72, 1210, 400, T.green, true, 12, 8, 3));
els.push(pos(txt('免费参加 · 欢迎带邻居', { fs: 32, color: T.ink, style: 'BOLD' }), { left: 72, top: 1250 }));
els.push(pos(txt('志愿者招募：会修一点就够，现场有师傅带。', { fs: 26, color: T.muted }), { left: 72, top: 1310 }));
els.push(pos(txt('secondspring.example.org', { fs: 26, color: T.green, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' }), { left: 72, top: 1380 }));
els.push(pos(txt('虚构机构与活动 · 海报示例', { fs: 20, color: T.faint }), { left: 72, top: 1440 }));

writeFileSync(`${DIR}/event-poster-${version}.snapshot`, wrap(W, Hh, els));
console.log('wrote event poster', version);
