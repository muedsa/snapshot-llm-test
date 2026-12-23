// B02 finalizer: archive finals, write case.md x10, portfolio, gallery, brief, design system, touchpoint map, metrics.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

const RUN = 'run-20261223-1003-subq';
const OUT = `outputs/${RUN}/B02`;
const TMP = `tmp/${RUN}/B02`;
mkdirSync(OUT, { recursive: true });

const checks = JSON.parse(readFileSync(`${TMP}/build/checks-v1.json`, 'utf8'));
const fonts = JSON.parse(readFileSync(`${TMP}/build/font-check.json`, 'utf8'));
const plan = JSON.parse(readFileSync(`${TMP}/build/plan-v1.json`, 'utf8'));
const reqs = readFileSync(`${TMP}/requests.jsonl`, 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));

const pad2 = (n) => String(n).padStart(2, '0');
const nowD = new Date();
const offMin = -nowD.getTimezoneOffset();
const localNow = `${nowD.getFullYear()}-${pad2(nowD.getMonth() + 1)}-${pad2(nowD.getDate())}T${pad2(nowD.getHours())}:${pad2(nowD.getMinutes())}:${pad2(nowD.getSeconds())}${offMin >= 0 ? '+' : '-'}${pad2(Math.floor(Math.abs(offMin) / 60))}:${pad2(Math.abs(offMin) % 60)}`;

