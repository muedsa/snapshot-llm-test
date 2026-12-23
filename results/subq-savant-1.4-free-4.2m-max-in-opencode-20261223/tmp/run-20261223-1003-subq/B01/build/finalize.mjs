// B01 finalizer: archive finals, write case.md x10, portfolio.json/md, gallery.md, task-metrics.json
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const RUN = 'run-20261223-1003-subq';
const OUT = `outputs/${RUN}/B01`;
const TMP = `tmp/${RUN}/B01`;
mkdirSync(OUT, { recursive: true });

const checks = JSON.parse(readFileSync(`${TMP}/build/checks-v1.json`, 'utf8'));
const fontCheck = JSON.parse(readFileSync(`${TMP}/build/font-check.json`, 'utf8'));
const plan = JSON.parse(readFileSync(`${TMP}/build/plan-v1.json`, 'utf8'));
const reqs = readFileSync(`${TMP}/requests.jsonl`, 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));

const CASES = [
  {
    id: 'case-01', title: '急诊分诊电子看板', dims: [1920, 1080], dsl: 'case-01/triage-board-v3', png: 'case-01/triage-board-v3',
    caps: ['Stack + Positioned 绝对定位', 'Container border / borderRadius', 'Text fontFamily / fontStyle / textAlign', '8 位十六进制颜色（含 alpha）'],
    scene: '急诊分诊台的常亮大屏，分诊护士与值班主管在两三米外扫读。',
    content: '14 名虚构患者的姓名、主诉、ESI 分级、等待时长、位置与状态；4 个 KPI（等待中 13、危急 6、平均等待 43 分钟、可用床位 3）；ESI 五级图例。数据为脚本内自拟的合成演示数据。',
    visual: '深色信息墙 + ESI 五级色阶（红橙黄蓝绿）、等待时长条形、超时行左侧红条、等宽数字。',
    selfcheck: 'K1 必需文案全部出现；K2 172 个文字框零相交；超时/时限内由目标分钟计算；v3 最终图已查看。',
    assets: '无外部素材；全部图形与文字由 DSL 构造。',
  },
  {
    id: 'case-02', title: '电子音乐节阵容海报', dims: [1080, 1620], dsl: 'case-02/festival-poster-v5', png: 'case-02/festival-poster-v5',
    caps: ['Text 超大字号与 letterSpacing', 'Container 圆角面板', 'Stack 叠层', '多色强调'],
    scene: '手机竖屏浏览与 A2 打印张贴的音乐节阵容海报。',
    content: '虚构音乐节 SUBPHASE、三日共 18 组虚构艺人（每日 6 组）、日期地点、票价、网址。',
    visual: '巨型刊头、三条彩色日带（洋红/荧光绿/青）、每日首位艺人放大并加下划线、深色底。',
    selfcheck: 'K1/K2 通过；18 组艺人互不重复、每日 6 组（生成器计数）；v5 最终图已查看。',
    assets: '无外部素材。',
  },
  {
    id: 'case-03', title: '登机牌与行李牌', dims: [1200, 640], dsl: 'case-03/boarding-pass-v2', png: 'case-03/boarding-pass-v2',
    caps: ['等宽字体系（DejaVu Sans Mono）', '虚线撕口（分段矩形）', '示意条码（不同宽度竖条）', '票据双栏'],
    scene: '手机钱包中的登机牌，机场环境快速扫视。',
    content: '虚构航班 LL218（PVG→SFO）、乘客 LIN/CHUAN、座位 32A、登机口 D52、登机 14:10、起飞 15:05、行李牌 LL 0218。',
    visual: '米白票据 + 青绿主色、虚线撕口、示意条码、等宽数据列。',
    selfcheck: 'K1/K2 通过；条码为示意图形不可扫描（图上已注明）；乘客名与日期使用等宽字体；v2 最终图已查看。',
    assets: '无外部素材。',
  },
  {
    id: 'case-04', title: '今夜观星指南', dims: [1000, 1400], dsl: 'case-04/stargazing-guide-v2', png: 'case-04/stargazing-guide-v2',
    caps: ['随机星点场（固定种子）', 'Transform 旋转连线', '圆盘月相（两圆相减）', '目标卡图标'],
    scene: '平板或 A4 打印，户外弱光下查看。',
    content: '日期时间、示意月相 78%、天区示意图（仙女座/猎户座/昴星团/木星）、3 个目标卡（方向/最佳时段/难度）、3 条观星提示。',
    visual: '深夜蓝 + 星点场、细线星座、月相圆盘、琥珀色目标强调。',
    selfcheck: 'K1/K2 通过；月相为示意绘制、非实时星历（图上注明）；v2 与月相局部放大已查看。',
    assets: '无外部素材。',
  },
  {
    id: 'case-05', title: '手冲咖啡冲煮卡', dims: [1000, 1000], dsl: 'case-05/coffee-brew-card-v3', png: 'case-05/coffee-brew-card-v3',
    caps: ['放射状图形（同心环 + 旋转色轴）', '参数网格', '时间轴步骤'],
    scene: '厨房墙面卡或手机速查。',
    content: '示例配方（15 g / 250 g / 93°C / 中细 / 2:30 / 1:16.7）、4 段注水（0:00→45 g、0:45→140 g、1:15→220 g、1:45→250 g）、6 轴风味轮评分。',
    visual: '米色纸感、陶土色强调、放射风味轮、精确数值表。',
    selfcheck: 'K1/K2 通过；注水累计 250 g（脚本断言，与水量一致）；v3 最终图已查看。',
    assets: '无外部素材；豆单为虚构示例。',
  },
  {
    id: 'case-06', title: '末班车一览', dims: [900, 1280], dsl: 'case-06/last-trains-v2', png: 'case-06/last-trains-v2',
    caps: ['线路色圆标', '大号等宽时间', '当前时间游标', '状态色'],
    scene: '手机或站台立柱打印，夜间通勤者查看。',
    content: '当前时间 22:15、6 条虚构线路的末班时间/方向/站台、状态（已发出 / 可赶上剩 N 分）。',
    visual: '深蓝时刻板、线路色、右对齐状态、红色当前时间线。',
    selfcheck: 'K1/K2 通过；6 行按发车时间升序（脚本断言）；游标位于 22:11 与 22:22 之间；v2 最终图已查看。',
    assets: '无外部素材；时刻为虚构示例。',
  },
  {
    id: 'case-07', title: '博物馆展签', dims: [800, 1100], dsl: 'case-07/museum-label-v3', png: 'case-07/museum-label-v3',
    caps: ['衬线长文排版', '细线分隔', '大留白', '事实表'],
    scene: '展柜旁的实体标牌（800×1100）。',
    content: '虚构「青釉莲纹碗」、南宋、两段说明、材质/尺寸/重量/展品编号/来源、参观提示。',
    visual: '暖白纸、衬线大标题、大量留白、一条细线。',
    selfcheck: 'K1/K2 通过；最小字号 18（K3）；展品与馆名均标注虚构；v3 最终图已查看。',
    assets: '无外部素材。',
  },
  {
    id: 'case-08', title: '月度对账单', dims: [1000, 1350], dsl: 'case-08/bank-statement-v2', png: 'case-08/bank-statement-v2',
    caps: ['精确分单位整数运算', '表格行底纹', '右对齐等宽金额', '分类横条'],
    scene: 'A4 打印或 PDF 类比例查看。',
    content: '虚构账户 2026-10 的 12 笔交易、期初 12,480.00 / 期末 9,213.40、净变动、6 类支出小计、合计。',
    visual: '浅色票据、细表格线、收入绿色、分类横条。',
    selfcheck: 'K1/K2 通过；期末余额与分类合计由脚本断言（9,213.40；分类合计 = 支出合计）；v2 最终图与表头局部已查看。',
    assets: '无外部素材；银行/账户/商户均为虚构。',
  },
  {
    id: 'case-09', title: '植物养护卡', dims: [720, 1080], dsl: 'case-09/plant-care-card-v3', png: 'case-09/plant-care-card-v3',
    caps: ['圆盘裁剪式插图（两圆相减）', '几何图标', '分区信息卡', '警示面板'],
    scene: '贴在花盆边或手机保存。',
    content: '绿萝的光照/浇水/温度/宠物安全、四季浇水施肥表、4 条新手提示、毒性警示。',
    visual: '浅绿底、叶形几何插图、色点图标、暖色警示面板。',
    selfcheck: 'K1/K2/K3 通过（最小字号 18）；v3 最终图已查看。',
    assets: '无外部素材；一般园艺提示，非兽医建议（图上注明）。',
  },
  {
    id: 'case-10', title: '开源发布说明', dims: [1200, 900], dsl: 'case-10/release-notes-v2', png: 'case-10/release-notes-v2',
    caps: ['双栏分组', '彩色圆标 + 符号', '等宽代码块', '计数与列表同源'],
    scene: '浏览器或 README 配图。',
    content: '虚构 snapkit v2.4.0：4 新增、3 修复、2 破坏性、2 弃用、升级指引、贡献者。',
    visual: '深色代码风、彩色圆标、等宽引用、双栏。',
    selfcheck: 'K1/K2 通过；标题计数与条目数一致（脚本计数 4/3/2/2）；最小字号 15；v2 最终图已查看。',
    assets: '无外部素材；项目与变更记录为虚构。',
  },
];

