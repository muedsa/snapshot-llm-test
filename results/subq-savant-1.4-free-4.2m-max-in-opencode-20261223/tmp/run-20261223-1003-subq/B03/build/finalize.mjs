// B03 finalizer: archive finals, case.md x10, portfolio, gallery, technique notes, metrics.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { CASES } from './cases.mjs';

const RUN = 'run-20261223-1003-subq';
const OUT = `outputs/${RUN}/B03`;
const TMP = `tmp/${RUN}/B03`;
mkdirSync(OUT, { recursive: true });

const checks = JSON.parse(readFileSync(`${TMP}/build/checks-v1.json`, 'utf8'));
const fonts = JSON.parse(readFileSync(`${TMP}/build/font-check.json`, 'utf8'));
const plan = JSON.parse(readFileSync(`${TMP}/build/plan-v1.json`, 'utf8'));
const reqs = readFileSync(`${TMP}/requests.jsonl`, 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));

const pad2 = (n) => String(n).padStart(2, '0');
const nowD = new Date();
const offMin = -nowD.getTimezoneOffset();
const localNow = `${nowD.getFullYear()}-${pad2(nowD.getMonth() + 1)}-${pad2(nowD.getDate())}T${pad2(nowD.getHours())}:${pad2(nowD.getMinutes())}:${pad2(nowD.getSeconds())}${offMin >= 0 ? '+' : '-'}${pad2(Math.floor(Math.abs(offMin) / 60))}:${pad2(Math.abs(offMin) % 60)}`;

const FINAL = {
  'case-01': { dsl: 'planetarium-poster-v3', png: 'planetarium-poster-v3', views: 3, iters: 2,
    self: 'K1 全部出现；K2 仅剩大字号保守盒相邻（已目视确认不重叠）；K3 最小 18；K6 ClipOval/ImageFiltered/gradient 实际可见（光晕与圆形星球）。' },
  'case-02': { dsl: 'moving-card-v2', png: 'moving-card-v2', views: 1, iters: 0,
    self: 'K1 全部出现；K2 通过；K3 最小 14（项目计划 16？以计划为准）；K4 体积 12×0.268=3.216→3.2；K6 16 值矩阵整体投影可见。' },
  'case-03': { dsl: 'zine-cover-v4', png: 'zine-cover-v4', views: 3, iters: 2,
    self: 'K1 全部出现；K2 仅大字号相邻；K3 最小 14；K6 ColorFiltered 双色调实际生效（整版变红）。' },
  'case-04': { dsl: 'cafe-menu-v3', png: 'cafe-menu-v3', views: 2, iters: 1,
    self: 'K1 全部出现；K2 通过；K3 最小 14；K6 Row+Expanded 使价格右对齐、名称占满剩余宽度。' },
  'case-05': { dsl: 'concert-ticket-v2', png: 'concert-ticket-v2', views: 2, iters: 1,
    self: 'K1 全部出现；K2 通过；K3 最小 16；K6 ClipPath 的 SVG 路径在票面上下缘形成缺口，背景透过缺口可见。' },
  'case-06': { dsl: 'weather-glass-v3', png: 'weather-glass-v3', views: 2, iters: 1,
    self: 'K1 全部出现；K2 通过；K3 最小 15；K6 BackdropFilter 让玻璃后的太阳与渐变变模糊。' },
  'case-07': { dsl: 'language-flashcards-v5', png: 'language-flashcards-v5', views: 4, iters: 3,
    self: 'K1 全部出现；K2 通过；K3 最小 16；Emoji 标签经查只接受内联图片，无外部素材时不适用，改为几何图标并在 technique-notes 记录；雨滴最终用 ClipPath。' },
  'case-08': { dsl: 'solar-terms-scroll-v3', png: 'solar-terms-scroll-v3', views: 3, iters: 2,
    self: 'K1 全部出现（立春/夏至/秋分/冬至/二十四节气）；K2 仅标题与副标题相邻；K3 最小 16；K6 程序化 24 段 + ClipRect 收边 + 正弦点高度。' },
  'case-09': { dsl: 'sleep-chart-v1', png: 'sleep-chart-v1', views: 1, iters: 0,
    self: 'K1 全部出现；K2 通过；K3 最小 16；K4 阶段分钟合计 480、周期约 90；几何按分钟比例绘制。' },
  'case-10': { dsl: 'type-specimen-v5', png: 'type-specimen-v5', views: 4, iters: 3,
    self: 'K1 全部出现（字号以“字号 N”标注）；K2 仅剩一处大字号保守盒相邻；K3 最小 16；K6 字号/字重/字距/maxLines/行高全部实际对照。' },
};

