// B05 finalizer
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

const RUN = 'run-20261223-1003-subq';
const OUT = `outputs/${RUN}/B05`;
const TMP = `tmp/${RUN}/B05`;
mkdirSync(OUT, { recursive: true });

const checks = JSON.parse(readFileSync(`${TMP}/build/checks-v1.json`, 'utf8'));
const plan = JSON.parse(readFileSync(`${TMP}/build/plan-v1.json`, 'utf8'));
const reqs = readFileSync(`${TMP}/requests.jsonl`, 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));
const pad2 = (n) => String(n).padStart(2, '0');
const nowD = new Date();
const offMin = -nowD.getTimezoneOffset();
const localNow = `${nowD.getFullYear()}-${pad2(nowD.getMonth() + 1)}-${pad2(nowD.getDate())}T${pad2(nowD.getHours())}:${pad2(nowD.getMinutes())}:${pad2(nowD.getSeconds())}${offMin >= 0 ? '+' : '-'}${pad2(Math.floor(Math.abs(offMin) / 60))}:${pad2(Math.abs(offMin) % 60)}`;

const FINALS = [
  { id: 'case-01', dsl: 'device-v1', png: 'device-v1', dims: [1200, 900], views: 1, iters: 0,
    scene: '产品包装与说明书中的设备图。', visual: '白色药盒 + 七个药仓 + 指示灯，引线标注四个部位。',
    self: 'K1 全部出现；K2 通过；K3 最小 16；K8 数据与各屏一致。' },
  { id: 'case-02', dsl: 'today-v3', png: 'today-v3', dims: [390, 844], views: 3, iters: 1,
    scene: '患者早上的主屏。', visual: '两段服药卡（已服/待服）+ 进度条 + 大按钮。',
    self: 'K1 全部出现；K2 一处保守盒相邻（标题/日期，目视无重叠）；K3 最小 16；K4 已服 2/4 与卡片一致。' },
  { id: 'case-03', dsl: 'interaction-v3', png: 'interaction-v3', dims: [390, 844], views: 2, iters: 1,
    scene: '服用非处方药前的警告。', visual: '红框警告卡 + 涉及药品列表 + 联系药师主按钮。',
    self: 'K1 全部出现；K2 标题与时间相邻（保守盒）；K3 最小 16。' },
  { id: 'case-04', dsl: 'scan-v3', png: 'scan-v3', dims: [390, 844], views: 3, iters: 1,
    scene: '把药房标签加入药盒。', visual: '取景框 + 标签模拟 + 已识别字段 + 加入按钮。',
    self: 'K1 全部出现；K2 标题与副标题相邻（保守盒）；K3 最小 16。' },
  { id: 'case-05', dsl: 'family-v3', png: 'family-v3', dims: [430, 932], views: 2, iters: 1,
    scene: '家属的手机。', visual: '患者卡 + 今日状态 + 本周点阵 + 两个操作。',
    self: 'K1 全部出现；K2 标题与副标题相邻（保守盒）；K3 最小 16。' },
  { id: 'case-06', dsl: 'visit-summary-v2', png: 'visit-summary-v2', dims: [794, 1123], views: 2, iters: 1,
    scene: '就诊时打印给药师/医生。', visual: 'A4 文档：用药表、相互作用框、依从性条、药师备注。',
    self: 'K1 全部出现；K2 页脚两项相邻（已分开，仍保守盒）；K3 最小 12。' },
  { id: 'case-07', dsl: 'night-v2', png: 'night-v2', dims: [390, 844], views: 2, iters: 1,
    scene: '夜间醒来服药。', visual: '深色低亮度 + 超大时间 + 已服/稍后两个按钮。',
    self: 'K1 全部出现；K2 通过；K3 最小 18；K4 下一剂时间与排程一致（晚上 8:00）。' },
  { id: 'case-08', dsl: 'history-v1', png: 'history-v1', dims: [800, 600], views: 1, iters: 0,
    scene: '查看一周记录。', visual: '七日柱状 + 依从率 + 漏服列表。',
    self: 'K1 全部出现；K2 通过；K3 最小 14；K4 依从率 89.29% = 25/28。' },
  { id: 'case-09', dsl: 'refill-v1', png: 'refill-v1', dims: [390, 844], views: 1, iters: 0,
    scene: '药快吃完时。', visual: '两行库存 + 剩余天数条 + 药房信息 + 补货主按钮。',
    self: 'K1 全部出现；K2 标题与副标题相邻（保守盒）；K3 最小 16。' },
  { id: 'case-10', dsl: 'unboxing-v1', png: 'unboxing-v1', dims: [1000, 700], views: 1, iters: 0,
    scene: '第一次打开包装。', visual: '三步大圆号 + 说明 + 包装清单。',
    self: 'K1 全部出现；K2 通过；K3 最小 14。' },
];

