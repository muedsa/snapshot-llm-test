# B03 · DSL 创意边界 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付概览

| # | 作品 | 尺寸 | 手法 | 入口 |
|---|---|---|---|---|
| 01 | 天文馆放映海报 | 1080×1620 | ClipOval + 高斯光晕 + 渐变 | [case-01](case-01/case.md) |
| 02 | 搬家空间估算卡 | 1200×900 | 16 值矩阵整体等距投影 | [case-02](case-02/case.md) |
| 03 | 独立杂志封面 | 1000×1400 | ColorFiltered 双色调 | [case-03](case-03/case.md) |
| 04 | 咖啡馆菜单 | 900×1200 | Row + Expanded 弹性列 | [case-04](case-04/case.md) |
| 05 | 演出门票 | 1200×520 | ClipPath SVG 路径缺口 | [case-05](case-05/case.md) |
| 06 | 天气玻璃卡 | 800×800 | BackdropFilter 磨砂玻璃 | [case-06](case-06/case.md) |
| 07 | 语言学习抽认卡 | 1000×700 | 文字层级 + 几何图标 + ClipPath | [case-07](case-07/case.md) |
| 08 | 二十四节气长卷 | 1600×600 | 程序化构图 + ClipRect + Opacity | [case-08](case-08/case.md) |
| 09 | 睡眠周期图 | 1080×1350 | 按分钟精确计算几何 | [case-09](case-09/case.md) |
| 10 | 字体标本 | 1200×1600 | Text 字号/字重/字距/行高/截断 | [case-10](case-10/case.md) |

入口：[portfolio.md](portfolio.md) · [portfolio.json](portfolio.json) · [gallery.md](gallery.md) · [technique-notes.md](technique-notes.md)。
过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/B03/`。

## 真实文档应用

- `ClipPath`（SVG d 路径，含 A 圆弧）、`ClipOval`、`ClipRRect`、`ClipRect`：实际用于星球、水滴、票根缺口、长卷收边。
- `Transform` 的 16 值列主序矩阵：用于整体等距投影。
- `ColorFiltered`（color + Skia blendMode）、`ImageFiltered`（sigma 高斯模糊）、`BackdropFilter`：分别用于双色调、光晕、玻璃。
- `Row` + `Expanded`、`Text` 的 letterSpacing/height/maxLines/overflow：用于菜单与字体标本。
- 边界发现：`Emoji` 标签只接受 url/dataUri 内联表情图片，不是字体字形（已改用几何图标并记录）。

## 逐件看图

共 27 次看图（含局部与变更区）；每件的最终图均已实际查看，详见 case.md 与 `iterations.jsonl`。

## 实战问题

- case-08 v1：嵌套 Stack 内误用画布坐标，整条内容下移并被裁剪 → 改为栈内局部坐标。
- case-07：水滴用两圆一菱形失败两次 → 改用 ClipPath 路径。
- case-03：标题奶油色落在奶油色纸面上 → 改墨色。
- case-06/01/05/08/10：大字号文本的 1.3× 行高保守框相邻 → 能挪的已挪开；剩余 1–2px 的模型提示经目视确认不重叠，如实记录为“保守模型提示，视觉无重叠”。
- 一次网络错误（fetch failed，非 DSL 问题），同一 DSL 重试成功。

## 复现

- 生成器：`tmp/run-20261223-1003-subq/B03/build/case-01..10.mjs`（共享 `lib-b02.mjs`）。
- 检查：`checks.mjs`（K1/K2）、`font_check.py`（K3）、`finalize.mjs`（归档与作品集）。

## 最终审查

- 十件作品各自解决不同任务、媒介与尺寸不同；技法真实存在且服务于内容。
- K1 全部通过；K3 全部达到计划门槛；K2 有少量保守模型提示（见上）并已目视确认。
- 未解决事项：无。
