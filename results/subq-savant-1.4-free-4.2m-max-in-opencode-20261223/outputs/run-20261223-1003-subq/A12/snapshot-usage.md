# A12 · 四断点完整内容视觉系统 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 说明 |
|---|---|
| [mobile.png](mobile.png) / [mobile.snapshot](mobile.snapshot) | 360×800 单列 |
| [tablet.png](tablet.png) / [tablet.snapshot](tablet.snapshot) | 768×1024 双列卡片 |
| [desktop.png](desktop.png) / [desktop.snapshot](desktop.snapshot) | 1440×900 左英雄区 + 右卡片 |
| [stage.png](stage.png) / [stage.snapshot](stage.snapshot) | 1920×1080 顶部英雄区 + 3×2 卡片 |
| [design-tokens.json](design-tokens.json) | 颜色、四断点字号、间距、组件规则 |
| [content-map.json](content-map.json) | 每个必显字段在四画布的原文/显示文本/文字盒/字号/完整性；C1–C6 映射 |
| [snapshot-usage.md](snapshot-usage.md) | 本报告 |
| [task-metrics.json](task-metrics.json) | 请求、版本、看图与耗时统计 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A12/`。

## 内容完整性

所有 21 个必显字段（title、subtitle、date、time、location、cta、website + 6×title + 6×detail）在四个画布中逐字完整显示，无省略号、缩写或改写；date 与 time 在同一行显示但在映射中分别记录。卡片 ID C1–C6 作为追踪元数据同时印出。

## 设计系统

- 统一色彩（深底 `#0B1220`、表面 `#101A2B`、强调青 `#2DD4BF` 等）与层级（眉题 → 主标题 → 副标题 → 元信息 → 卡片 → CTA → 网站）。
- 同一核心构件（圆环、描边圆角框、左侧色条卡片、实心 CTA 胶囊）在四个断点重排：手机 1 列、平板 2×3、桌面左右分栏、大屏上下分区。
- 字号：手机正文 16、卡标题 18；平板/桌面/大屏正文 20–28、主标题 56/64/96（≥40）。
- 安全边距：手机 16，其余 32（大屏 64）。

## 逐图自检

| 画布 | 结果 | 观察与处理 |
|---|---|---|
| mobile | 通过 | v1 圆环压住标题（且绘制在文字上方）→ v2 缩小移到右上角并置于文字下层。 |
| tablet | 通过 | v1 下半部空、卡片偏矮 → v2 卡高 120、底部圆环平衡。 |
| desktop | 通过 | v1 下方空 → v2 卡高 160、英雄区拉开。 |
| stage | 通过 | v1 右侧卡片列只占上半 → v2 改为顶部英雄区 + 全宽 3×2 卡片场。 |

四个最终 PNG 均已实际打开查看，尺寸分别为 360×800、768×1024、1440×900、1920×1080。

## 未解决事项

无。文字盒为生成器计算的布局盒（非字形紧框），并在 `content-map.json` 顶部注明；实际观看已确认无重叠与裁切。