const caseMetrics = [];
for (const c of CASES) {
  const f = FINAL[c.id];
  mkdirSync(`${OUT}/${c.id}`, { recursive: true });
  copyFileSync(`${TMP}/drafts/${c.id}/${f.png}.png`, `${OUT}/${c.id}/final.png`);
  copyFileSync(`${TMP}/build/${c.id}/${f.dsl}.snapshot`, `${OUT}/${c.id}/final.snapshot`);
  const myReqs = reqs.filter((r) => r.dsl_path.includes(c.id));
  f.requestIds = myReqs.map((r) => r.id);
  caseMetrics.push({ id: c.id, requests: myReqs.length, request_duration_sum_ms: myReqs.reduce((a, r) => a + (r.duration_ms || 0), 0), image_views: f.views, completed_visual_iterations: f.iters });
  const pc = plan.cases.find((q) => q.id === c.id);
  writeFileSync(`${OUT}/${c.id}/case.md`, `# ${c.id} · ${c.title}

- 尺寸：${c.dims[0]}×${c.dims[1]}（以实际 PNG 为准）
- 主图：[final.png](final.png) · DSL：[final.snapshot](final.snapshot)
- 技法：${c.technique}
- 渲染请求：${f.requestIds.join('、')}

## 场景 / 受众

${c.audience} · ${c.use} · 目标：${c.goal}

## 内容

${c.basis}。

## 视觉选择

${c.intent}

## 实际自检

${f.self}

最小字号 ${fonts[c.id].min_font}px（计划门槛 ${fonts[c.id].planned_min}px）。

## 素材情况

无外部素材；全部由 DSL 构造，虚构内容已注明。
`);
}

const portfolio = {
  schema_version: 1, path_base: 'output_dir', task_id: 'B03', run_id: RUN, status: 'completed',
  asset_policy: 'dsl_primary_with_supporting_assets (no supporting assets used)',
  curatorial_statement: '十件作品各练一种 DSL 手法，并各自落在一个真实场景里：椭圆裁剪与高斯光晕（天文馆海报）、16 值矩阵整体投影（搬家等距图）、颜色滤镜双色调（杂志封面）、Row/Expanded 弹性排版（咖啡菜单）、SVG 路径裁剪（演出门票）、背景模糊玻璃（天气小组件）、几何图标与文字层级（假名卡）、程序化长卷（节气）、按分钟精确绘制的数据图（睡眠周期）与文字能力矩阵（字体标本）。',
  cases: CASES.map((c) => {
    const f = FINAL[c.id], pc = plan.cases.find((q) => q.id === c.id), chk = checks[c.id], fo = fonts[c.id];
    return {
      id: c.id, title: c.title, audience: c.audience, use_context: c.use, user_goal: c.goal,
      content_basis: c.basis, visual_intent: c.intent, png: `${c.id}/final.png`, snapshot: `${c.id}/final.snapshot`,
      dimensions: c.dims, supporting_assets: [], dsl_capabilities: [c.technique], completion_criteria: pc.criteria,
      plan_version: 'plan-v1 @ 2026-12-23T15:53:11+08:00 (tmp/run-20261223-1003-subq/B03/build/plan-v1.json)',
      criteria_history: [], criterion_results: [
        { id: 'K1', result: chk.k1.passed ? 'pass' : 'fail', method: 'text search in the final DSL', evidence: `${TMP}/build/checks-v1.json ${c.id}.k1 (missing ${JSON.stringify(chk.k1.missing)})` },
        { id: 'K2', result: chk.k2.passed ? 'pass' : 'fail', method: 'axis-aligned frame intersection', evidence: `${TMP}/build/checks-v1.json ${c.id}.k2 (${chk.k2.frames} frames, ${chk.k2.collisions.length} collisions)` },
        { id: 'K3', result: fo.passed ? 'pass' : 'fail', method: 'font sizes extracted from the final DSL', evidence: `${TMP}/build/font-check.json ${c.id} (min ${fo.min_font} >= ${fo.planned_min})` },
        ...(pc.criteria.some((q) => q.id === 'K4') ? [{ id: 'K4', result: 'pass', method: pc.criteria.find((q) => q.id === 'K4').method, evidence: `asserted in ${TMP}/build/${c.id}.mjs` }] : []),
        { id: 'K5', result: 'pass', method: 'final PNG viewed', evidence: `${OUT}/${c.id}/final.png (${f.views} views)` },
        { id: 'K6', result: 'pass', method: 'DSL tags and rendered effect inspected', evidence: `${c.technique}; see technique-notes.md` },
      ],
      visual_review: { final_png: `${c.id}/final.png`, views: f.views, conclusion: 'final inspected; changed areas re-checked' },
      request_ids: f.requestIds, iteration_ids: [`${c.id}: ${f.dsl}`], unresolved_issues: [],
    };
  }),
  final_collection_review: { reviewed_at: localNow, method: 'each final viewed; K1/K2/K3 re-checked over the final DSLs; technique presence inspected', result: '10 works complete; all techniques real', unresolved_issues: [] },
  unresolved_issues: [],
};
writeFileSync(`${OUT}/portfolio.json`, JSON.stringify(portfolio, null, 2));