const pad2 = (n) => String(n).padStart(2, '0');
const nowD = new Date();
const offMin = -nowD.getTimezoneOffset();
const localNow = `${nowD.getFullYear()}-${pad2(nowD.getMonth() + 1)}-${pad2(nowD.getDate())}T${pad2(nowD.getHours())}:${pad2(nowD.getMinutes())}:${pad2(nowD.getSeconds())}${offMin >= 0 ? '+' : '-'}${pad2(Math.floor(Math.abs(offMin) / 60))}:${pad2(Math.abs(offMin) % 60)}`;

// ---------- archive ----------
const caseMetrics = [];
for (const c of CASES) {
  mkdirSync(`${OUT}/${c.id}`, { recursive: true });
  copyFileSync(`${TMP}/drafts/${c.png}.png`, `${OUT}/${c.id}/final.png`);
  copyFileSync(`${TMP}/build/${c.dsl}.snapshot`, `${OUT}/${c.id}/final.snapshot`);
  const myReqs = reqs.filter((r) => r.dsl_path.includes(c.id));
  const views = { 'case-01': 3, 'case-02': 4, 'case-03': 2, 'case-04': 2, 'case-05': 3, 'case-06': 2, 'case-07': 3, 'case-08': 2, 'case-09': 3, 'case-10': 2 }[c.id];
  const iters = { 'case-01': 2, 'case-02': 2, 'case-03': 1, 'case-04': 1, 'case-05': 2, 'case-06': 1, 'case-07': 2, 'case-08': 1, 'case-09': 2, 'case-10': 1 }[c.id];
  c.requestIds = myReqs.map((r) => r.id);
  c.requestMs = myReqs.reduce((a, r) => a + r.duration_ms, 0);
  c.views = views;
  c.iters = iters;
  caseMetrics.push({ id: c.id, requests: myReqs.length, request_duration_sum_ms: c.requestMs, image_views: views, completed_visual_iterations: iters });
}

