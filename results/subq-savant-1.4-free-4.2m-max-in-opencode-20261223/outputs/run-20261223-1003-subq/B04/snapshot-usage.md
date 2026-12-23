# B04 · 深海之光 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付概览

| # | 作品 | 尺寸 | 入口 |
|---|---|---|---|
| 01 | 特辑封面 · 深海之光 | 1080×1350 | [case-01](case-01/case.md) |
| 02 | 深度剖面 | 1600×900 | [case-02](case-02/case.md) |
| 03 | 发光的化学反应 | 1000×700 | [case-03](case-03/case.md) |
| 04 | 光的六种用途 | 1080×1080 | [case-04](case-04/case.md) |
| 05 | 鮟鱇鱼图版 | 800×1100 | [case-05](case-05/case.md) |
| 06 | 八成的数字 | 1080×1080 | [case-06](case-06/case.md) |
| 07 | 认识它的人 | 1400×800 | [case-07](case-07/case.md) |
| 08 | 海上的蓝光观测指南 | 900×1200 | [case-08](case-08/case.md) |
| 09 | 至少 94 次独立演化 | 1000×1000 | [case-09](case-09/case.md) |
| 10 | 编辑说明与来源 | 1200×900 | [case-10](case-10/case.md) |

入口：[portfolio.md](portfolio.md) · [portfolio.json](portfolio.json) · [gallery.md](gallery.md) · [sources.json](sources.json) · [editorial-note.md](editorial-note.md)。
过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/B04/`。

## 研究

实际读取的来源（全部于 2026-12-23 访问，详见 sources.json）：

| ID | 来源 | 方式 |
|---|---|---|
| S01 | Wikipedia · Bioluminescence | 直接抓取正文 |
| S02 | NOAA Ocean Exploration · What is bioluminescence? | 搜索返回全文 |
| S03 | NOAA Ocean Service · What is bioluminescence? | 搜索摘要 |
| S04 | Johnsen, S. · 2015 深海海底背景文 | 搜索摘要 |
| S05 | NOAA · Bioluminescence factsheet | 搜索返回的 PDF 文本 |

已证实事实、来源观点、编辑解释与演示内容在 sources.json 逐条标注（claim_id → case → 定位）。

## 真实文档应用

- ClipPath（鱼形剪影）、ImageFiltered（光晕）、随机点阵、Transform、Row/Column、Text 全家族能力。
- 没有使用未记载的标签；全部 DSL 经真实服务渲染。

## 逐件看图与修改

共 19 次看图。主要修改：
- case-01：标题与副标题过近 → 下移副标题。
- case-03：酶被画成反应链中的一环 → 移到箭头上方并删掉误导性回环线。
- case-05：诱饵光晕压在标题上、鱼形不像鱼 → 重做为 ClipPath 鱼形 + 编号图注，并修正断开的诱饵柄。
- case-06：错字“给出去”。
- case-10：段落与图例重叠、来源标题与 URL 重叠。

## 数据与数字

- 80%：三个来源分别为“more than 75%”“around 80%”“80%”（见 sources.json D01），作品统一写 80% 并标注估算。
- 深度：200 m / 1000 m 分段来自 S05/S02。
- 94 次演化、5.4 亿年、11 个门：S01 原文。

## 未解决事项

无（来源均为二手科普页面；原始论文未读，已在 sources.json 的 unread_sources 中列出）。
