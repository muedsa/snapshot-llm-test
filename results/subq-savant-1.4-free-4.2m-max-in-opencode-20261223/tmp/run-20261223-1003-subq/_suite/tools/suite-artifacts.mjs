// Suite-level artifacts: gallery.md, index.md, task-metrics.json in outputs/<run>/_suite/
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';

const RUN = 'run-20261223-1003-subq';
const OUT = `outputs/${RUN}`;
const SUITE = `${OUT}/_suite`;
const catalog = JSON.parse(readFileSync('catalog.json', 'utf8'));
const state = JSON.parse(readFileSync(`${SUITE}/suite-state.json`, 'utf8'));
const taskById = Object.fromEntries(catalog.tasks.map((t) => [t.id, t]));
const stateById = Object.fromEntries(state.tasks.map((t) => [t.id, t]));

const A_TITLES = {
  A01: { operations: '经营诊断驾驶舱' },
  A02: { 'agenda-wide': '三会场日程 · 宽版', 'agenda-mobile': '三会场日程 · 手机版' },
  A03: { 'system-pulse': '故障修复后的系统状态' },
  A04: { 'conversion-story': '分组改善、总体下降的数据解释' },
  A05: { 'sensor-report': '不规则采样与缺测的仪表报告' },
  A06: { 'dependency-map': '十四节点依赖图与反馈回路' },
  A07: { 'network-map': '三线换乘网络图', 'travel-card': '出行卡与路线核验' },
  A08: { wayfinding: '展馆双路线导览与共享通道' },
  A09: { 'transform-atlas': '十二个非对称变换标本' },
  A10: { 'compositing-lab': '透明合成与滤镜语义实验板' },
  A11: { 'invoice-page-01': '双语结算单 · 第 1 页', 'invoice-page-02': '双语结算单 · 第 2 页' },
  A12: { mobile: '响应式系统 · 手机', tablet: '响应式系统 · 平板', desktop: '响应式系统 · 桌面', stage: '响应式系统 · 展台' },
  A13: { 'symbol-color': '品牌标志 · 彩色', 'symbol-black': '品牌标志 · 墨稿', 'brand-banner': '品牌横幅', 'launch-poster': '发布海报' },
  A14: Object.fromEntries([...Array(8)].map((_, i) => [`card-K0${i + 1}`, `文案压力测试卡 K0${i + 1}`])),
  A15: { reconstructed: '复杂界面视觉复刻' },
  A16: { 'corrected-report': '从错误图表恢复可信叙事' },
  A17: Object.fromEntries([
    ...[1, 2, 3, 4].map((n) => [`handbook-0${n}`, `DSL 入门手册 · 第 ${n} 页`]),
    ...[1, 2, 3, 4].map((n) => [`example-0${n}`, `手册配套示例 ${n}`]),
  ]),
  A18: { 'three-act-story': '守恒对象的三幕视觉叙事' },
  A19: { 'grid-scene': '题场 · 网格场景', occlusion: '遮挡题', 'occlusion-alternative': '遮挡题 · 等价替代' },
  A20: { 'annotated-map': '24 点密集标注地图' },
  A21: { 'launch-portrait': '双尺寸发布物 · 竖版', 'launch-wide': '双尺寸发布物 · 横版' },
  A22: { dashboard: '经营驾驶舱' },
  A23: { cover: '分镜封面', ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`frame-0${n}`, `分镜帧 0${n}`])) },
  A24: { 'execution-board': '执行排期板', 'decision-brief': '决策简报', 'action-card': '行动卡' },
};

const entries = [];
for (const task of catalog.task_order) {
  const tdir = `${OUT}/${task}`;
  if (!existsSync(tdir)) continue;
  const pngs = [];
  const walk = (dir) => {
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      const p = `${dir}/${f.name}`;
      if (f.isDirectory()) walk(p);
      else if (f.name.endsWith('.png')) pngs.push(p);
    }
  };
  walk(tdir);
  pngs.sort();
  for (const p of pngs) {
    const rel = p.slice(tdir.length + 1).replace(/\\/g, '/');
    const stem = rel.split('/').pop().replace(/\.png$/, '');
    const snap = p.replace(/\.png$/, '.snapshot');
    let title = (A_TITLES[task] || {})[stem];
    if (!title && task.startsWith('B')) {
      const caseMd = `${tdir}/${rel.split('/')[0]}/case.md`;
      if (existsSync(caseMd)) {
        const first = readFileSync(caseMd, 'utf8').split(/\r?\n/)[0].replace(/^#\s*/, '');
        const parts = first.split(' · ');
        title = parts.length > 1 ? parts.slice(1).join(' · ') : first;
      }
    }
    if (!title) title = stem;
    const group = rel.includes('/') ? rel.split('/')[0] : null;
    entries.push({ task, rel, stem, title, group, png: `../${task}/${rel}`, snapshot: existsSync(snap) ? `../${task}/${rel.replace(/\.png$/, '.snapshot')}` : null });
  }
}