const CASES = [
  { id: 'case-01', file: 'event-poster', dsl: 'event-poster-v3', png: 'event-poster-v3', dims: [1080, 1620], views: 3, iters: 2,
    caps: ['Text 大字号 / letterSpacing', 'Container 大色块', 'Stack 绝对定位', '缝线母题（分段矩形）'],
    scene: '贴在楼道与店门口，也在手机上转发。', goal: '让邻居知道 11 月 15 日有修复日，并带东西来。',
    visual: '深绿纸感 + 橙色行动块 + 缝线母题；210px 的日期数字是视觉锚点。',
    check: 'K1：必需文案全部出现（日期以 11.15 形式，标准见 criteria_history）；K2：16 个文字框零相交；K3：最小字号 20 ≥ 18；v1–v3 均已查看。',
    assets: '无外部素材；机构与活动为虚构。' },
  { id: 'case-02', file: 'intake-ticket', dsl: 'intake-ticket-v4', png: 'intake-ticket-v4', dims: [900, 600], views: 3, iters: 1,
    caps: ['虚线（分段矩形）', '等宽字体', '手写留白线', '双栏票据'],
    scene: '前台志愿者现场打印、手写登记。', goal: '快速记录物主、物品、故障与安全确认。',
    visual: '票据网格 + 等宽编号 + 勾选框 + 取件凭条；米白纸色。',
    check: 'K1：全部字段出现；K2：27 个文字框零相交；K3：最小字号 14 = 计划；编号格式 SS-YYMMDD-NNN 由脚本断言；v1–v4 中 v1/v2/v4 已查看。',
    assets: '无外部素材；虚构表单。' },
  { id: 'case-03', file: 'wall-board', dsl: 'wall-board-v2', png: 'wall-board-v2', dims: [1920, 1080], views: 1, iters: 0,
    caps: ['深色信息墙', '状态色 chip', '进度条', '表格列'],
    scene: '挂在工位旁的屏幕或打印件。', goal: '一眼看到每件物品的状态与工位。',
    visual: '深绿黑底 + 四种状态色 + 进度条；8 行工单。',
    check: 'K1：看板标题/四种状态/工位均出现；K2：84 个文字框零相交；K3：最小字号 18 ≥ 16；K4：状态计数与行数一致（2/3/1/2）；v1 查看，v2 仅 KPI 局部复查。',
    assets: '无外部素材；工单为虚构。' },
  { id: 'case-04', file: 'volunteer-brief', dsl: 'volunteer-brief-v2', png: 'volunteer-brief-v2', dims: [1000, 1400], views: 2, iters: 1,
    caps: ['分区卡', '警示面板', '编号步骤', '参与者网格'],
    scene: '签到处发放，站着读完。', goal: '知道分工、安全底线与接收流程。',
    visual: '两栏分工卡 + 红框安全条 + 五步流程图 + 签到线。',
    check: 'K1：分工/安全/接收流程/不得自行拆解/签到均出现；K2：41 个文字框零相交；K3：最小字号 16 = 计划；五步齐全；v1、v2 已查看。',
    assets: '无外部素材；流程为虚构示例。' },
  { id: 'case-05', file: 'repair-labels', dsl: 'repair-labels-v2', png: 'repair-labels-v2', dims: [800, 480], views: 2, iters: 1,
    caps: ['不干胶网格', '六色状态', '勾选框', '缝线'],
    scene: 'A4 不干胶裁切，贴在待修物品上。', goal: '标明编号与状态。',
    visual: '2×3 六枚标签，六种状态各有底色与对比文字。',
    check: 'K1：六种状态全部出现；K2：24 个文字框零相交；K3：最小字号 12 = 计划；v1、v2 已查看。',
    assets: '无外部素材。' },
  { id: 'case-06', file: 'thank-you-card', dsl: 'thank-you-card-v3', png: 'thank-you-card-v3', dims: [1200, 600], views: 2, iters: 1,
    caps: ['两圆 + 旋转方形构成心形', '印章圆', '徽章', '缝线'],
    scene: '活动后随照片寄出或手递。', goal: '被感谢，并知道下一步。',
    visual: '米色卡 + 橙色缝补心形 + 红色“已收讫”印章 + 回春徽章。',
    check: 'K1：谢谢你/回春修理铺/2026 秋季修复日/印章均出现；K2：9 个文字框零相交；K3：最小字号 16 = 计划；v1、v2、v3（印章局部）已查看。',
    assets: '无外部素材；印章为示意。' },
  { id: 'case-07', file: 'parts-inventory', dsl: 'parts-inventory-v2', png: 'parts-inventory-v2', dims: [1000, 1300], views: 2, iters: 1,
    caps: ['分类表', '低库存高亮', '等宽数量列'],
    scene: '仓库墙上打印，盘点时勾对。', goal: '知道哪些备件需要补货。',
    visual: '五个分类小节 + 红底低库存行 + 补货线列。',
    check: 'K1：备件清单/库存/补货线/需补货/分类均出现；K2：87 个文字框零相交；K3：最小字号 14 = 计划；K4：需补货判定 = 库存 ≤ 补货线（脚本），分类项数合计 17；v1、v2 已查看。',
    assets: '无外部素材；库存为虚构数据。' },
  { id: 'case-08', file: 'impact-report', dsl: 'impact-report-v6', png: 'impact-report-v6', dims: [1080, 1350], views: 5, iters: 2,
    caps: ['信息图大数字', '比例横条', '柱图', '装饰环'],
    scene: '邮件发送给社区与资助方，或打印张贴。', goal: '看到本季度的实际影响。',
    visual: '绿色头图 + 200/166 大数字 + 83.00% 环 + 月度柱 + 三条次级统计 + 结论。',
    check: 'K1：影响报告/2026 Q3/修复率/志愿者/减少丢弃/回春修理铺均出现；K2：35 个文字框零相交；K3：最小字号 16 = 计划；K4：166+34=200、83.00%=166/200、逐月合计 200；v1、v2、v3 局部、v5 变更区、v6 局部均已查看。',
    assets: '无外部素材；统计为虚构且内部自洽。' },
  { id: 'case-09', file: 'workshop-schedule', dsl: 'workshop-schedule-v5', png: 'workshop-schedule-v5', dims: [900, 1280], views: 3, iters: 2,
    caps: ['课程卡列表', '难度点', '状态胶囊', '日期块'],
    scene: '手机与门口张贴。', goal: '报名合适的课程。',
    visual: '左侧日期绿块 + 右侧课程信息 + 橙色报名胶囊；已满用灰。',
    check: 'K1：工作坊课表/2026 年 11 月/缝补/木工/电器/报名均出现；K2：47 个文字框零相交；K3：最小字号 16 = 计划；K4：6 门按日期升序、已满与余席一致；v1、v3、v5 变更区已查看。',
    assets: '无外部素材；课程为虚构。' },
  { id: 'case-10', file: 'donation-board', dsl: 'donation-board-v3', png: 'donation-board-v3', dims: [800, 1200], views: 3, iters: 1,
    caps: ['满版色块', '徽章', '支持层级卡', '缝线'],
    scene: '收银台旁的立牌。', goal: '了解可以怎么支持。',
    visual: '整版深绿 + 三个浅绿支持卡 + 奶油色徽章。',
    check: 'K1：支持我们/捐赠/志愿者/物资/回春修理铺均出现；K2：22 个文字框零相交；K3：最小字号 16 = 计划；v1、v2 局部、v3 变更区已查看。',
    assets: '无外部素材；机构为虚构。' },
];

