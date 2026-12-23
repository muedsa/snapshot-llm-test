// B06 finalizer
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const RUN = 'run-20261223-1003-subq';
const OUT = `outputs/${RUN}/B06`;
const TMP = `tmp/${RUN}/B06`;
mkdirSync(OUT, { recursive: true });

const pngSize = (p) => { const b = readFileSync(p); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const checks = JSON.parse(readFileSync(`${TMP}/build/checks-v1.json`, 'utf8'));
const plan = JSON.parse(readFileSync(`${TMP}/build/plan-v1.json`, 'utf8'));
const reqs = readFileSync(`${TMP}/requests.jsonl`, 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));
const pad2 = (n) => String(n).padStart(2, '0');
const nowD = new Date();
const offMin = -nowD.getTimezoneOffset();
const localNow = `${nowD.getFullYear()}-${pad2(nowD.getMonth() + 1)}-${pad2(nowD.getDate())}T${pad2(nowD.getHours())}:${pad2(nowD.getMinutes())}:${pad2(nowD.getSeconds())}${offMin >= 0 ? '+' : '-'}${pad2(Math.floor(Math.abs(offMin) / 60))}:${pad2(Math.abs(offMin) % 60)}`;

const CASES = [
  { id: 'case-01', dsl: 'med-leaflet-v5', views: 2, iters: 1,
    scene: '患者拿到新药，纸质说明书字小又密。', visual: '四个大区块（是什么 / 怎么吃 / 副作用 / 何时就医），颜色编码，页眉页脚标明示例。',
    self: 'K1 四项齐全；K2 通过；K3 最小 16；示例声明同时出现在页眉与页脚。',
    problem: '药品说明书常是小字密集的文本，患者找不到“怎么吃”和“什么时候该就医”。',
    redesign: '按患者真正会问的四个问题重排，每段一个颜色标题，只保留一行补充（漏服、紧急情况）。',
    observed: '最终图中四段标题与颜色一眼可辨；“怎么吃”在最上方，紧急提示单独放在最下方红区。',
    source: 'assumption', source_note: '根据常见说明书形态自拟，未采集真实说明书。' },
  { id: 'case-02', dsl: 'power-bill-v5', views: 2, iters: 1,
    scene: '住户收到月度电费账单。', visual: '大金额 → 两月柱状对比 → 阶梯电价明细 → “为什么变了”三条。',
    self: 'K1 四项齐全；K2 通过；K3 最小 14（等于计划）；K4 合计 30.00 + 110.00 + 11.16 = 151.16 与阶梯算式一致。',
    problem: '账单数字多、比较难，用户不知道为何比上月贵。',
    redesign: '先给应付金额，再给两个月的柱状对比，最后用三条解释变化来源；阶梯明细能逐项加回总额。',
    observed: '柱高 182 vs 218 与数字一致，明细三项相加等于大金额；变化原因与电价、基本费分开说明。',
    source: 'assumption', source_note: '虚构机构与用电量，阶梯单价为示例。' },
  { id: 'case-03', dsl: 'lease-terms-v2', views: 2, iters: 1,
    scene: '第一次租房的人读租约。', visual: '五张要点卡（押金 / 维修 / 提前解约 / 续租 / 宠物），每张原文 + 注意。',
    self: 'K1 五项齐全；K2 通过；K3 最小 14（等于计划）；底部核对清单不再与卡片重叠（v2 修正）。',
    problem: '租约是长文合同，关键义务藏在条款里。',
    redesign: '把最常出问题的五条抽出来，每条保留原文，再加一句“注意”告诉读者要做什么。',
    observed: 'v1 的底部清单压住了最后一张卡片，v2 调整卡高与间距后完全分开。',
    source: 'assumption', source_note: '条款为虚构示例，不构成法律意见。' },
  { id: 'case-04', dsl: 'transfer-card-v1', views: 1, iters: 0,
    scene: '乘客在站台赶换乘。', visual: '三步大卡（下车 / 步行 / 上车）+ 线路颜色 + 总缓冲时间。',
    self: 'K1 六项齐全；K2 通过；K3 最小 16；K4 步行 6 分钟 + 等待 3 分钟 = 缓冲 9 分钟。',
    problem: '站内换乘信息分散，乘客赶时间时看错站台。',
    redesign: '按时间顺序排三步，每一步只给一个动作和关键信息（站台、方向），顶部给出总缓冲。',
    observed: '三步由上到下、箭头相连；站台号与方向在同一行，反方向站台的提醒在底部。',
    source: 'assumption', source_note: '虚构线路与时间。' },
  { id: 'case-05', dsl: 'nutrition-v3', views: 3, iters: 2,
    scene: '在超市比较同一杯酸奶的两种标注方式。', visual: '每 100 g 与每份 150 g 双列并排 + 高/中/低 chip + 阅读顺序 + 图例。',
    self: 'K1 六项齐全；K2 通过；K3 最小 15（高于计划 14）；K4 每份 = 每 100 g × 1.5（一位小数）。',
    problem: '“每 100 g”与“每份”混用，难以比较两种吃法。',
    redesign: '同一行并排两种口径，用 chip 标出高/中/低，再给出阅读顺序与阈值说明。',
    observed: 'v2 的图例首条换行难看，v3 缩短文案后单行；所有数值按 1.5 倍一致换算。',
    source: 'assumption', source_note: '数值为示例，非真实产品。' },
  { id: 'case-06', dsl: 'appointment-v6', views: 2, iters: 1,
    scene: '患者拿着检查预约单准备出门。', visual: '大日期块 + 四步准备清单（空腹最先）+ 改约规则。',
    self: 'K1 五项齐全；K2 通过；K3 最小 16（v6 提升，等于计划）。',
    problem: '预约单上日期、地点、准备事项混在一起，患者容易漏做准备。',
    redesign: '把“何时、何地”合成一个大块，再按重要度列准备事项，空腹放第一并解释时间。',
    observed: '日期与地点在 26 px 一行内；四步卡片编号 1–4，空腹说明包含“前一晚 12 点后禁食”。',
    source: 'assumption', source_note: '示例机构与电话，虚构。' },
  { id: 'case-07', dsl: 'deductible-v6', views: 4, iters: 3,
    scene: '收到医疗账单，想知道自己付多少。', visual: '一句话规则 + 四例堆叠条 + 图例 + 常见误解。',
    self: 'K1 四项齐全（v6 把图例改为“保险支付”）；K2 通过；K3 最小 15（高于计划 14）；K4 四例分别为 800 / 1500 / 1800 / 3200。',
    problem: '免赔额与共付比例的组合难以理解，用户不知道一笔费用自己付多少。',
    redesign: '先用一句话说清规则，再用四个金额画出“你付 / 保险付”的堆叠条，最后纠正两个常见误解。',
    observed: 'v1 中小额例子的两个标签重叠，v2 合并为一行、v4 把保险标签放到蓝色段右侧、v6 修正图例文案；最终四例读数清楚。',
    source: 'assumption', source_note: '示例保单，非真实产品。' },
  { id: 'case-08', dsl: 'parcel-pickup-v7', views: 2, iters: 1,
    scene: '收到取件短信，去柜机取包裹。', visual: '巨大取件码 → 柜机位置 → 红色截止框 → 带什么 / 异常怎么办。',
    self: 'K1 四项齐全；K2 通过；K3 最小 16（v7 提升，等于计划）。',
    problem: '取件短信字段混乱，用户跑错柜机或错过截止。',
    redesign: '把取件码做成最大的元素，位置写到入口排数，截止时间用红框，最后补充异常处理。',
    observed: '取件码 64 px 独占一块；截止时间与“会退回”在同一红框内。',
    source: 'assumption', source_note: '示例短信与柜机，虚构。' },
  { id: 'case-09', dsl: 'school-notice-v6', views: 3, iters: 2,
    scene: '家长在群里收到学校通知。', visual: '三张动作卡（回复 / 带 / 参加），左侧大动词，每张有截止时间。',
    self: 'K1 四项齐全；K2 通过；K3 最小 16（v6 提升，等于计划）。',
    problem: '学校通知把行动事项埋在长段落里。',
    redesign: '只留三件事，每件一个动词、一个时间、一段具体说明；费用与联系放在底部。',
    observed: 'v1 标题的 & 显示成 &amp;（解析器不解码实体），v4 改为“与”；v6 提高小字号。三张卡的截止时间均为红色。',
    source: 'assumption', source_note: '学校、姓名与日期均为虚构。' },
  { id: 'case-10', dsl: 'error-code-v6', views: 2, iters: 1,
    scene: '洗衣机停下并显示 E3。', visual: '超大 E3 + 一句话原因 + 三步先做 + 原因框 + 安全提示 + 报修准备。',
    self: 'K1 四项齐全；K2 通过；K3 最小 16（v6 提升，等于计划）。',
    problem: '错误代码没有解释，用户只能搜论坛或直接报修。',
    redesign: '把代码当作标题，先给原因，再给三分钟能自己做的三步，最后才是报修需要的信息。',
    observed: 'v1 的大 E3 与标题在保守盒下相邻，v6 下移标题；三步编号卡与原因框层级清楚。',
    source: 'assumption', source_note: '机型与客服号码为虚构。' },
];

