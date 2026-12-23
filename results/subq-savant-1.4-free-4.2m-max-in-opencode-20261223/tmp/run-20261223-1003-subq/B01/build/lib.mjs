// Shared B01 DSL helpers.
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
  const rect = (x, y, w, h, color, extra = '') => pos(`<Container color="${color}" ${extra}/>`, { left: x, top: y, width: w, height: h });
  const circle = (cx, cy, d, color, extra = '') => rect(cx - d / 2, cy - d / 2, d, d, color, `borderRadius="${d / 2}" ${extra}`);
  return { esc, pos, txt, rect, circle };
}

export function wrap(w, h, els, { background = null } = {}) {
  const bg = background ? ` background="${background}"` : '';
  return `<Snapshot type="png"${bg}>\n  <SizedBox width="${w}" height="${h}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`;
}

export function frameCheck(frames, canvas, margin = 0) {
  const inter = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const collisions = [];
  for (let i = 0; i < frames.length; i++) for (let j = i + 1; j < frames.length; j++) if (inter(frames[i].box, frames[j].box)) collisions.push([frames[i].id, frames[j].id]);
  const outOfBounds = frames.filter((f) => f.box[0] < margin || f.box[1] < margin || f.box[2] > canvas[0] - margin || f.box[3] > canvas[1] - margin).map((f) => f.id);
  return { collisions, outOfBounds };
}