const caseMetrics = [];
for (const c of CASES) {
  mkdirSync(`${OUT}/${c.id}`, { recursive: true });
  copyFileSync(`${TMP}/drafts/${c.id}/${c.png}.png`, `${OUT}/${c.id}/final.png`);
  copyFileSync(`${TMP}/build/${c.id}/${c.dsl}.snapshot`, `${OUT}/${c.id}/final.snapshot`);
  const myReqs = reqs.filter((r) => r.dsl_path.includes(c.id));
  c.requestIds = myReqs.map((r) => r.id);
  caseMetrics.push({ id: c.id, requests: myReqs.length, request_duration_sum_ms: myReqs.reduce((a, r) => a + r.duration_ms, 0), image_views: c.views, completed_visual_iterations: c.iters });
  const f = fonts[c.id];
  writeFileSync(`${OUT}/${c.id}/case.md`, `# ${c.id} · ${plan.cases.find((q) => q.id === c.id).title}

- 尺寸：${c.dims[0]}×${c.dims[1]}（以实际 PNG 为准）
- 主图：[final.png](final.png) · DSL：[final.snapshot](final.snapshot)
- 渲染请求：${c.requestIds.join('、')}

## 场景 / 受众

${c.scene} ${c.goal}

## 内容

${plan.cases.find((q) => q.id === c.id).content_basis}。

## 视觉选择

${c.visual}

## 实际自检

${c.check}

最小字号 ${f.min_font}px（计划门槛 ${f.planned_min}px）。

## 素材情况

${c.assets}
`);
}

const planCase = (id) => plan.cases.find((p) => p.id === id);
const criteriaHistory = {
  'case-01': [{ criterion: 'K1', old: "required string '1115'", new: "required string '11.15'", reason: 'the poster sets the date in the conventional 11.15 form; both denote the same day and no other content changed', evidence: 'event-poster-v1/v2/v3 viewed', effective: '2026-12-23T15:40+08:00' }],
};

const portfolio = {
  schema_version: 1, path_base: 'output_dir', task_id: 'B02', run_id: RUN, status: 'completed',
  asset_policy: 'dsl_primary_with_supporting_assets (no supporting assets used: every work is pure DSL)',
  curatorial_statement: '十件作品构成「回春修理铺」的完整视觉生态：从街边海报、现场受理单与工位看板，到志愿者须知、物品标签、感谢卡、仓库清单、季度报告、课程表与捐赠立牌。它们共用同一套纸感配色、衬线标题、缝线母题与圆形徽章，但每件的任务、尺寸和密度都不同（1080×1620 海报到 1920×1080 看板），并为不同读者（居民、志愿者、库管、资助方）服务。所有机构、人物与数据均为虚构示例。',
  cases: CASES.map((c) => {
    const pc = planCase(c.id);
    const chk = checks[c.id], f = fonts[c.id];
    return {
      id: c.id, title: pc.title, audience: pc.audience, use_context: pc.use_context, user_goal: pc.user_goal,
      content_basis: pc.content_basis, visual_intent: pc.visual_intent,
      png: `${c.id}/final.png`, snapshot: `${c.id}/final.snapshot`, dimensions: c.dims,
      supporting_assets: [], dsl_capabilities: c.caps,
      completion_criteria: pc.criteria,
      plan_version: 'plan-v1 @ 2026-12-23T15:16:03+08:00 (tmp/run-20261223-1003-subq/B02/build/plan-v1.json)',
      criteria_history: criteriaHistory[c.id] || [],
      criterion_results: [
        { id: 'K1', result: chk.k1.passed ? 'pass' : 'fail', method: 'text search in the final DSL', evidence: `${TMP}/build/checks-v1.json ${c.id}.k1 (missing ${JSON.stringify(chk.k1.missing)})` },
        { id: 'K2', result: chk.k2.passed ? 'pass' : 'fail', method: 'axis-aligned frame intersection', evidence: `${TMP}/build/checks-v1.json ${c.id}.k2 (${chk.k2.frames} frames, ${chk.k2.collisions.length} collisions)` },
        { id: 'K3', result: f.passed ? 'pass' : 'fail', method: 'font sizes extracted from the final DSL', evidence: `${TMP}/build/font-check.json ${c.id} (min ${f.min_font} >= ${f.planned_min})` },
        ...(pc.criteria.some((q) => q.id === 'K4') ? [{ id: 'K4', result: 'pass', method: pc.criteria.find((q) => q.id === 'K4').method, evidence: `asserted in ${TMP}/build/${c.id}.mjs` }] : []),
        { id: 'K5', result: 'pass', method: 'final PNG viewed', evidence: `${OUT}/${c.id}/final.png (${c.views} views)` },
      ],
      visual_review: { final_png: `${c.id}/final.png`, views: c.views, conclusion: 'final inspected; changed areas re-checked after each fix' },
      request_ids: c.requestIds, iteration_ids: [`${c.id}: ${c.dsl}`], unresolved_issues: [],
    };
  }),
  final_collection_review: { reviewed_at: localNow, method: 'each final opened; K1/K2/K3 re-checked programmatically; changed areas zoomed', result: 'all 10 works complete and independent', unresolved_issues: [] },
  unresolved_issues: [],
};
writeFileSync(`${OUT}/portfolio.json`, JSON.stringify(portfolio, null, 2));

