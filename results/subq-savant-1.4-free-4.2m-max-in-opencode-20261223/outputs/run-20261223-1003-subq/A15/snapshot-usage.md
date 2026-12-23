# A15 · 复杂界面视觉复刻 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 说明 |
|---|---|
| [reconstructed.png](reconstructed.png) | 1440×900，服务真实 PNG |
| [reconstructed.snapshot](reconstructed.snapshot) | 与 PNG 同名的完整 DSL |
| [reconstruction-audit.json](reconstruction-audit.json) | 12 个锚点的参考估计/重建实际/分量误差/方法/证据，颜色判断与视觉检查 |
| [comparison.md](comparison.md) | 可测误差与残余差异说明 |
| [snapshot-usage.md](snapshot-usage.md) | 本报告 |
| [task-metrics.json](task-metrics.json) | 请求、版本、看图与耗时统计 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A15/`（测量脚本、参考/重建锚点 JSON、v1–v3 DSL 与 PNG）。

## 方法

- 观察公开 `reference.png`：用 PIL 颜色判据与扫描线测量锚点（从未嵌入或裁切参考图）。
- 用同一测量脚本测量重建 PNG，误差是渲染差异而不是方法差异。
- 12 个锚点：侧栏右边界、导航选中框、主标题字形左上、三张 KPI 卡、净收入图表卡、零线左端点、最后一根柱顶部中心、活动卡、项目表格卡、最后一行状态标签。
- 结果：**12/12 通过**，最大误差 2px（容差 ±8px），覆盖画布四象限。
- 图表：6 根柱的 x 位置与参考逐柱一致（357 + 101·i，宽 54），零线 y=549，网格线 5 条与参考同 y（405/441/477/513/549）。

## 结构与信息

侧栏（品牌、四项导航、工作区卡）、标题/副标题/Export report、三张 KPI、净收入柱图（6 月、刻度 0–120、单位 ¥ thousand）、团队活动（3 条）、最近项目表（3 行，状态 In progress / Review / Done 依次）。

## 逐图自检

| 版本 | 请求 | 结果 | 观察与处理 |
|---|---|---|---|
| v1 | A15-req-0001 | 基本可用 | 颜色为估计值；缺少零线网格。 |
| v2 | A15-req-0002 | 需修改 | 颜色按参考采样匹配；零线仍只有标签。 |
| v3 | A15-req-0003 | 通过 | 画出零线后 5 条网格与参考同 y。 |
| final | A15-req-0004 | 通过 | 输出目录同名 DSL 重新渲染，1440×900，并重新测量锚点。 |

## 未解决事项

字体不同导致字形宽度差异（已在 comparison.md 说明）；不声称逐像素完全复刻。
