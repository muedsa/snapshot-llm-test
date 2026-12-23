// B03 case-07: Japanese-kana flashcards 1000x700 - geometric icons instead of the Emoji tag (inline-image only)
import { writeFileSync, mkdirSync } from 'node:fs';
import { makeHelpers, wrap, T } from './lib-b02.mjs';

const version = process.argv[2] || 'v1';
const DIR = 'tmp/run-20261223-1003-subq/B03/build/case-07';
mkdirSync(DIR, { recursive: true });
const H = makeHelpers(T);
const { pos, txt, serif, mono, rect, circle } = H;

const W = 1000, Hh = 700;
const els = [];
els.push(rect(0, 0, W, Hh, '#F4F0E6'));
els.push(pos(txt('假名抽认卡 · 第 1 组', { fs: 20, color: T.muted, spacing: 2 }), { left: 40, top: 34 }));
els.push(pos(txt('N5 · 基础', { fs: 20, color: T.faint, align: 'right' }), { left: 760, top: 34, width: 200 }));

const card = (x, kana, romaji, word, meaning, icon) => {
  const y = 90, w = 440, h = 520;
  els.push(rect(x, y, w, h, '#FFFFFF', `border="1 #D9D2C2" borderRadius="16"`));
  els.push(rect(x, y, w, 6, '#2F6B4A', 'borderRadius="3"'));
  els.push(pos(serif(kana, { fs: 150, style: 'BOLD' }), { left: x + 24, top: y + 26 }));
  els.push(pos(mono(romaji, { fs: 30, color: T.muted }), { left: x + 30, top: y + 232 }));
  // icon area
  if (icon === 'rain') {
    els.push(pos(`<ClipPath path="M50 4 C 30 34, 8 58, 8 74 A 42 42 0 1 0 92 74 C 92 58, 70 34, 50 4 Z" viewBox="0 0 100 110" fit="CONTAIN"><Container color="#8FC3E8"/></ClipPath>`, { left: x + 170, top: y + 238, width: 100, height: 110 }));
    for (let i = 0; i < 3; i++) els.push(rect(x + 160 + i * 46, y + 352, 5, 26, '#5B9BD0', 'borderRadius="2"'));
  } else {
    // paw: 4 toes + pad
    els.push(circle(x + 190, y + 282, 26, '#D9A066'));
    els.push(circle(x + 226, y + 272, 26, '#D9A066'));
    els.push(circle(x + 262, y + 282, 26, '#D9A066'));
    els.push(circle(x + 210, y + 322, 32, '#D9A066'));
    els.push(circle(x + 244, y + 322, 32, '#D9A066'));
    els.push(circle(x + 227, y + 348, 52, '#D9A066'));
  }
  els.push(pos(txt(word, { fs: 40, style: 'BOLD' }), { left: x + 30, top: y + 404 }));
  els.push(pos(txt(meaning, { fs: 22, color: T.muted }), { left: x + 30, top: y + 460 }));
  els.push(pos(txt('读音 + 例词 + 释义', { fs: 16, color: T.faint, align: 'right' }), { left: x + 260, top: y + 464, width: 150 }));
};
card(40, 'あ', 'a', 'あめ', '雨', 'rain');
card(520, 'い', 'i', 'いぬ', '犬', 'dog');
els.push(pos(txt('翻面记忆：先看假名，再看例词。', { fs: 18, color: T.muted }), { left: 40, top: 640 }));
els.push(pos(txt('示例卡 · 非教材', { fs: 16, color: T.faint, align: 'right' }), { left: 760, top: 644, width: 200 }));

writeFileSync(`${DIR}/language-flashcards-${version}.snapshot`, wrap(W, Hh, els, { background: '#F4F0E6' }));
console.log('wrote language flashcards', version);