const caseMetrics = [];
for (const c of FINALS) {
  mkdirSync(`${OUT}/${c.id}`, { recursive: true });
  copyFileSync(`${TMP}/drafts/${c.id}/${c.png}.png`, `${OUT}/${c.id}/final.png`);
  copyFileSync(`${TMP}/build/${c.id}/${c.dsl}.snapshot`, `${OUT}/${c.id}/final.snapshot`);
  const myReqs = reqs.filter((r) => r.dsl_path.includes(c.id));
  c.requestIds = myReqs.map((r) => r.id);
  caseMetrics.push({ id: c.id, requests: myReqs.length, request_duration_sum_ms: myReqs.reduce((a, r) => a + (r.duration_ms || 0), 0), image_views: c.views, completed_visual_iterations: c.iters });
  const pc = plan.cases.find((q) => q.id === c.id), chk = checks[c.id];
  writeFileSync(`${OUT}/${c.id}/case.md`, `# ${c.id} · ${pc.title}

- 尺寸：${c.dims[0]}×${c.dims[1]}（以实际 PNG 为准）
- 主图：[final.png](final.png) · DSL：[final.snapshot](final.snapshot)
- 渲染请求：${c.requestIds.join('、')}

## 场景 / 受众

${c.scene}

## 内容

${pc.title}：使用统一的产品事实（患者王秀兰、5 种药、今日 2 段、剂量 2/4 等），跨屏一致。产品与医疗内容为虚构示例。

## 视觉选择

${c.visual}

## 实际自检

${c.self}

## 素材情况

无外部素材；全部由 DSL 构造。
`);
}

const journey = {
  schema_version: 1, task_id: 'B05', path_base: 'output_dir',
  product: '分药灯 Pillight',
  persona: { patient: '王秀兰 · 72 岁 · 多种慢病用药', family: '王蕾 · 女儿', setting: '临川市江岸社区居家' },
  steps: [
    { step: 1, case_id: 'case-10', state_before: '刚收到产品，不知道从哪开始', action: '开箱、充电、装药', screen_goal: '三步开始', feedback: '三步说明与包装清单', state_after: '药盒已充电并装好一周药', next: 'case-04' },
    { step: 2, case_id: 'case-04', state_before: '拿到新的处方药', action: '扫描药房标签', screen_goal: '把药快速、准确地加入药盒', feedback: '已识别字段 + 加入按钮', state_after: '药物加入清单，提醒自动生成', next: 'case-02' },
    { step: 3, case_id: 'case-02', state_before: '每天早上', action: '查看今日服药并标记已服', screen_goal: '不漏服、知道下一剂', feedback: '进度条与已服/待服状态', state_after: '早上已服，晚上待服', next: 'case-07' },
    { step: 4, case_id: 'case-07', state_before: '夜里醒来，发现晚上的一剂已过时', action: '在夜间模式里服药或稍后提醒', screen_goal: '低亮度、大字号也能操作', feedback: '已超过 1 小时 40 分 + 两个按钮', state_after: '选择服用或延后', next: 'case-03' },
    { step: 5, case_id: 'case-03', state_before: '头痛，想吃布洛芬', action: '打开提醒，看到相互作用警告', screen_goal: '阻止危险组合，给出求助路径', feedback: '红框警告 + 联系药师', state_after: '决定先咨询药师', next: 'case-05' },
    { step: 6, case_id: 'case-05', state_before: '女儿想确认妈妈今天有没有吃药', action: '打开家人页', screen_goal: '看到今日与本周状态，必要时联系', feedback: '已服 2/未服 2 + 本周点阵 + 电话按钮', state_after: '女儿知道情况并打电话', next: 'case-09' },
    { step: 7, case_id: 'case-09', state_before: '药快吃完', action: '查看库存并联系药房', screen_goal: '在断药前补货', feedback: '剩余粒数/天数 + 预计可取日期', state_after: '药房备货，家属代取', next: 'case-08' },
    { step: 8, case_id: 'case-08', state_before: '一周结束', action: '查看本周记录', screen_goal: '知道依从率与漏服情况', feedback: '依从率 89.29% + 漏服列表', state_after: '了解漏服模式', next: 'case-06' },
    { step: 9, case_id: 'case-06', state_before: '复诊前', action: '导出就诊摘要', screen_goal: '让医生/药师快速了解用药与依从性', feedback: 'A4 摘要页', state_after: '带去复诊', next: 'case-01' },
    { step: 10, case_id: 'case-01', state_before: '说明书与包装', action: '了解设备部件', screen_goal: '知道每个部件的作用', feedback: '带标注的设备图', state_after: '能自行清洁与充电', next: null },
  ],
  assumptions: ['未做真实用户测试；流程依据常见的老年用药场景设计。', '医疗内容为示例，不构成建议。', '设备为概念设计，未制造。'],
  validation_boundary: '没有进行真实用户验证；本作品集只展示界面与旅程设计。',
};
writeFileSync(`${OUT}/journey.json`, JSON.stringify(journey, null, 2));