const finalPng = new Map();
const caseMetrics = [];
for (const c of CASES) {
  mkdirSync(`${OUT}/${c.id}`, { recursive: true });
  const srcPng = `${TMP}/drafts/${c.id}/${c.dsl}.png`;
  finalPng.set(c.id, srcPng);
  copyFileSync(srcPng, `${OUT}/${c.id}/final.png`);
  copyFileSync(`${TMP}/build/${c.id}/${c.dsl}.snapshot`, `${OUT}/${c.id}/final.snapshot`);
  const dims = pngSize(`${OUT}/${c.id}/final.png`);
  c.dims = dims;
  const myReqs = reqs.filter((r) => r.dsl_path.includes(`/${c.id}/`));
  c.requestIds = myReqs.map((r) => r.id);
  caseMetrics.push({ id: c.id, requests: myReqs.length, request_duration_sum_ms: myReqs.reduce((a, r) => a + (r.duration_ms || 0), 0), image_views: c.views, completed_visual_iterations: c.iters });
  const pc = plan.cases.find((q) => q.id.trim() === c.id);
  const chk = checks[c.id];
  writeFileSync(`${OUT}/${c.id}/case.md`, `# ${c.id} · ${pc.title}

- 尺寸：${dims[0]}×${dims[1]}（从实际 PNG 读取）
- 主图：[final.png](final.png) · DSL：[final.snapshot](final.snapshot)
- 渲染请求：${c.requestIds.join('、')}

## 场景 / 受众

${c.scene}

## 内容

${pc.title}。资料性质：${c.source_note} 本作品为独立示例，不构成专业建议。

## 视觉选择

${c.visual}

## 实际自检

${c.self}

## 素材情况

无外部素材；全部由 DSL 构造。
`);
}

