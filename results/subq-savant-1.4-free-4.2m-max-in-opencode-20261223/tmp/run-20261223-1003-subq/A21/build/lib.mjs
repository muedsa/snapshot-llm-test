// Shared helpers for the A21 rounds (brand mark, DSL builders, layout checks)
export function makeHelpers(C) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pos = (children, a) => {
    const attrs = Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ');
    return `<Positioned ${attrs}>${children}</Positioned>`;
  };
  const txt = (s, { fs, color = C.ink, family = 'Inter, Noto Sans CJK SC', style = null, spacing = null, align = null, lines = null }) => {
    const a = [`fontSize="${fs}"`, `color="${color}"`, `fontFamily="${family}"`];
    if (style) a.push(`fontStyle="${style}"`);
    if (spacing != null) a.push(`letterSpacing="${spacing}"`);
    if (align) a.push(`textAlign="${align}"`);
    if (lines) a.push(`maxLines="${lines}"`);
    return `<Text ${a.join(' ')}>${esc(s)}</Text>`;
  };
  const rect = (x, y, w, h, color, extra = '') => pos(`<Container color="${color}" ${extra}/>`, { left: x, top: y, width: w, height: h });
  const circle = (cx, cy, d, color, extra = '') => rect(cx - d / 2, cy - d / 2, d, d, color, `borderRadius="${d / 2}" ${extra}`);
  return { esc, pos, txt, rect, circle };
}

// 5-component mark: outer ring + three light lobes (120 deg) + core
export function brandMark(rect, circle, cx, cy, S) {
  const els = [];
  els.push(circle(cx, cy, 1.0 * S, 'transparent', `border="2 #F5A62359"`));
  const lobe = 0.56 * S;
  const orbit = 0.17 * S;
  for (let k = 0; k < 3; k++) {
    const ang = (-90 + k * 120) * Math.PI / 180;
    els.push(circle(cx + Math.cos(ang) * orbit, cy + Math.sin(ang) * orbit, lobe, '#F5A62373'));
  }
  els.push(circle(cx, cy, 0.10 * S, '#FFF6E8'));
  return els;
}

export function buildPoster(p, C, helpers, opts = {}) {
  const { pos, txt, rect, circle } = helpers;
  const FAME = { display: 'Noto Serif CJK SC', sans: 'Inter, Noto Sans CJK SC' };
  const els = [];
  els.push(rect(0, 0, p.width, p.height, C.background));
  for (const [cx, cy, d] of p.decor) els.push(circle(cx, cy, d, C.backgroundDecor));
  els.push(...brandMark(rect, circle, p.mark.cx, p.mark.cy, p.mark.S));
  for (const [x, y, w, h] of p.rules) els.push(rect(x, y, w, h, h === 2 ? C.primary : C.line));
  for (const e of p.entries) {
    if (opts.omitText) continue;
    els.push(pos(txt(e.text, { fs: e.fs, color: e.color, family: FAME[e.family], style: e.style || null, spacing: e.spacing ?? null, align: e.align || null, lines: e.lines }), { left: e.x, top: e.y, width: e.w }));
  }
  const dsl = `<Snapshot type="png" background="${C.background}">\n  <SizedBox width="${p.width}" height="${p.height}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
  const frameH = (e) => Math.round(e.fs * 1.3 * (e.lines || 1));
  const frames = p.entries.map((e) => ({ id: e.id, text: e.text, box: [e.x, e.y, e.x + e.w, e.y + frameH(e)], fontSize: e.fs, lines: e.lines || 1, family: FAME[e.family], color: e.color, align: e.align || 'left' }));
  return { dsl, frames };
}

export function checksFor(p, frames, margin = 64) {
  const inter = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const collisions = [];
  for (let i = 0; i < frames.length; i++) for (let j = i + 1; j < frames.length; j++) {
    if (inter(frames[i].box, frames[j].box)) collisions.push([frames[i].id, frames[j].id]);
  }
  const outOfBounds = frames.filter((f) => f.box[0] < margin || f.box[1] < margin || f.box[2] > p.width - margin || f.box[3] > p.height - margin).map((f) => f.id);
  return { collisions, outOfBounds };
}