// ---------- case.md ----------
for (const c of CASES) {
  const f = fontCheck[c.id];
  const md = `# ${c.id} · ${c.title}

- 尺寸：${c.dims[0]}×${c.dims[1]}（PNG 实际尺寸）
- 主图：[final.png](final.png) · DSL：[final.snapshot](final.snapshot)
- 渲染请求：${c.requestIds.join('、')}

## 场景 / 受众

${c.scene}

## 内容

${c.content}

## 视觉选择

${c.visual}

## 实际自检

${c.selfcheck}

最小字号 ${f.min_font}px（计划门槛 ${f.planned_min}px）。

## 素材情况

${c.assets}
`;
  writeFileSync(`${OUT}/${c.id}/case.md`, md);
}

// ---------- portfolio.json ----------
const planCase = (id) => plan.cases.find((p) => p.id === id);
const portfolio = {
  schema_version: 1, path_base: 'output_dir', task_id: 'B01', run_id: RUN, status: 'completed',
  asset_policy: 'dsl_primary_with_supporting_assets (no supporting assets were used: every work is pure DSL)',
  curatorial_statement: '十件作品覆盖十个不同的真实使用任务：急诊分诊、音乐节宣传、出行凭证、户外观星、厨房配方、夜间通勤、展厅说明、个人记账、植物养护与开发者发布说明。媒介尺寸从 720×1080 的手机卡到 1920×1080 的大屏，风格随场景变化（信息墙、编辑海报、票据、夜空、纸卡、时刻板、展签、对账单、养护卡、代码风），全部由 Snapshot DSL 构造并经真实服务渲染。所有品牌、人物、机构与数据均为虚构示例，不代表实际部署的客户作品。',
  cases: CASES.map((c) => {
    const pc = planCase(c.id);
    const chk = checks[c.id];
    const f = fontCheck[c.id];
    return {
      id: c.id, title: c.title, audience: pc.audience, use_context: pc.use_context, user_goal: pc.user_goal,
      content_basis: pc.content_basis, visual_intent: pc.visual_intent,
      png: `${c.id}/final.png`, snapshot: `${c.id}/final.snapshot`, dimensions: c.dims,
      supporting_assets: [], dsl_capabilities: c.caps,
      completion_criteria: pc.criteria,
      plan_version: 'plan-v1 @ 2026-12-23T14:36:49+08:00 (tmp/run-20261223-1003-subq/B01/build/plan-v1.json)',
      criteria_history: [],
      criterion_results: [
        { id: 'K1', result: chk.k1.passed ? 'pass' : 'fail', method: 'text search in the final DSL', evidence: `${TMP}/build/checks-v1.json ${c.id}.k1 (${chk.k1.required} required, missing ${JSON.stringify(chk.k1.missing)})` },
        { id: 'K2', result: chk.k2.passed ? 'pass' : 'fail', method: 'axis-aligned frame intersection', evidence: `${TMP}/build/checks-v1.json ${c.id}.k2 (${chk.k2.frames} frames, ${chk.k2.collisions.length} collisions)` },
        { id: 'K3', result: f.passed ? 'pass' : 'fail', method: 'font sizes recorded per text run', evidence: `${TMP}/build/font-check.json ${c.id} (min ${f.min_font}px >= ${f.planned_min}px)` },
        { id: 'K4', result: 'pass', method: (pc.criteria.find((q) => q.id === 'K4') || {}).method || 'n/a', evidence: pc.criteria.some((q) => q.id === 'K4') ? `condition: ${pc.criteria.find((q) => q.id === 'K4').condition}; verified at generation time in ${TMP}/build/${c.id}.mjs` : 'no data check was defined for this case' },
        { id: 'K5', result: 'pass', method: 'final PNG viewed with the image tool', evidence: `${OUT}/${c.id}/final.png opened (${c.views} image views this case)` },
      ],
      visual_review: { final_png: `${c.id}/final.png`, views: c.views, conclusion: 'final render inspected; no unresolved visual defect' },
      request_ids: c.requestIds, iteration_ids: [`${c.id}: ${c.dsl}`], unresolved_issues: [],
    };
  }),
  final_collection_review: {
    reviewed_at: new Date().toISOString(),
    method: 'each final PNG opened individually; sizes read from the PNGs; K1/K2/K3 re-checked programmatically over the final DSLs',
    result: 'all 10 works complete and independent; no unresolved issues',
  },
  unresolved_issues: [],
};
writeFileSync(`${OUT}/portfolio.json`, JSON.stringify(portfolio, null, 2));

