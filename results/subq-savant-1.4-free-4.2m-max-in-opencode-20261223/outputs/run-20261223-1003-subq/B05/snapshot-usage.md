# B05 · 分药灯 Pillight · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付概览

| # | 画面 | 尺寸 | 入口 |
|---|---|---|---|
| 01 | 药盒设备说明 | 1200×900 | [case-01](case-01/case.md) |
| 02 | 今日服药 | 390×844 | [case-02](case-02/case.md) |
| 03 | 相互作用警告 | 390×844 | [case-03](case-03/case.md) |
| 04 | 药房标签扫描 | 390×844 | [case-04](case-04/case.md) |
| 05 | 家属状态 | 430×932 | [case-05](case-05/case.md) |
| 06 | 就诊摘要 | 794×1123 | [case-06](case-06/case.md) |
| 07 | 夜间大字号 | 390×844 | [case-07](case-07/case.md) |
| 08 | 服药历史 | 800×600 | [case-08](case-08/case.md) |
| 09 | 缺药补货 | 390×844 | [case-09](case-09/case.md) |
| 10 | 开箱卡 | 1000×700 | [case-10](case-10/case.md) |

入口：[portfolio.md](portfolio.md) · [portfolio.json](portfolio.json) · [gallery.md](gallery.md) · [product-brief.md](product-brief.md) · [journey.json](journey.json)。
过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/B05/`。

## 产品与旅程

面向多药老人的药盒 + App：开箱 → 扫标签 → 今日服药 → 夜间 → 相互作用 → 家属 → 补货 → 历史 → 就诊摘要 → 设备说明。跨屏共用同一组事实（患者王秀兰、5 种药、今日 2 段 4 粒、依从率 89.29% = 25/28），由 `b05-data.mjs` 统一提供。

## 真实文档应用

- 手机壳层（状态栏/标签栏/Home 指示条）、药丸胶囊图标（旋转圆角矩形）、圆盘与条形、等宽数字、A4 文档网格。
- 字体：Noto Serif CJK SC、Inter / Noto Sans CJK SC、DejaVu Sans Mono。

## 逐件看图与修改

共 18 次看图。主要修改：
- 今日服药：主按钮压住了第二行药名 → 卡片加高、按钮下移。
- 扫描页：标签模拟的最小字号 12 → 16。
- 家属页：本周点阵 14 → 16。
- 夜间页：时钟 16 → 18。
- 共享头部：标题与副标题间距 4px。

## 边界与假设

- 未做真实用户测试；医疗内容为示例，不构成建议（图上与文档中已注明）。
- 设备为概念设计；界面为静态画面。

## 未解决事项

无。