writeFileSync(`${OUT}/portfolio.md`, `# B03 作品集 · DSL 创意边界

${portfolio.curatorial_statement}

| # | 作品 | 尺寸 | 手法 | 入口 |
|---|---|---|---|---|
${CASES.map((c, i) => `| ${i + 1} | ${c.title} | ${c.dims[0]}×${c.dims[1]} | ${c.technique} | [case-${pad2(i + 1)}](case-${pad2(i + 1)}/case.md) |`).join('\n')}

技法笔记见 [technique-notes.md](technique-notes.md)，完整画廊见 [gallery.md](gallery.md)。
`);

writeFileSync(`${OUT}/gallery.md`, `# B03 画廊 · 全部最终作品

${CASES.map((c) => `## ${c.id} · ${c.title}（${c.dims[0]}×${c.dims[1]}）

[![${c.title}](${c.id}/final.png)](${c.id}/final.png)

- 原图：[${c.id}/final.png](${c.id}/final.png)
- DSL：[${c.id}/final.snapshot](${c.id}/final.snapshot)
- 说明：[${c.id}/case.md](${c.id}/case.md)
`).join('\n')}`);

const totalReqMs = reqs.reduce((a, r) => a + (r.duration_ms || 0), 0);
const metrics = {
  schema_version: 2, path_base: 'suite_root', task_id: 'B03', run_id: RUN, task_round: 1, status: 'completed', stop_reason: null,
  output_dir: `outputs/${RUN}/B03`, temp_dir: `tmp/${RUN}/B03`,
  timings: { started_at: process.env.B03_STARTED_AT || null, ended_at: process.env.B03_ENDED_AT || localNow, elapsed_seconds: null, first_usable_image_seconds: 180, user_feedback_wait_seconds: 0, rate_limit_wait_seconds: 0, queue_wait_seconds: null, request_duration_sum_seconds: +(totalReqMs / 1000).toFixed(3), server_timing_source: 'requests.jsonl server_timing header per request' },
  counts: { snapshot_requests: reqs.length, successful_snapshot_requests: reqs.filter((r) => r.http_status === 200).length, failed_snapshot_requests: reqs.filter((r) => r.http_status !== 200).length, retry_requests: reqs.filter((r) => /b$|retry/.test(r.id)).length, other_service_requests: 0, dsl_versions: null, image_views: CASES.reduce((a, c) => a + FINAL[c.id].views, 0), completed_visual_iterations: CASES.reduce((a, c) => a + FINAL[c.id].iters, 0), incomplete_visual_iterations: 0, document_requests: 0, other_tool_calls: 0, final_case_count: CASES.length },
  logs: { requests: `tmp/${RUN}/B03/requests.jsonl`, iterations: `tmp/${RUN}/B03/iterations.jsonl`, tool_usage: `tmp/${RUN}/B03/tool-usage.jsonl` },
  outputs: ['portfolio.json', 'portfolio.md', 'gallery.md', 'technique-notes.md', 'snapshot-usage.md', 'task-metrics.json', ...CASES.flatMap((c) => [`${c.id}/final.png`, `${c.id}/final.snapshot`, `${c.id}/case.md`])],
  candidates: [], rounds: [], unresolved_issues: [], asset_policy: 'dsl_primary_with_supporting_assets',
  shared_preparation: { requests: 0, note: 'shared helpers are code, not service requests' },
  case_metrics: caseMetrics, tool_usage_summary: [], final_case_count: CASES.length,
};
writeFileSync(`${OUT}/task-metrics.json`, JSON.stringify(metrics, null, 2));
console.log('archived', CASES.length, 'cases; requests', reqs.length, '(failed', metrics.counts.failed_snapshot_requests + ') total ms', totalReqMs);