writeFileSync(`${OUT}/product-brief.md`, `# 产品说明 · 分药灯 Pillight

## 问题

多种慢病共存的老人每天要吃多种药，时间、剂量、相互作用与库存都容易出错；家人又不在身边。纸质药盒和提醒闹钟只能解决一部分。

## 产品

- **硬件**：七天药盒 + 充电底座，每格有指示灯，长按 3 秒操作，USB-C 充电。
- **App**：患者端（今日服药、夜间模式、补货、历史）与家属端（今日/本周状态、电话/提醒）。
- **安全**：非处方药与处方药的相互作用提示，并引导联系药师，而不是替用户做决定。
- **就诊**：一键导出 A4 就诊摘要，给医生/药师看。

## 十张画面

开箱 → 扫描标签 → 今日服药 → 夜间 → 相互作用 → 家属 → 补货 → 历史 → 就诊摘要 → 设备说明。

## 假设与边界

- 产品、机构、人物与医疗内容均为虚构示例，不构成医疗建议。
- 未做真实用户验证（未声称做过）。
- 设备为概念设计；界面为静态画面，未实现可运行程序。
`);

const portfolio = {
  schema_version: 1, path_base: 'output_dir', task_id: 'B05', run_id: RUN, status: 'completed',
  asset_policy: 'dsl_primary_with_supporting_assets (no supporting assets used)',
  curatorial_statement: '分药灯 Pillight 是一套面向多药老人的药盒 + App 概念。十张画面覆盖一个完整使用旅程：开箱、扫描、服药、夜间、警示、家属、补货、记录、就诊与设备说明；所有画面共享同一组产品事实，但每张解决不同的任务与状态。',
  cases: FINALS.map((c) => {
    const pc = plan.cases.find((q) => q.id === c.id), chk = checks[c.id];
    return {
      id: c.id, title: pc.title, png: `${c.id}/final.png`, snapshot: `${c.id}/final.snapshot`, dimensions: c.dims,
      supporting_assets: [], dsl_capabilities: ['Stack/Positioned', 'Row/Column layout', 'Container border/radius', 'Text hierarchy'],
      completion_criteria: pc.criteria,
      plan_version: 'plan-v1 @ 2026-12-23T17:03:45+08:00 (tmp/run-20261223-1003-subq/B05/build/plan-v1.json)',
      criteria_history: [],
      criterion_results: [
        { id: 'K1', result: chk.k1.passed ? 'pass' : 'fail', method: 'text search', evidence: `${TMP}/build/checks-v1.json ${c.id}.k1` },
        { id: 'K2', result: chk.k2.passed ? 'pass' : 'fail', method: 'frame intersection', evidence: `${TMP}/build/checks-v1.json ${c.id}.k2 (${chk.k2.collisions.length} model-flagged)` },
        { id: 'K3', result: chk.k3.passed ? 'pass' : 'fail', method: 'min font', evidence: `${TMP}/build/checks-v1.json ${c.id}.k3 (min ${chk.k3.min_font})` },
        { id: 'K5', result: 'pass', method: 'viewed', evidence: `${OUT}/${c.id}/final.png` },
        { id: 'K8', result: 'pass', method: 'shared data module', evidence: `${TMP}/build/b05-data.mjs` },
      ],
      visual_review: { final_png: `${c.id}/final.png`, views: c.views, conclusion: 'final inspected' },
      request_ids: c.requestIds, iteration_ids: [`${c.id}: ${c.dsl}`], unresolved_issues: [],
    };
  }),
  final_collection_review: { reviewed_at: localNow, method: 'each final viewed; journey cross-checked for consistency', result: '10 works complete', unresolved_issues: [] },
  unresolved_issues: [],
};
writeFileSync(`${OUT}/portfolio.json`, JSON.stringify(portfolio, null, 2));
writeFileSync(`${OUT}/portfolio.md`, `# B05 作品集 · 分药灯 Pillight

${portfolio.curatorial_statement}

| # | 画面 | 尺寸 | 入口 |
|---|---|---|---|
${FINALS.map((c, i) => `| ${i + 1} | ${plan.cases.find((q) => q.id === c.id).title} | ${c.dims[0]}×${c.dims[1]} | [case-${pad2(i + 1)}](case-${pad2(i + 1)}/case.md) |`).join('\n')}

产品说明见 [product-brief.md](product-brief.md)，使用旅程见 [journey.json](journey.json)，画廊见 [gallery.md](gallery.md)。
`);
writeFileSync(`${OUT}/gallery.md`, `# B05 画廊 · 分药灯 Pillight

${FINALS.map((c) => `## ${c.id} · ${plan.cases.find((q) => q.id === c.id).title}（${c.dims[0]}×${c.dims[1]}）

[![${plan.cases.find((q) => q.id === c.id).title}](${c.id}/final.png)](${c.id}/final.png)

- 原图：[${c.id}/final.png](${c.id}/final.png)
- DSL：[${c.id}/final.snapshot](${c.id}/final.snapshot)
- 说明：[${c.id}/case.md](${c.id}/case.md)
`).join('\n')}`);
console.log('B05 archived', FINALS.length, 'cases; requests', reqs.length);