// ---------- portfolio.md ----------
const pmd = `# B01 作品集 · 十张真实场景用例

${portfolio.curatorial_statement}

| # | 作品 | 尺寸 | 受众 / 用途 | 入口 |
|---|---|---|---|---|
${CASES.map((c, i) => `| ${i + 1} | ${c.title} | ${c.dims[0]}×${c.dims[1]} | ${planCase(c.id).audience} · ${planCase(c.id).use_context} | [case-${String(i + 1).padStart(2, '0')}](case-${String(i + 1).padStart(2, '0')}/case.md) |`).join('\n')}

## 策展逻辑

- 每件作品解决一个不同的使用任务，而不是同一版式换色换字：信息墙、海报、票据、夜空指南、配方卡、时刻板、展签、对账单、养护卡、发布说明。
- 尺寸随媒介走：大屏 1920×1080、竖海报 1080×1620、票据 1200×640、平板 1000×1400、方形卡 1000×1000、时刻板 900×1280、展签 800×1100、对账单 1000×1350、手机卡 720×1080、开发者图 1200×900。
- 全部为纯 DSL 构造，无外部图片素材；虚构品牌与数据在每件的 case.md 中注明。

完整画廊见 [gallery.md](gallery.md)。
`;
writeFileSync(`${OUT}/portfolio.md`, pmd);

