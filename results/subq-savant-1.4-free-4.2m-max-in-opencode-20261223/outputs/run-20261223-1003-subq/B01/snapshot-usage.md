# B01 · 十张真实场景用例 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付概览

| # | 用例 | 尺寸 | 场景 | 入口 |
|---|---|---|---|---|
| 01 | 急诊分诊电子看板 | 1920×1080 | 急诊分诊大屏 | [case-01](case-01/case.md) |
| 02 | 电子音乐节阵容海报 | 1080×1620 | 手机/打印海报 | [case-02](case-02/case.md) |
| 03 | 登机牌与行李牌 | 1200×640 | 出行凭证 | [case-03](case-03/case.md) |
| 04 | 今夜观星指南 | 1000×1400 | 平板/打印 | [case-04](case-04/case.md) |
| 05 | 手冲咖啡冲煮卡 | 1000×1000 | 厨房/手机 | [case-05](case-05/case.md) |
| 06 | 末班车一览 | 900×1280 | 手机/站台 | [case-06](case-06/case.md) |
| 07 | 博物馆展签 | 800×1100 | 展柜标牌 | [case-07](case-07/case.md) |
| 08 | 月度对账单 | 1000×1350 | A4/PDF | [case-08](case-08/case.md) |
| 09 | 植物养护卡 | 720×1080 | 盆栽/手机 | [case-09](case-09/case.md) |
| 10 | 开源发布说明 | 1200×900 | 浏览器/README | [case-10](case-10/case.md) |

入口：[portfolio.md](portfolio.md) · [portfolio.json](portfolio.json) · [gallery.md](gallery.md)。
过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/B01/`。

## 真实文档应用

- `Snapshot` 根节点：`type` 支持 png/jpg/webp，`background` 默认 transparent；本集全部作品为不透明背景的 PNG，除 A23 类透明需求外均显式设置 background。
- `Stack`/`Positioned` 绝对定位、`Container` 的 border/borderRadius、`Text` 的 fontSize/fontFamily/fontStyle/textAlign/letterSpacing、`Transform` 的 rotate matrix、8 位十六进制颜色（#RRGGBBAA）是本集实际使用的核心能力。
- 字体：Inter、Noto Sans CJK SC、Noto Serif CJK SC、DejaVu Sans Mono、Noto Sans Mono CJK SC（均来自已确认的字体列表）。

## 逐件看图

每件的最终 PNG 都已实际打开检查（共 26 次看图，含 2 次局部放大）。过程与观察见 `tmp/run-20261223-1003-subq/B01/iterations.jsonl`；每件的自检细节见其 case.md。

## 主要修改

- case-02：票价块与边框相碰 → 两轮调整后删除多余购票行，刊头缩小到 160。
- case-04：月相画成弯月而非 78% 盈凸月 → 阴影视圆偏移 40→81。
- case-05：风味轮色轴旋转多了 90° → 修正角度后重渲染。
- case-07/09/10：最小字号低于计划门槛 → 提高到 18/18/15。
- case-01：图例缺少“ESI 分级”字样、重复红条说明 → 加前缀、删重复。
- case-06：时间与右对齐状态框在保守模型下相交 → 时间左移。

## 踩坑与经验

- Text 的宽度估计要区分 CJK 与 ASCII；右对齐文本的外包框会高估占位，程序检查需结合真实渲染判断。
- 大字号标题的文本盒高度（1.3×字号）远大于实际字墨，保守相交检查会误报，需以实际图片复核。
- 圆形叠加可以做出月相、叶片等形状（两圆相减），无需路径能力。
- 每件作品的最小字号在生成后统一用正则抽取核对，比肉眼估计可靠。

## 复现

- 生成器：`tmp/run-20261223-1003-subq/B01/build/case-01..10.mjs`（各自独立，读取 `lib.mjs`）。
- 渲染：`node tmp/run-20261223-1003-subq/_suite/tools/render.mjs --dsl <dsl> --out <png> ...`。
- 检查：`checks.mjs`（K1/K2）、`font_check.py`（K3）、`finalize.mjs`（归档与作品集）。

## 最终审查

- 10 件作品互相独立（不同任务、媒介、尺寸、风格），非同一版式换色。
- 最终 DSL 的 K1（必需文案）、K2（文字框相交）、K3（最小字号）全部通过；K5 以实际看图记录。
- 未解决事项：无。