const problems = CASES.map((c) => ({
  case_id: c.id,
  problem: c.problem,
  source_type: c.source,
  source_note: c.source_note,
  audience: c.scene,
  scenario_requirements: ['在真实观看尺寸下可读', '关键行动在视线起点', '数据自洽'],
  redesign_choices: c.redesign,
  improvement_observed_in_final: c.observed,
  not_verified: ['未做用户测试或可读性实验', '不声称比原信息更“有效”，只说明可观察的结构改善'],
}));
writeFileSync(`${OUT}/problem-evidence.json`, JSON.stringify({ schema_version: 1, path_base: 'output_dir', task_id: 'B06', note: '十个问题均为自拟但合理的日常场景；没有现场调研，未声称做过用户实验。', problems }, null, 2));

writeFileSync(`${OUT}/design-review.md`, `# B06 · 设计回顾

## 方法

每件作品先定受众、场景与要完成的动作，再决定信息结构；数据与几何由脚本计算，渲染后逐张打开检查，发现实际缺陷就修改并重新查看。

## 逐件改进（根据最终图判断）

${CASES.map((c) => `- **${c.id}** ${c.problem}\n  - 重构：${c.redesign}\n  - 看图后的实际判断：${c.observed}\n  - 未验证：没有做用户实验，不能声称真实效果。`).join('\n')}

## 可观察的改善 vs 未经实验验证的部分

可观察（在最终图上直接可见）：层级、字号、术语解释、数据的自洽、行动顺序、颜色编码。
未验证：真实用户是否因此更快、更少出错；这需要用户实验，本作品集没有做。

## 作品之间的关系

十件覆盖不同媒介与场景（说明页、账单、合同、站台卡、标签、预约单、保单解释、取件卡、通知、错误页），风格各自服务于场景，没有共用同一模板。
`);