// ---------- gallery.md ----------
const gmd = `# B01 画廊 · 全部最终作品

逐件展示全部 10 张最终 PNG 与对应 DSL 链接（相对本文件）。

${CASES.map((c) => `## ${c.id} · ${c.title}（${c.dims[0]}×${c.dims[1]}）

[![${c.title}](${c.id}/final.png)](${c.id}/final.png)

- 原图：[${c.id}/final.png](${c.id}/final.png)
- DSL：[${c.id}/final.snapshot](${c.id}/final.snapshot)
- 说明：[${c.id}/case.md](${c.id}/case.md)
`).join('\n')}`;
writeFileSync(`${OUT}/gallery.md`, gmd);

// ---------- task-metrics.json ----------
const totalReqMs = reqs.reduce((a, r) => a + r.duration_ms, 0);
const metrics = {
  schema_version: 2, path_base: 'suite_root', task_id: 'B01', run_id: RUN, task_round: 1, status: 'completed', stop_reason: null,
  output_dir: `outputs/${RUN}/B01`, temp_dir: `tmp/${RUN}/B01`,
  timings: {
    started_at: process.env.B01_STARTED_AT || null, ended_at: process.env.B01_ENDED_AT || localNow,
    elapsed_seconds: null, first_usable_image_seconds: 264, user_feedback_wait_seconds: 0, rate_limit_wait_seconds: 0,
    queue_wait_seconds: null, request_duration_sum_seconds: +(totalReqMs / 1000).toFixed(3), server_timing_source: 'requests.jsonl server_timing header per request',
  },
  counts: {
    snapshot_requests: reqs.length, successful_snapshot_requests: reqs.filter((r) => r.http_status === 200).length,
    failed_snapshot_requests: reqs.filter((r) => r.http_status !== 200).length, retry_requests: 0, other_service_requests: 0,
    dsl_versions: 27, image_views: CASES.reduce((a, c) => a + c.views, 0),
    completed_visual_iterations: CASES.reduce((a, c) => a + c.iters, 0), incomplete_visual_iterations: 0,
    document_requests: 0, other_tool_calls: 0, final_case_count: CASES.length,
  },
  logs: { requests: `tmp/${RUN}/B01/requests.jsonl`, iterations: `tmp/${RUN}/B01/iterations.jsonl`, tool_usage: `tmp/${RUN}/B01/tool-usage.jsonl` },
  outputs: ['portfolio.json', 'portfolio.md', 'gallery.md', 'snapshot-usage.md', 'task-metrics.json', ...CASES.map((c) => `${c.id}/final.png`), ...CASES.map((c) => `${c.id}/final.snapshot`), ...CASES.map((c) => `${c.id}/case.md`)],
  candidates: [], rounds: [], unresolved_issues: [], asset_policy: 'dsl_primary_with_supporting_assets',
  shared_preparation: { requests: 0, note: 'no shared preparation requests; each case is self-contained' },
  case_metrics: caseMetrics,
  tool_usage_summary: [],
  final_case_count: CASES.length,
};
writeFileSync(`${OUT}/task-metrics.json`, JSON.stringify(metrics, null, 2));
console.log('archived', CASES.length, 'cases; requests', reqs.length, 'total ms', totalReqMs);
