// Shared helpers and phone chrome for the Pillight screens.
import { makeHelpers } from './lib.mjs';
import { T } from './b05-data.mjs';

export const H = makeHelpers(T);

// 390x844 phone chrome. content is drawn between y=96 and y=760.
export function phone({ w = 390, h = 844, title = null, subtitle = null, tabs = ['今天', '历史', '家人', '设置'], active = 0 } = {}) {
  const { pos, txt, rect, circle } = H;
  const els = [rect(0, 0, w, h, T.paper)];
  // status bar
  els.push(pos(txt('8:42', { fs: 16, style: 'BOLD' }), { left: 24, top: 16 }));
  [4, 7, 10].forEach((bh, i) => els.push(rect(300 + i * 8, 28 - bh, 5, bh, T.ink, 'borderRadius="1"')));
  els.push(rect(332, 20, 22, 11, 'transparent', `border="1.5 ${T.ink}" borderRadius="3"`));
  els.push(rect(334, 22, 14, 7, T.ink, 'borderRadius="1"'));
  els.push(rect(355, 23, 2, 5, T.ink));
  // header
  if (title) els.push(pos(txt(title, { fs: 30, style: 'BOLD' }), { left: 24, top: 56 }));
  if (subtitle) els.push(pos(txt(subtitle, { fs: 16, color: T.muted }), { left: 24, top: 98 }));
  // tab bar
  const tabY = h - 78;
  els.push(rect(0, tabY, w, 1, T.line));
  tabs.forEach((label, i) => {
    const cx = (w / tabs.length) * (i + 0.5);
    const on = i === active;
    els.push(circle(cx, tabY + 20, 8, on ? T.green : T.faint));
    els.push(pos(txt(label, { fs: 16, color: on ? T.green : T.muted, align: 'center' }), { left: cx - 40, top: tabY + 32, width: 80 }));
  });
  els.push(rect(w / 2 - 40, h - 22, 80, 5, T.ink, 'borderRadius="2.5"'));
  return els;
}

// simple pill capsule icon
export function pill(cx, cy, len = 34, thick = 16, c1 = '#E8A23A', c2 = '#FBF7EF') {
  const { pos, rect, circle } = H;
  const out = [];
  out.push(pos(`<Transform matrix="rotate(-24deg)" alignment="CENTER"><Container width="${len}" height="${thick}" color="${c1}" borderRadius="${thick / 2}"/></Transform>`, { left: cx - len / 2, top: cy - thick / 2 }));
  out.push(pos(`<Transform matrix="rotate(-24deg)" alignment="CENTER"><Container width="${len / 2}" height="${thick}" color="${c2}" borderRadius="${thick / 2}"/></Transform>`, { left: cx, top: cy - thick / 2 }));
  return out;
}
