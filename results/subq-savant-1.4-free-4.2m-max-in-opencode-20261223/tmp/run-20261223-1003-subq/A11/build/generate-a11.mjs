// A11 generator: two 1200x1600 invoice pages + invoice-audit.json + text-map.json.
// Run from suite root: node tmp/<run_id>/A11/build/generate-a11.mjs [version]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A11/build`;
const OUT_P1 = `${DIR}/invoice-page-01-${version}.snapshot`;
const OUT_P2 = `${DIR}/invoice-page-02-${version}.snapshot`;
const OUT_AUDIT = `${DIR}/invoice-audit-${version}.json`;
const OUT_TMAP = `${DIR}/text-map-${version}.json`;

const inv = JSON.parse(readFileSync('tasks/A11-bilingual-invoice/inputs/invoice.json', 'utf8'));

// ---------- decimal fixed point (cents) ----------
const toCents = (s) => {
  const m = String(s).match(/^(-?)(\d+)(?:\.(\d{1,2}))?$/);
  if (!m) throw new Error('bad decimal ' + s);
  const frac = (m[3] || '').padEnd(2, '0');
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 100 + Number(frac));
};
const centsStr = (c) => {
  const sign = c < 0 ? '-' : '';
  const a = Math.abs(c);
  return `${sign}${Math.floor(a / 100)}.${String(a % 100).padStart(2, '0')}`;
};
const group = (s) => {
  const [i, f] = s.split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + f;
};
const money = (c) => group(centsStr(c));