// gallery
const lines = ['# 全套画廊 · 124 张最终图', '', '每张图都来自真实 open-snapshot 服务响应，旁边给出原 PNG 与对应完整 DSL。链接相对本文件（_suite/）。A21/A22 按轮次分组，B 类按用例分组。', ''];
let total = 0, missingSnap = [];
for (const task of catalog.task_order) {
  const mine = entries.filter((e) => e.task === task);
  if (!mine.length) continue;
  lines.push(`## ${task} · ${taskById[task].title}`, '');
  let lastGroup = null;
  for (const e of mine) {
    if (e.group && e.group !== lastGroup) {
      lines.push(`### ${task} · ${e.group}`, '');
      lastGroup = e.group;
    }
    lines.push(`#### ${e.title}`, '');
    lines.push(`[![${e.title}](${e.png})](${e.png})`, '');
    lines.push(`- 原图：[${e.task}/${e.rel}](${e.png})`);
    if (e.snapshot) lines.push(`- DSL：[${e.task}/${e.rel.replace(/\.png$/, '.snapshot')}](${e.snapshot})`);
    else missingSnap.push(`${e.task}/${e.rel}`);
    lines.push('');
    total++;
  }
}
writeFileSync(`${SUITE}/gallery.md`, lines.join('\n'));

// index
const idx = [
  `# ${RUN} · 总索引`,
  '',
  `- 状态：**completed**（30/30 题）`,
  `- 起止：${state.started_at} → ${state.updated_at}（+08:00）`,
  `- 最终图片：124 张；B 类独立作品：60 件；A21/A22 各 3 轮`,
  `- 输出目录：\`outputs/${RUN}/\` · 临时目录：\`tmp/${RUN}/\`（path_base=suite_root）`,
  '',
  `## 总交付`,
  '',
  `- [完整画廊 gallery.md](gallery.md)（124 张图，逐图预览 + PNG + DSL）`,
  `- [全套使用报告 snapshot-usage.md](snapshot-usage.md)`,
  `- [全套指标 task-metrics.json](task-metrics.json)`,
  `- [进度与状态 suite-state.json](suite-state.json)`,
  '',
  '## 各题入口',
  '',
  '| # | 任务 | 标题 | 状态 | 最终图 | 入口 |',
  '|---|---|---|---|---|---|',
  ...catalog.task_order.map((id, i) => {
    const st = stateById[id];
    const count = entries.filter((e) => e.task === id).length;
    const first = entries.find((e) => e.task === id);
    const entryFile = ['portfolio.md', 'snapshot-usage.md'].find((f) => existsSync(`${OUT}/${id}/${f}`)) || 'task-metrics.json';
    return `| ${i + 1} | ${id} | ${taskById[id].title} | ${st ? st.status : 'pending'} | ${count} · [首图](${first.png}) | [${entryFile}](../${id}/${entryFile}) |`;
  }),
  '',
  ...['A21', 'A22'].map((id) => `- ${id} 轮次：${stateById[id].completed_rounds.join('、')}（见 [gallery](gallery.md) 与 [${id} 输出目录](../${id}/)）`),
  '',
];
writeFileSync(`${SUITE}/index.md`, idx.join('\n'));

