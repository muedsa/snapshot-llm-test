// A17 generator: 4 handbook pages (1200x1600) + 4 runnable examples (400x240) + examples.json.
// Run from suite root: node tmp/<run_id>/A17/build/generate-a17.mjs [version]
import { writeFileSync, mkdirSync } from 'node:fs';

const version = process.argv[2] || 'v1';
const RUN = process.env.SNAPSHOT_RUN_ID || 'run-20261223-1003-subq';
const DIR = `tmp/${RUN}/A17/build`;

// ---------- helpers ----------
const cdata = (s) => {
  const str = String(s);
  if (!/[<>&]/.test(str)) return str;
  return `<![CDATA[${str.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
};
const FONT = 'Inter, Noto Sans CJK SC';
const MONO = 'DejaVu Sans Mono, Noto Sans Mono CJK SC';
const text = (content, { size = 24, color = '#DCE7F5', style = null, family = FONT, spacing = null } = {}) => {
  const a = [`fontSize="${size}"`, `color="${color}"`, `fontFamily="${family}"`];
  if (style) a.push(`fontStyle="${style}"`);
  if (spacing != null) a.push(`letterSpacing="${spacing}"`);
  return `<Text ${a.join(' ')}>${cdata(content)}</Text>`;
};
const box = (children, { left, top, right, width, height } = {}) => {
  const a = [];
  if (left != null) a.push(`left="${left}"`);
  if (top != null) a.push(`top="${top}"`);
  if (right != null) a.push(`right="${right}"`);
  if (width != null) a.push(`width="${width}"`);
  if (height != null) a.push(`height="${height}"`);
  return `<Positioned ${a.join(' ')}>${children}</Positioned>`;
};
const rect = (left, top, width, height, color, extra = '') => box(`<Container color="${color}" ${extra}/>`, { left, top, width, height });

// ---------- example sources: complete DSL as line arrays ----------
const EX = {};
EX['01'] = `<Snapshot type="png" background="#0B1220">
  <SizedBox width="400" height="240">
    <Stack alignment="TOP_LEFT">
      <Positioned left="24" top="24" width="352" height="60">
        <Container color="#1E2E48" borderRadius="10" alignment="CENTER">
          <Text fontSize="20" color="#93A4BC">请求体：UTF-8 纯文本 DSL</Text>
        </Container>
      </Positioned>
      <Positioned left="24" top="100" width="352" height="56">
        <Container color="#123B39" borderRadius="10" alignment="CENTER">
          <Text fontSize="20" color="#5EEAD4">200 · image/png（成功 = 图片字节）</Text>
        </Container>
      </Positioned>
      <Positioned left="24" top="172" width="352" height="44">
        <Container color="#3B1220" borderRadius="10" alignment="CENTER">
          <Text fontSize="18" color="#FCA5A5">400 · application/json（错误对象）</Text>
        </Container>
      </Positioned>
    </Stack>
  </SizedBox>
</Snapshot>`;
EX['02'] = `<Snapshot type="png" background="#0B1220">
  <SizedBox width="400" height="240">
    <Stack alignment="TOP_LEFT">
      <Positioned left="20" top="20" width="360" height="80">
        <Container color="#0F1A2B" border="1 #22314A" borderRadius="10" padding="12">
          <Row>
            <Expanded flex="1"><Container height="40" color="#2DD4BF"/></Expanded>
            <Expanded flex="2"><Container height="40" color="#60A5FA"/></Expanded>
          </Row>
        </Container>
      </Positioned>
      <Positioned left="20" top="120" width="360" height="100">
        <Stack alignment="TOP_LEFT">
          <Container color="#101A2B" borderRadius="10"/>
          <Positioned right="12" bottom="12">
            <Container width="110" height="28" color="#F472B6" borderRadius="6"/>
          </Positioned>
        </Stack>
      </Positioned>
    </Stack>
  </SizedBox>
</Snapshot>`;
EX['03'] = `<Snapshot type="png" background="#0B1220">
  <SizedBox width="400" height="240">
    <Stack alignment="TOP_LEFT">
      <Positioned left="20" top="14" width="360">
        <Text fontSize="20" color="#DCE7F5"><Raw>Raw 保留  两个空格</Raw></Text>
      </Positioned>
      <Positioned left="20" top="52" width="360">
        <Text fontSize="20" color="#DCE7F5"><![CDATA[A < B & C > D]]></Text>
      </Positioned>
      <Positioned left="20" top="90" width="360">
        <Text fontSize="20">
          <Text color="#059669" fontStyle="BOLD">PAID</Text>
          <Raw> / </Raw>
          <Text color="#E6EDF7">已结算</Text>
        </Text>
      </Positioned>
      <Positioned left="20" top="140" width="360" height="56">
        <Container color="#2DD4BF80" borderRadius="8"/>
      </Positioned>
    </Stack>
  </SizedBox>
</Snapshot>`;
EX['04'] = `<Snapshot type="png" background="#0B1220">
  <SizedBox width="400" height="240">
    <Stack alignment="TOP_LEFT">
      <Container margin="30 0 0 0" width="400" height="16" color="#2DD4BF"/>
      <Container margin="110 0 0 0" width="400" height="16" color="#F59E0B"/>
      <Container margin="190 0 0 0" width="400" height="16" color="#F472B6"/>
      <Positioned left="100" top="50" width="200" height="140">
        <ClipRRect borderRadius="16">
          <BackdropFilter sigmaX="6" sigmaY="6">
            <Container color="#FFFFFF30" borderRadius="16"/>
          </BackdropFilter>
        </ClipRRect>
      </Positioned>
      <Positioned left="100" top="50" width="200" height="140">
        <Container alignment="CENTER">
          <Text fontSize="24" color="#0F172A" fontStyle="BOLD">SHARP / BLUR</Text>
        </Container>
      </Positioned>
    </Stack>
  </SizedBox>
</Snapshot>`;
const PRINT_RANGE = { '01': [3, 19], '02': [3, 20], '03': [3, 20], '04': [3, 19] };

// core subtree = printed lines joined (the Stack subtree)
const exLines = Object.fromEntries(Object.entries(EX).map(([k, v]) => [k, v.split('\n')]));
const coreSubtree = (k) => {
  const [a, b] = PRINT_RANGE[k];
  const text = exLines[k].slice(a - 1, b).join('\n');
  // the core must be one balanced subtree: count tags outside CDATA
  const stripped = text.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, 'CDATA');
  const TAG = /<(\/?)([A-Za-z][A-Za-z0-9_]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g;
  const stack = [];
  let m;
  while ((m = TAG.exec(stripped))) {
    const [, close, name, , self] = m;
    if (self === '/') continue;
    if (close === '/') { const top = stack.pop(); if (top !== name) throw new Error(`core ${k} mismatch ${top} vs ${name}`); }
    else stack.push(name);
  }
  if (stack.length !== 0 || !text.trimStart().startsWith('<Stack')) throw new Error(`core ${k} is not a single Stack subtree: [${stack}]`);
  return text;
};

// ---------- handbook page ----------
const PW = 1200, PH = 1600, PM = 48;
const pages = [];
const PAGE_META = {
  '01': {
    title: '真实调用契约',
    kicker: '第 1 页 · 请求、成功与失败',
    intro: [
      'Snapshot 的请求体是 UTF-8 纯文本 DSL，不是 JSON；成功时响应体是图片二进制，失败时才是 JSON 错误对象。',
      '根节点必须是 Snapshot。画布尺寸来自布局（例如 SizedBox），不是 HTML 的页面尺寸。',
    ],
    notes: [
      'Content-Type 用 text/plain; charset=utf-8；先看响应 Content-Type 再决定按图片还是错误处理。',
      '错误对象含 code、message、requestId；属性错误还会有 diagnostic，按字段读取而不是猜文案。',
      '不要用 ?errorImage=png 调试：它会把解析错误变成图片，掩盖真正的错误消息。',
    ],
    sourceTag: 'ai-guide.md · 错误处理',
  },
  '02': {
    title: '尺寸与布局',
    kicker: '第 2 页 · 根尺寸、有界 Flex 与 Stack',
    intro: [
      'Snapshot 根只有 background、debug、type 三个属性：没有 width/height，画布尺寸由布局决定。',
      'Row/Column 的主轴需要有界，Expanded 才能分到空间；Stack 里用 Positioned 精确放置。',
    ],
    notes: [
      'Expanded 强制 TIGHT 约束：子节点自己的 width 在主轴方向上不再生效。',
      'Positioned 必须是 Stack 或 IndexedStack 的直接子节点，否则报 parentData 渲染错误。',
      'Stack 默认 alignment=TOP_LEFT、clipBehavior=HARD_EDGE；越界内容会被裁剪。',
    ],
    sourceTag: 'parser-tags.md · Snapshot / Row 与 Column / Stack',
  },
  '03': {
    title: '文本与 alpha',
    kicker: '第 3 页 · Raw、CDATA、富文本与颜色尾位',
    intro: [
      '解析器不做 HTML 实体解码：文本里的 <、>、& 要用 CDATA，别写 &lt; 之类的实体。',
      'Text 会 trim 首尾空白；Raw 保留空白。嵌套 Text 是行内 Span，Span 之间的空格同样会被 trim。',
    ],
    notes: [
      '8 位十六进制颜色是 #RRGGBBAA：最后两位是 alpha。旧写法 #AARRGGBB 会变成完全不同的颜色。',
      '需要 Span 间的空格时，用 Raw（如 <Raw> / </Raw>）或不换行空格，而不是普通空格。',
      '富文本共用一条基线：同一 Text 下的不同颜色 Span 不需要额外对齐属性。',
    ],
    sourceTag: 'parser.md（文本与 CDATA）· parser-tags.md（Text / Raw、颜色）',
  },
  '04': {
    title: '滤镜与可复现交付',
    kicker: '第 4 页 · 背景滤镜、子树滤镜与自检',
    intro: [
      'BackdropFilter 只处理它下面已经绘制的背景，通常配合 ClipRRect/ClipOval 限定范围；ImageFiltered 作用于整棵子树。',
      '交付前必须实际打开最终图片检查，并保存原始 PNG 字节、同名 DSL 与真实请求日志。',
    ],
    notes: [
      '把文字放在 BackdropFilter 之外才能保持清晰；放进 ImageFiltered 的文字会一起模糊。',
      '同参数、同内容的渲染请求可能命中服务缓存；缓存命中仍是真实响应，但日志要如实记录 server-timing。',
      '请求失败时保留错误 JSON，不要把错误写进最终 PNG；429/503 参考 Retry-After 后重试。',
    ],
    sourceTag: 'ai-guide.md · 资源限制/错误处理 · parser-tags.md · BackdropFilter',
  },
};

for (const k of ['01', '02', '03', '04']) {
  const meta = PAGE_META[k];
  const els = [];
  els.push(rect(0, 0, PW, PH, '#0B1220'));
  els.push(rect(PM, 48, 4, 84, '#2DD4BF', 'borderRadius="2"'));
  els.push(box(text('SNAPSHOT 入门手册 · 从文字到图片', { size: 20, color: '#2DD4BF', style: 'BOLD', spacing: 1.5 }), { left: PM + 20, top: 50 }));
  els.push(box(text(meta.title, { size: 44, color: '#F2F7FF', style: 'BOLD' }), { left: PM + 20, top: 80 }));
  els.push(box(`<Container alignment="CENTER_RIGHT">${text(`${k} / 04`, { size: 22, color: '#6F829C', style: 'BOLD' })}</Container>`, { right: PM, top: 78, width: 120 }));
  let y = 180;
  meta.intro.forEach((p) => {
    const lines = Math.max(1, Math.ceil(p.length / 38));
    els.push(box(text(p, { size: 24, color: '#DCE7F5' }), { left: PM, top: y, width: PW - 2 * PM, height: lines * 34 }));
    y += lines * 34 + 8;
  });
  y += 12;
  els.push(box(text(`示例 ${Number(k)} · ${meta.kicker.split(' · ')[1]}`, { size: 22, color: '#93A4BC', style: 'BOLD' }), { left: PM, top: y }));
  y += 36;
  // code block
  const [a, b] = PRINT_RANGE[k];
  const printed = exLines[k].slice(a - 1, b);
  for (const ln of printed) if (ln.length > 86) throw new Error(`printed line too long (${ln.length}): ${ln}`);
  const codeH = printed.length * 26 + 28;
  els.push(rect(PM, y, PW - 2 * PM, codeH, '#0F1A2B', 'border="1 #22314A" borderRadius="10"'));
  printed.forEach((ln, i) => {
    const yy = y + 14 + i * 26;
    els.push(box(`<Container alignment="CENTER_RIGHT">${text(String(a + i), { size: 20, color: '#46566B', family: MONO })}</Container>`, { left: PM + 10, top: yy, width: 34, height: 24 }));
    els.push(box(text(ln, { size: 20, color: '#E6EDF7', family: MONO }), { left: PM + 54, top: yy, width: PW - 2 * PM - 70 }));
  });
  const _total = exLines[k].length;
  const _omit = [];
  if (a > 1) _omit.push(`第 1–${a - 1} 行`);
  if (b < _total) _omit.push(`第 ${b + 1}–${_total} 行`);
  els.push(box(text(`印刷片段：完整示例第 ${a}–${b} 行（共 ${printed.length} 行）` + (_omit.length ? ` · ……省略${_omit.join('与')}……` : ''), { size: 18, color: '#6F829C' }), { left: PM, top: y + codeH + 8 }));
  y += codeH + 40;
  // illustration: the same core subtree at 1:1 in a 400x240 region
  els.push(box(text('教学插图 · 同一核心子树 1:1（400×240）', { size: 22, color: '#93A4BC', style: 'BOLD' }), { left: PM, top: y }));
  y += 34;
  const IX = PM, IY = y;
  els.push(box(
    `<Stack alignment="TOP_LEFT">` +
      `<Positioned left="0" top="0" width="400" height="240"><Container color="#0B1220" border="1 #2A3A55" borderRadius="8"/></Positioned>` +
      `<Positioned left="0" top="0" width="400" height="240">${coreSubtree(k)}</Positioned>` +
    `</Stack>`,
    { left: IX, top: IY, width: 400, height: 240 },
  ));
  // caption to the right of the illustration
  els.push(box(text(`独立示例：example-${k}.snapshot → example-${k}.png（400×240）`, { size: 20, color: '#8CA0BA', family: MONO }), { left: IX + 424, top: IY + 16, width: PW - PM - (IX + 424) }));
  els.push(box(text('插图与独立示例使用同一核心子树；只多了外层容器与外框，没有改字号、坐标或滤镜参数。', { size: 20, color: '#7E90A8' }), { left: IX + 424, top: IY + 52, width: PW - PM - (IX + 424) }));
  y += 240 + 26;
  // notes
  els.push(rect(PM, y, PW - 2 * PM, 1, '#22314A'));
  y += 14;
  meta.notes.forEach((n) => {
    const lines = Math.max(1, Math.ceil(n.length / 42));
    els.push(box(text(`· ${n}`, { size: 24, color: '#A9B8CC' }), { left: PM, top: y, width: PW - 2 * PM, height: lines * 34 }));
    y += lines * 34 + 6;
  });
  els.push(box(text(`来源：${meta.sourceTag}`, { size: 18, color: '#5E7089' }), { left: PM, top: 1546 }));
  els.push(box(`<Container alignment="CENTER_RIGHT">${text(`第 ${Number(k)} 页 / 共 4 页`, { size: 18, color: '#5E7089' })}</Container>`, { right: PM, top: 1546, width: 300 }));
  pages.push(`<Snapshot type="png" background="#0B1220">\n  <SizedBox width="${PW}" height="${PH}">\n    <Stack alignment="TOP_LEFT">\n${els.map((s) => '      ' + s).join('\n')}\n    </Stack>\n  </SizedBox>\n</Snapshot>\n`);
}

mkdirSync(DIR, { recursive: true });
['01', '02', '03', '04'].forEach((k, i) => {
  writeFileSync(`${DIR}/example-${k}-${version}.snapshot`, EX[k] + '\n');
  writeFileSync(`${DIR}/handbook-${k}-${version}.snapshot`, pages[i]);
});

// examples.json
const examples = {
  schema_version: 1, task_id: 'A17', path_base: 'output_dir',
  examples: ['01', '02', '03', '04'].map((k) => {
    const [a, b] = PRINT_RANGE[k];
    const printed = exLines[k].slice(a - 1, b);
    return {
      page_id: `page-${k}`,
      complete_dsl: `example-${k}.snapshot`,
      complete_png: `example-${k}.png`,
      canvas: [400, 240],
      core_subtree: `Stack subtree, complete DSL lines ${a}-${b}`,
      handbook_location: `handbook-${k}.png, 400x240 illustration region`,
      allowed_wrapper_differences: ['independent example adds the Snapshot root and the 400x240 SizedBox', 'handbook page adds a 400x240 framed container and page layout around it'],
      printed_source: { line_ranges_1based: [[a, b]], lines: printed, text: printed.join('\n') },
      printed_line_count: printed.length,
      response: { request_id: `A17-req-example-${k}-${version}`, http: 200, content_type: 'image/png' },
      viewed: false,
    };
  }),
  technical_claims: [
    { claim: 'request body is UTF-8 plain text, success is image bytes, failure is a JSON object', source: 'https://open-snapshot.muedsa.com/ai-guide.md', example: 'page-01' },
    { claim: 'Snapshot root has only background/debug/type; canvas size comes from layout', source: 'https://snapshot.muedsa.com/reference/parser-tags.md', example: 'page-02' },
    { claim: 'Expanded uses tight constraints in a bounded flex axis', source: 'https://snapshot.muedsa.com/reference/parser-tags.md', example: 'page-02' },
    { claim: 'Positioned must be a direct child of Stack', source: 'https://snapshot.muedsa.com/reference/parser-tags.md', example: 'page-02' },
    { claim: 'parser does not decode HTML entities; use CDATA for < > &', source: 'https://snapshot.muedsa.com/guides/parser.md', example: 'page-03' },
    { claim: 'Text trims, Raw preserves whitespace; nested Text is an inline span', source: 'https://snapshot.muedsa.com/reference/parser-tags.md', example: 'page-03' },
    { claim: '8-digit hex color is #RRGGBBAA (alpha last)', source: 'https://snapshot.muedsa.com/reference/parser-tags.md', example: 'page-03' },
    { claim: 'BackdropFilter filters existing background and should be clipped; ImageFiltered blurs the subtree', source: 'https://snapshot.muedsa.com/reference/parser-tags.md', example: 'page-04' },
    { claim: 'deliver raw PNG bytes, same-named DSL, real logs and an actual visual check', source: 'https://open-snapshot.muedsa.com/ai-guide.md', example: 'page-04' },
  ],
};
writeFileSync(`${DIR}/examples-${version}.json`, JSON.stringify(examples, null, 2));
console.log('wrote 4 examples, 4 handbook pages, examples.json');
console.log(Object.keys(EX).map((k) => `ex${k}: ${exLines[k].length} lines, print ${PRINT_RANGE[k][0]}-${PRINT_RANGE[k][1]} (${PRINT_RANGE[k][1] - PRINT_RANGE[k][0] + 1})`).join(' | '));