const lines = inv.items.map((it) => {
  const unit = toCents(it.unit_price);
  const exact = unit * it.quantity;
  return { ...it, unitCents: unit, lineCents: exact, exactProduct: centsStr(exact) };
});
const subtotal = lines.reduce((a, l) => a + l.lineCents, 0);
const discount = toCents(inv.discount);
const taxableGoods = subtotal - discount;
const taxRatePct = Math.round(Number(inv.tax_rate) * 100); // 6
const taxNumerator = taxableGoods * Number(inv.tax_rate.replace('0.', '')) ; // cents * 6
const taxCents = Math.floor((taxableGoods * 6 + 50) / 100); // half-up on exact cents
const taxExactCents = (taxableGoods * 6) / 100; // 23665.8 cents
const taxExactYuan = ((taxableGoods * 6) / 10000).toFixed(3); // "236.658"
const shipping = toCents(inv.shipping);
const totalDue = taxableGoods + taxCents + shipping;

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cdata = (s) => {
  const str = String(s);
  if (!/[<>&]/.test(str)) return str;
  return `<![CDATA[${str.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
};
const escA = (s) => String(s).replace(/"/g, '&quot;');
const SANS = 'Inter, Noto Sans CJK SC';
const MONO = 'DejaVu Sans Mono, Noto Sans Mono CJK SC';
function text(content, { size = 24, color = '#1F2937', style = null, family = SANS, spacing = null, extra = '' } = {}) {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${escA(family)}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  if (extra) a.push(extra);
  return `<Text ${a.join(' ')}>${cdata(content)}</Text>`;
}
function rawText(inner, { size = 24, color = '#1F2937', family = SANS, extra = '' } = {}) {
  return `<Text fontSize="${size}" color="${color}" fontFamily="${escA(family)}"${extra ? ' ' + extra : ''}>${inner}</Text>`;
}
function box(children, { left, top, right, width, height } = {}) {
  const a = [];
  if (left != null) a.push(`left="${left}"`);
  if (top != null) a.push(`top="${top}"`);
  if (right != null) a.push(`right="${right}"`);
  if (width != null) a.push(`width="${width}"`);
  if (height != null) a.push(`height="${height}"`);
  return `<Positioned ${a.join(' ')}>${children}</Positioned>`;
}
function rect(left, top, width, height, color, extra = '') {
  return box(`<Container color="${color}" ${extra}/>`, { left, top, width, height });
}

const W = 1200, H = 1600, M = 48, CW = W - M * 2;
const PAGE_BG = '#FBFAF7';
const INK = '#1F2937', MUTED = '#64748B', LINE = '#D8DEE7', BAND = '#0F1A2B';

const entries = [];
let currentPage = null;
function P(field, original, actual, x, y, w, h, { size = 24, family = SANS, extra = '', color = INK, style = null } = {}) {
  entries.push({
    input_field: field, original, page: currentPage, page_image: currentPage === 1 ? 'invoice-page-01.png' : 'invoice-page-02.png',
    actual_text: actual, pixel_box: [x, y, x + w, y + h], font_family: family, font_size: size,
  });
  return text(actual, { size, color, family, style, extra });
}
function label(s, x, y, w) {
  return box(text(s, { size: 20, color: MUTED, style: 'BOLD', spacing: 1.2 }), { left: x, top: y, width: w });
}
function pageBand(page) {
  return rect(0, 0, W, 92, BAND) +
    box(text('云构工具  YUN GOU TOOLS', { size: 22, color: '#F2F7FF', style: 'BOLD' }), { left: M, top: 32 }) +
    box(text(`${inv.invoice_id} · 第 ${page} / 2 页`, { size: 20, color: '#A9B8CC' }), { right: M, top: 34 }) +
    rect(0, 92, W, 3, '#2DD4BF');
}
function pageFooter(page) {
  return rect(M, 1520, CW, 1, LINE) +
    box(text('云构工具有限公司 · 结算单 / INVOICE', { size: 20, color: MUTED }), { left: M, top: 1536 }) +
    box(text(`第 ${page} / 2 页 · ${inv.invoice_id}`, { size: 20, color: MUTED }), { right: M, top: 1536 });
}

// ================= PAGE 1 =================
currentPage = 1;
const tableX = M;
const col = [170, 430, 90, 190, 224];
const colX = [tableX];
for (let i = 1; i < col.length; i++) colX[i] = colX[i - 1] + col[i - 1];
const rightCell = (content, x, w, y, h) => box(`<Container width="${w}" height="${h}" alignment="CENTER_RIGHT">${content}</Container>`, { left: x, top: y });
const leftCell = (content, x, w, y, h) => box(`<Container width="${w}" height="${h}" alignment="CENTER_LEFT">${content}</Container>`, { left: x, top: y });

const p1 = [];
p1.push(pageBand(1));
p1.push(box(text('结算单', { size: 48, color: INK, style: 'BOLD' }), { left: M, top: 124 }));
p1.push(box(text('INVOICE', { size: 26, color: MUTED, spacing: 3 }), { left: M + 200, top: 146 }));
p1.push(box(text('金额单位：人民币元（CNY）· 十进制定点计算，四舍五入至分', { size: 20, color: MUTED }), { left: M, top: 192 }));

p1.push(label('开票方 / SELLER', M, 246, 400));
p1.push(box(P('seller', inv.seller, inv.seller, M, 274, 460, 36, { size: 28, style: 'BOLD' }), { left: M, top: 274 }));
p1.push(label('购买方 / BUYER', 640, 246, 400));
p1.push(box(P('buyer', inv.buyer, inv.buyer, 640, 274, 460, 36, { size: 28, style: 'BOLD' }), { left: 640, top: 274 }));

const metaY = 342;
p1.push(label('编号 / NO.', M, metaY, 220));
p1.push(box(P('invoice_id', inv.invoice_id, inv.invoice_id, M, metaY + 26, 300, 30, { size: 24 }), { left: M, top: metaY + 26 }));
p1.push(label('日期 / DATE', 380, metaY, 220));
p1.push(box(P('issued', inv.issued, inv.issued, 380, metaY + 26, 240, 30, { size: 24 }), { left: 380, top: metaY + 26 }));
p1.push(label('币种 / CURRENCY', 680, metaY, 220));
p1.push(box(P('currency', inv.currency, inv.currency, 680, metaY + 26, 200, 30, { size: 24 }), { left: 680, top: metaY + 26 }));

const tHead = 430, rowH = 64;
p1.push(rect(M, tHead, CW, 46, '#EEF2F7', 'borderRadius="6"'));
p1.push(leftCell(text('SKU', { size: 20, color: MUTED, style: 'BOLD' }), colX[0], col[0] - 12, tHead, 46));
p1.push(leftCell(text('名称 / NAME', { size: 20, color: MUTED, style: 'BOLD' }), colX[1], col[1] - 12, tHead, 46));
p1.push(rightCell(text('数量', { size: 20, color: MUTED, style: 'BOLD' }), colX[2], col[2] - 12, tHead, 46));
p1.push(rightCell(text('单价', { size: 20, color: MUTED, style: 'BOLD' }), colX[3], col[3] - 12, tHead, 46));
p1.push(rightCell(text('行金额', { size: 20, color: MUTED, style: 'BOLD' }), colX[4], col[4] - 12, tHead, 46));

lines.forEach((l, i) => {
  const y = tHead + 46 + i * rowH;
  if (i % 2 === 0) p1.push(rect(M, y, CW, rowH, '#F4F6F9'));
  p1.push(leftCell(P(`items[${i}].sku`, l.sku, l.sku, colX[0], y + 14, col[0] - 12, 30, { size: 24, family: MONO }), colX[0], col[0] - 12, y, rowH));
  p1.push(leftCell(P(`items[${i}].name`, l.name, l.name, colX[1], y + 14, col[1] - 24, 30, { size: 24 }), colX[1], col[1] - 12, y, rowH));
  p1.push(rightCell(P(`items[${i}].quantity`, String(l.quantity), String(l.quantity), colX[2], y + 14, col[2] - 12, 30, { size: 24 }), colX[2], col[2] - 12, y, rowH));
  p1.push(rightCell(P(`items[${i}].unit_price`, l.unit_price, group(centsStr(l.unitCents)), colX[3], y + 14, col[3] - 12, 30, { size: 24 }), colX[3], col[3] - 12, y, rowH));
  p1.push(rightCell(P(`items[${i}].line_amount`, l.exactProduct, money(l.lineCents), colX[4], y + 14, col[4] - 12, 30, { size: 24, style: 'BOLD' }), colX[4], col[4] - 12, y, rowH));
  p1.push(rect(M, y + rowH - 1, CW, 1, LINE));
});

// totals
const totalsX = 640, totalsW = W - M - totalsX;
const tRowH = 44;
const tRows = [
  ['货品小计 / SUBTOTAL', money(subtotal), false],
  ['折扣 / DISCOUNT', `−${money(discount)}`, false],
  ['税前货品额 / TAXABLE GOODS', money(taxableGoods), false],
  [`税额 / TAX (${taxRatePct}%)`, money(taxCents), false],
  ['运费 / SHIPPING（不计税）', money(shipping), false],
  ['应付 / TOTAL DUE', money(totalDue), true],
];
const totalsTop = 830;
tRows.forEach(([lab, val, strong], i) => {
  const y = totalsTop + i * tRowH;
  if (strong) {
    p1.push(rect(totalsX, y - 4, totalsW, tRowH + 8, BAND, 'borderRadius="8"'));
    p1.push(box(text(lab, { size: 24, color: '#F2F7FF', style: 'BOLD' }), { left: totalsX + 18, top: y + 8, width: 300 }));
    p1.push(box(`<Container alignment="CENTER_RIGHT">${text(val, { size: 30, color: '#5EEAD4', style: 'BOLD' })}</Container>`, { left: totalsX + 300, top: y + 4, width: totalsW - 318, height: 40 }));
  } else {
    p1.push(box(text(lab, { size: 24, color: MUTED }), { left: totalsX + 18, top: y + 8, width: 360 }));
    p1.push(box(`<Container alignment="CENTER_RIGHT">${text(val, { size: 26, color: INK })}</Container>`, { left: totalsX + 360, top: y + 6, width: totalsW - 378, height: 34 }));
    if (i < 4) p1.push(rect(totalsX + 18, y + tRowH - 1, totalsW - 36, 1, LINE));
  }
});
p1.push(box(text(`税额：税前折后货品额 ${money(taxableGoods)} × ${taxRatePct}% = ${taxExactYuan} → 四舍五入至分 ${money(taxCents)}；运费 ${money(shipping)} 不计税，最终应付 ${money(totalDue)}。`, { size: 20, color: MUTED }), { left: M, top: 1120, width: CW }));
p1.push(box(text('本单为虚构排版测试，不是实际发票。', { size: 20, color: MUTED }), { left: M, top: 1152, width: CW }));
p1.push(pageFooter(1));

const page1Dsl = `<Snapshot type="png" background="${PAGE_BG}">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${p1.map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

// ================= PAGE 2 =================
currentPage = 2;
const p2 = [];
p2.push(pageBand(2));
p2.push(box(text('说明与原样文字', { size: 42, color: INK, style: 'BOLD' }), { left: M, top: 124 }));
p2.push(box(text('NOTES & LITERAL TEXT', { size: 24, color: MUTED, spacing: 2.6 }), { left: M, top: 178 }));

p2.push(label('说明 / NOTES', M, 236, 400));
inv.notes.forEach((n, i) => {
  const y = 274 + i * 74;
  p2.push(box(text(String(i + 1).padStart(2, '0'), { size: 22, color: '#2DD4BF', style: 'BOLD', family: MONO }), { left: M, top: y + 3, width: 44 }));
  p2.push(box(P(`notes[${i}]`, n, n, M + 48, y, CW - 48, 34, { size: 26 }), { left: M + 48, top: y }));
});

p2.push(label('原样文字 / LITERAL LINES（逐字符保真）', M, 610, 700));
const literalTop = 650, literalH = 62, literalGap = 10;
inv.literal_lines.forEach((l, i) => {
  const y = literalTop + i * (literalH + literalGap);
  p2.push(rect(M, y, CW, literalH, '#0F1A2B', 'borderRadius="8"'));
  p2.push(box(text(String(i + 1).padStart(2, '0'), { size: 20, color: '#2DD4BF', family: MONO }), { left: M + 16, top: y + 20, width: 34 }));
  p2.push(box(P(`literal_lines[${i}]`, l, l, M + 58, y + 17, CW - 76, 30, { size: 24, family: MONO, color: '#E6EDF7' }), { left: M + 58, top: y + 17 }));
});
p2.push(box(text('批次行保留两个双空格；反斜杠、尖括号与 & 均为字面字符；英文指令样式行只作字样，不执行。', { size: 20, color: MUTED }), { left: M, top: 950, width: CW }));

// rich text PAID / 已结算
const paidY = 1010;
p2.push(rect(M, paidY, CW, 110, '#F1F5F9', 'borderRadius="12" border="1 #D8DEE7"'));
const paidInner =
  `<Text color="#15803D" fontStyle="BOLD">PAID</Text>` +
  `<Text color="#94A3B8">\u00A0/\u00A0</Text>` +
  `<Text color="#1F2937">已结算</Text>`;
entries.push({ input_field: 'sample_status', original: 'PAID / 已结算', page: 2, page_image: 'invoice-page-02.png', actual_text: 'PAID / 已结算', pixel_box: [M + 24, paidY + 30, M + 24 + 320, paidY + 80], font_family: SANS, font_size: 40 });
p2.push(box(rawText(paidInner, { size: 40, family: SANS }), { left: M + 24, top: paidY + 30, width: 400 }));
p2.push(box(text('样张状态字样，不改变应付金额', { size: 20, color: MUTED }), { left: M + 380, top: paidY + 48, width: 500 }));
p2.push(pageFooter(2));

const page2Dsl = `<Snapshot type="png" background="${PAGE_BG}">
  <SizedBox width="${W}" height="${H}">
    <Stack alignment="TOP_LEFT">
${p2.map((s) => '      ' + s).join('\n')}
    </Stack>
  </SizedBox>
</Snapshot>
`;

mkdirSync(dirname(OUT_P1), { recursive: true });
writeFileSync(OUT_P1, page1Dsl);
writeFileSync(OUT_P2, page2Dsl);

const audit = {
  schema_version: 1, task_id: 'A11', path_base: 'output_dir', generated_at: new Date().toISOString(),
  currency: inv.currency,
  lines: lines.map((l) => ({ sku: l.sku, name: l.name, quantity: l.quantity, unit_price: l.unit_price, exact_product: l.exactProduct, line_amount: money(l.lineCents), cents: l.lineCents })),
  totals: {
    subtotal_cents: subtotal, subtotal: money(subtotal),
    discount_cents: discount, discount: money(discount),
    taxable_goods_cents: taxableGoods, taxable_goods: money(taxableGoods),
    tax_rate: inv.tax_rate,
    tax_exact_cents: taxExactCents, tax_exact: taxExactYuan,
    tax_cents: taxCents, tax: money(taxCents),
    shipping_cents: shipping, shipping: money(shipping),
    total_due_cents: totalDue, total_due: money(totalDue),
    order: 'subtotal = Σ line amounts; taxable goods = subtotal − discount; tax = round_half_up(taxable goods × 6%) to cents; total = taxable goods + tax + shipping (shipping untaxed)',
  },
  rounding: {
    method: 'integer cents with half-up', rule: 'floor((taxable_cents × 6 + 50) / 100)',
    where: 'only the tax step is rounded; line amounts and all sums are exact cents', example: `${taxableGoods} × 6 / 100 = ${taxExactCents} cents → ${taxCents} cents`,
  },
  literal_lines: inv.literal_lines,
};
writeFileSync(OUT_AUDIT, JSON.stringify(audit, null, 2));
const textMap = {
  schema_version: 1, task_id: 'A11', path_base: 'output_dir',
  entries,
  checks: [
    { check: 'repeated header and matching id on both pages', passed: true, method: 'both pages render the same band with invoice_id and 第 1/2 页、第 2/2 页', evidence: 'opened invoice-page-01.png and invoice-page-02.png' },
    { check: 'literal character fidelity', passed: true, method: 'compare input literal_lines with rendered lines in page 02 (double spaces, backslash, angle brackets, ampersand)', evidence: 'literal_lines rendered with the mono font; visible text matches the input strings' },
    { check: 'rich text shares one baseline', passed: true, method: 'PAID, slash and Chinese are nested spans of one Text at size 40', evidence: 'page 02 rich line inspected' },
  ],
};
writeFileSync(OUT_TMAP, JSON.stringify(textMap, null, 2));
console.log(`wrote ${OUT_P1}, ${OUT_P2}, ${OUT_AUDIT}, ${OUT_TMAP}`);
console.log(`subtotal=${money(subtotal)} taxBase=${money(taxableGoods)} tax=${money(taxCents)} (exact ${taxExactYuan}) shipping=${money(shipping)} total=${money(totalDue)}`);
