// Shared B02 brand library: 回春修理铺 / Second Spring.
export const T = {
  paper: '#F2EBDD', paper2: '#E9E0CE', ink: '#20302A', muted: '#5C6B5F', faint: '#8A968B',
  green: '#2F6B4A', greenDeep: '#1D4630', orange: '#D9772F', yellow: '#E8B84B', red: '#B4453A',
  cream: '#FBF6EA', line: '#CFC3AA', dark: '#16241C',
};

export function makeHelpers(C) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const pos = (children, a) => `<Positioned ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}>${children}</Positioned>`;
  const txt = (s, { fs, color = C.ink, family = 'Inter, Noto Sans CJK SC', style = null, spacing = null, align = null, lines = null }) => {
    const a = [`fontSize="${fs}"`, `color="${color}"`, `fontFamily="${family}"`];
    if (style) a.push(`fontStyle="${style}"`);
    if (spacing != null) a.push(`letterSpacing="${spacing}"`);
    if (align) a.push(`textAlign="${align}"`);
    if (lines) a.push(`maxLines="${lines}"`);
    return `<Text ${a.join(' ')}>${esc(s)}</Text>`;
  };
  const serif = (s, o) => txt(s, { ...o, family: 'Noto Serif CJK SC' });
  const mono = (s, o) => txt(s, { ...o, family: 'DejaVu Sans Mono, Noto Sans Mono CJK SC' });
  const rect = (x, y, w, h, color, extra = '') => pos(`<Container color="${color}" ${extra}/>`, { left: x, top: y, width: w, height: h });
  const circle = (cx, cy, d, color, extra = '') => rect(cx - d / 2, cy - d / 2, d, d, color, `borderRadius="${d / 2}" ${extra}`);
  // dashed stitch line, horizontal or vertical
  const stitch = (x, y, len, color = C.orange, horizontal = true, dash = 10, gap = 8, th = 3) => {
    const out = [];
    for (let d = 0; d < len; d += dash + gap) {
      const l = Math.min(dash, len - d);
      out.push(horizontal ? rect(x + d, y, l, th, color, 'borderRadius="1.5"') : rect(x, y + d, th, l, color, 'borderRadius="1.5"'));
    }
    return out;
  };
  return { esc, pos, txt, serif, mono, rect, circle, stitch };
}

export function wrap(w, h, els, { background = T.paper } = {}) {
  const bg = background ? ` background="${background}"` : '';
  return `<Snapshot type="png"${bg}>\n  <SizedBox width="${w}" height="${h}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
}

// circular badge with the 回春 monogram and a stitched ring
export function badge(H, cx, cy, d, { fg = T.paper, bg = T.green, ring = T.orange } = {}) {
  const { circle, pos, txt } = H;
  return [
    circle(cx, cy, d, bg),
    circle(cx, cy, d + 14, 'transparent', `border="2 ${ring}"`),
    pos(txt('回春', { fs: Math.round(d * 0.32), color: fg, style: 'BOLD', family: 'Noto Serif CJK SC', align: 'center' }), { left: cx - d / 2, top: cy - d * 0.22, width: d }),
  ];
}