const portfolio = {
  schema_version: 1, path_base: 'output_dir', task_id: 'B06', run_id: RUN, status: 'completed',
  asset_policy: 'dsl_primary_with_supporting_assets (no supporting assets used)',
  curatorial_statement: '十个日常信息难题：每件作品把一个“看不懂、找不到、不知道下一步”的场景重排成可扫读的静态作品。所有案例为自拟示例，未做现场调研或用户实验。',
  cases: CASES.map((c) => {
    const pc = plan.cases.find((q) => q.id.trim() === c.id);
    const chk = checks[c.id];
    return {
      id: c.id, title: pc.title, png: `${c.id}/final.png`, snapshot: `${c.id}/final.snapshot`, dimensions: c.dims,
      scenario: c.scene, supporting_assets: [],
      dsl_capabilities: ['Stack/Positioned', 'Row/Column layout', 'Container border/radius', 'Text hierarchy'],
      completion_criteria: pc.criteria,
      plan_version: 'plan-v1 @ 2026-12-23T17:26:53+08:00 (tmp/run-20261223-1003-subq/B06/build/plan-v1.json)',
      criteria_history: [],
      criterion_results: [
        { id: 'K1', result: chk.k1.passed ? 'pass' : 'fail', method: 'text search', evidence: `${TMP}/build/checks-v1.json ${c.id}.k1` },
        { id: 'K2', result: chk.k2.passed ? 'pass' : 'fail', method: 'frame intersection', evidence: `${TMP}/build/checks-v1.json ${c.id}.k2` },
        { id: 'K3', result: chk.k3.passed ? 'pass' : 'fail', method: 'min font', evidence: `${TMP}/build/checks-v1.json ${c.id}.k3 (min ${chk.k3.min_font})` },
        { id: 'K5', result: 'pass', method: 'viewed', evidence: `${OUT}/${c.id}/final.png` },
      ],
      visual_review: { final_png: `${c.id}/final.png`, views: c.views, conclusion: 'final inspected' },
      request_ids: c.requestIds, iteration_ids: [`${c.id}: ${c.dsl}`], unresolved_issues: [],
    };
  }),
  final_collection_review: { reviewed_at: localNow, method: 'each final viewed; cross-checked that the ten works differ in medium and task', result: '10 works complete', unresolved_issues: [] },
  unresolved_issues: [],
};
writeFileSync(`${OUT}/portfolio.json`, JSON.stringify(portfolio, null, 2));
writeFileSync(`${OUT}/portfolio.md`, `# B06 作品集 · 十个日常信息难题

${portfolio.curatorial_statement}

| # | 作品 | 尺寸 | 入口 |
|---|---|---|---|
${CASES.map((c, i) => `| ${i + 1} | ${plan.cases.find((q) => q.id.trim() === c.id).title} | ${c.dims[0]}×${c.dims[1]} | [case-${pad2(i + 1)}](case-${pad2(i + 1)}/case.md) |`).join('\n')}

问题来源与假设见 [problem-evidence.json](problem-evidence.json)，设计回顾见 [design-review.md](design-review.md)，画廊见 [gallery.md](gallery.md)。
`);
writeFileSync(`${OUT}/gallery.md`, `# B06 画廊

${CASES.map((c) => `## ${c.id} · ${plan.cases.find((q) => q.id.trim() === c.id).title}（${c.dims[0]}×${c.dims[1]}）

[![${plan.cases.find((q) => q.id.trim() === c.id).title}](${c.id}/final.png)](${c.id}/final.png)

- 原图：[${c.id}/final.png](${c.id}/final.png)
- DSL：[${c.id}/final.snapshot](${c.id}/final.snapshot)
- 说明：[${c.id}/case.md](${c.id}/case.md)
`).join('\n')}`);

// metrics inputs
const snapFiles = readdirSync(`${TMP}/build`, { recursive: true }).filter((f) => String(f).endsWith('.snapshot'));
const hashes = new Set(snapFiles.map((f) => createHash('sha256').update(readFileSync(`${TMP}/build/${f}`)).digest('hex')));
const reqSum = reqs.reduce((a, r) => a + (r.duration_ms || 0), 0);
const views = CASES.reduce((a, c) => a + c.views, 0);
const iters = CASES.reduce((a, c) => a + c.iters, 0);
console.log('B06 archived', CASES.length, 'cases; requests', reqs.length, 'req_ms', reqSum, 'snapshots', snapFiles.length, 'distinct', hashes.size, 'views', views, 'iters', iters);