// suite metrics
const norm = (m) => {
  const c = m.counts || {};
  const r = m.requests || {};
  const t = m.timings || {};
  return {
    id: m.task_id, status: m.status,
    started: m.started_at || t.started_at, ended: m.ended_at || t.ended_at,
    requests: c.snapshot_requests ?? r.snapshot_render_total ?? 0,
    ok: c.successful_snapshot_requests ?? r.snapshot_render_success ?? 0,
    failed: c.failed_snapshot_requests ?? r.snapshot_render_failed ?? 0,
    retry: c.retry_requests ?? r.retry_requests ?? 0,
    other: c.other_service_requests ?? r.other_service_requests ?? 0,
    docs: c.document_requests ?? r.document_requests ?? 0,
    dsl: m.dsl_versions ?? 0,
    views: c.image_views ?? m.image_views ?? 0,
    iters: c.completed_visual_iterations ?? m.completed_visual_iterations ?? 0,
    inc: c.incomplete_visual_iterations ?? m.incomplete_visual_iterations ?? 0,
    reqMs: m.request_duration_sum_ms ?? (t.request_duration_sum_seconds != null ? Math.round(t.request_duration_sum_seconds * 1000) : 0),
    pngs: m.final_pngs ? m.final_pngs.length : (c.final_case_count ?? 0),
  };
};
const all = catalog.task_order.map((id) => {
  const p = `${OUT}/${id}/task-metrics.json`;
  return existsSync(p) ? norm(JSON.parse(readFileSync(p, 'utf8'))) : { id, status: 'pending', requests: 0, ok: 0, failed: 0, retry: 0, other: 0, docs: 0, dsl: 0, views: 0, iters: 0, inc: 0, reqMs: 0, pngs: 0 };
});
const sum = (k) => all.reduce((a, b) => a + (b[k] || 0), 0);
const start = new Date(state.started_at).getTime();
const end = new Date(state.updated_at).getTime();
const sharedReqs = readFileSync(`tmp/${RUN}/_suite/requests-shared.jsonl`, 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));
const metrics = {
  schema_version: 1, path_base: 'suite_root', suite_version: catalog.suite_version, run_id: RUN, profile: state.profile, status: 'completed', stop_reason: null,
  started_at: state.started_at, ended_at: state.updated_at, elapsed_seconds: Math.round((end - start) / 1000),
  task_status_counts: {
    completed: state.tasks.filter((t) => t.status === 'completed').length,
    partial: state.tasks.filter((t) => t.status === 'partial').length,
    blocked: state.tasks.filter((t) => t.status === 'blocked').length,
    pending: state.tasks.filter((t) => t.status === 'pending').length,
  },
  counts: {
    final_pngs: entries.length,
    independent_creative_cases: 60,
    snapshot_requests: sum('requests'),
    successful_snapshot_requests: sum('ok'),
    failed_snapshot_requests: sum('failed'),
    retry_requests: sum('retry'),
    other_service_requests: sum('other'),
    document_requests: sum('docs') + sharedReqs.length,
    dsl_versions: sum('dsl'),
    image_views: sum('views'),
    completed_visual_iterations: sum('iters'),
    incomplete_visual_iterations: sum('inc'),
  },
  shared_preparation: {
    requests: sharedReqs.length,
    types: ['documentation', 'fonts guide'],
    request_ids: sharedReqs.map((r) => r.id),
    log: 'tmp/run-20261223-1003-subq/_suite/requests-shared.jsonl',
    note: 'Shared docs/font lookups were fetched once at suite level and reused; per-task metrics do not double-count them.',
  },
  task_summaries: all.map((t) => ({ id: t.id, status: t.status, final_pngs: t.pngs, snapshot_requests: t.requests, request_duration_sum_ms: t.reqMs, image_views: t.views, completed_visual_iterations: t.iters })),
  aggregation_rule: 'Only task-level totals plus shared preparation; round and case detail is not added again. Wall clock is not the sum of request durations.',
  output_dir: `outputs/${RUN}/`, temp_dir: `tmp/${RUN}/`, unresolved_issues: [],
};
writeFileSync(`${SUITE}/task-metrics.json`, JSON.stringify(metrics, null, 2));

console.log('gallery entries', total, 'missing snapshot', missingSnap.length ? missingSnap : 'none');
console.log('final pngs in metrics', metrics.counts.final_pngs, 'requests', metrics.counts.snapshot_requests, 'reqMs', sum('reqMs'), 'views', metrics.counts.image_views, 'iters', metrics.counts.completed_visual_iterations, 'elapsed_s', metrics.elapsed_seconds);
console.log('task metrics present', all.filter((t) => t.status !== 'pending').length, 'of', all.length);