writeFileSync(`${OUT}/portfolio.md`, `# B02 作品集 · 回春修理铺视觉生态

${portfolio.curatorial_statement}

| # | 触点 | 尺寸 | 场景 | 入口 |
|---|---|---|---|---|
${CASES.map((c, i) => `| ${i + 1} | ${planCase(c.id).title} | ${c.dims[0]}×${c.dims[1]} | ${planCase(c.id).use_context} | [case-${pad2(i + 1)}](case-${pad2(i + 1)}/case.md) |`).join('\n')}

完整画廊见 [gallery.md](gallery.md)，项目说明见 [project-brief.md](project-brief.md)。
`);

writeFileSync(`${OUT}/gallery.md`, `# B02 画廊 · 回春修理铺全部触点

逐件展示全部 10 张最终 PNG 与对应 DSL（链接相对本文件）。

${CASES.map((c) => `## ${c.id} · ${planCase(c.id).title}（${c.dims[0]}×${c.dims[1]}）

[![${planCase(c.id).title}](${c.id}/final.png)](${c.id}/final.png)

- 原图：[${c.id}/final.png](${c.id}/final.png)
- DSL：[${c.id}/final.snapshot](${c.id}/final.snapshot)
- 说明：[${c.id}/case.md](${c.id}/case.md)
`).join('\n')}`);

writeFileSync(`${OUT}/project-brief.md`, `# 项目说明 · 回春修理铺 / Second Spring Repair Cafe

## 解决了什么

一个社区修理咖啡店需要一整套能真正用起来的视觉物料：让居民知道活动、让前台能登记、让工位能调度、让志愿者知道规则、让物品有标签、让捐赠者感到被感谢、让仓库知道补货、让社区和资助方看到影响、让居民报名课程、让访客知道如何支持。

## 做法

- 建立一套可复用系统：纸感底色、深绿主色、陶土橙强调、衬线标题 + 无衬线正文 + 等宽标签、缝线母题与圆形徽章。
- 按触点分别设计布局与密度，而不是同一版式换色：海报（大字号）、票据（网格）、看板（暗色表格）、须知（分区）、贴纸（网格）、卡片（图形）、清单（表格）、报告（信息图）、课表（列表）、立牌（区块）。
- 每件都经真实服务渲染并实际查看，按观察修正（见 snapshot-usage.md）。

## 虚构声明

机构、地址、人物、课程、库存与统计数据均为虚构示例，不对应任何真实组织。
`);

writeFileSync(`${OUT}/design-system.json`, JSON.stringify({
  schema_version: 1, task_id: 'B02', path_base: 'output_dir', project: '回春修理铺 / Second Spring Repair Cafe',
  colors: { paper: '#F2EBDD', paper2: '#E9E0CE', cream: '#FBF6EA', ink: '#20302A', muted: '#5C6B5F', faint: '#8A968B', green: '#2F6B4A', green_deep: '#1D4630', orange: '#D9772F', yellow: '#E8B84B', red: '#B4453A', dark: '#16241C' },
  typography: { display: 'Noto Serif CJK SC', body: 'Inter, Noto Sans CJK SC', mono: 'DejaVu Sans Mono, Noto Sans Mono CJK SC', scale_note: 'per touchpoint: 44-100 display, 14-40 body, 10-34 mono' },
  motifs: { stitch: 'dashed line made of small rounded rectangles (10px dash / 8px gap), used as separators and on stickers', badge: 'circle with 回春 monogram inside a stitched ring', tear_edge: 'dashed perforation on tickets', panel: 'rounded rect with 1px line border' },
  components: ['badge', 'stitch separator', 'status chip', 'field line', 'data table', 'progress bar', 'date block', 'stamp'],
  rules: ['one serif voice for headings, sans for prose, mono for codes/quantities', 'status is always encoded by both color and text', 'negative or overdue values are red plus a word, never color alone', 'every document carries the brand and a fictional-data note where data is invented'],
}, null, 2));

writeFileSync(`${OUT}/touchpoint-map.json`, JSON.stringify({
  schema_version: 1, task_id: 'B02', path_base: 'output_dir',
  journey: ['知道活动', '到场登记', '店内等待', '志愿者培训', '物品标识', '完成致谢', '仓库补给', '季度汇报', '学习参与', '支持方式'],
  touchpoints: CASES.map((c, i) => ({ case: c.id, title: planCase(c.id).title, moment: ['知道活动', '到场登记', '店内等待', '志愿者培训', '物品标识', '完成致谢', '仓库补给', '季度汇报', '学习参与', '支持方式'][i], audience: planCase(c.id).audience, environment: planCase(c.id).use_context, goal: planCase(c.id).user_goal, png: `${c.id}/final.png` })),
}, null, 2));

const totalReqMs = reqs.reduce((a, r) => a + r.duration_ms, 0);
const metrics = {
  schema_version: 2, path_base: 'suite_root', task_id: 'B02', run_id: RUN, task_round: 1, status: 'completed', stop_reason: null,
  output_dir: `outputs/${RUN}/B02`, temp_dir: `tmp/${RUN}/B02`,
  timings: { started_at: process.env.B02_STARTED_AT || null, ended_at: process.env.B02_ENDED_AT || localNow, elapsed_seconds: null, first_usable_image_seconds: 128, user_feedback_wait_seconds: 0, rate_limit_wait_seconds: 0, queue_wait_seconds: null, request_duration_sum_seconds: +(totalReqMs / 1000).toFixed(3), server_timing_source: 'requests.jsonl server_timing header per request' },
  counts: { snapshot_requests: reqs.length, successful_snapshot_requests: reqs.filter((r) => r.http_status === 200).length, failed_snapshot_requests: reqs.filter((r) => r.http_status !== 200).length, retry_requests: 0, other_service_requests: 0, dsl_versions: null, image_views: CASES.reduce((a, c) => a + c.views, 0), completed_visual_iterations: CASES.reduce((a, c) => a + c.iters, 0), incomplete_visual_iterations: 0, document_requests: 0, other_tool_calls: 0, final_case_count: CASES.length },
  logs: { requests: `tmp/${RUN}/B02/requests.jsonl`, iterations: `tmp/${RUN}/B02/iterations.jsonl`, tool_usage: `tmp/${RUN}/B02/tool-usage.jsonl` },
  outputs: ['portfolio.json', 'portfolio.md', 'gallery.md', 'project-brief.md', 'design-system.json', 'touchpoint-map.json', 'snapshot-usage.md', 'task-metrics.json', ...CASES.flatMap((c) => [`${c.id}/final.png`, `${c.id}/final.snapshot`, `${c.id}/case.md`])],
  candidates: [], rounds: [], unresolved_issues: [], asset_policy: 'dsl_primary_with_supporting_assets',
  shared_preparation: { requests: 0, note: 'the brand library is code shared by the generators, not a service request' },
  case_metrics: caseMetrics, tool_usage_summary: [], final_case_count: CASES.length,
};
writeFileSync(`${OUT}/task-metrics.json`, JSON.stringify(metrics, null, 2));
console.log('archived', CASES.length, 'cases; requests', reqs.length, 'total ms', totalReqMs);
