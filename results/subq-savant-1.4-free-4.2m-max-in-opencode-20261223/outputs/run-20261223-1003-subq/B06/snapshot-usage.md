# B06 · 十个日常信息难题 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付概览

| # | 作品 | 尺寸 | 入口 |
|---|---|---|---|
| 01 | 药品说明书 · 一看就懂 | 900×1200 | [case-01](case-01/case.md) |
| 02 | 电费账单 · 为什么变了 | 1000×1300 | [case-02](case-02/case.md) |
| 03 | 租约要点 · 五条看懂 | 1200×900 | [case-03](case-03/case.md) |
| 04 | 换乘卡 | 800×1100 | [case-04](case-04/case.md) |
| 05 | 营养标签对比 | 900×900 | [case-05](case-05/case.md) |
| 06 | 检查预约单 | 700×1000 | [case-06](case-06/case.md) |
| 07 | 保险免赔额 · 谁付多少 | 1100×850 | [case-07](case-07/case.md) |
| 08 | 快递取件卡 | 600×900 | [case-08](case-08/case.md) |
| 09 | 家长通知 · 先做三件事 | 800×1050 | [case-09](case-09/case.md) |
| 10 | 洗衣机错误代码 E3 | 700×1000 | [case-10](case-10/case.md) |

入口：[portfolio.md](portfolio.md) · [portfolio.json](portfolio.json) · [gallery.md](gallery.md) · [problem-evidence.json](problem-evidence.json) · [design-review.md](design-review.md)。
过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/B06/`。

## 真实文档应用

- Positioned 绝对定位的信息层级、Container 边框与圆角、Text 多级字号与字重、等宽数字对齐、Row/Column 的局部块。
- 字体：Noto Serif CJK SC（标题）、Inter / Noto Sans CJK SC（正文）、DejaVu Sans Mono（取件码、金额、编号）。

## 每件的看图记录

共 23 次看图、13 个完整视觉迭代（逐条见 `tmp/run-20261223-1003-subq/B06/iterations.jsonl`）。主要修改：

- 租约：底部清单压住最后一张卡片 → 缩短卡高、上移间距。
- 保险：小额例子的“自付/保险”标签重叠 → 合并零保险行、保险标签移到蓝色段右侧；图例改为要求的“保险支付”。
- 家长通知：标题 `&` 显示为 `&amp;`（解析器不解码实体）→ 改为“与”。
- 营养标签：图例首条换行只剩一个“大” → 缩短文案。
- 药品说明、预约单、取件卡、错误代码：最小字号低于计划 → 提升到 16 并复查。

## 踩坑

1. **HTML 实体**：文本中的 `&` 不会被解码，会原样显示 `&amp;`；用 CDATA 或改写。
2. **生成脚本括号**：长行嵌套 `els.push(pos(txt(...), {...}))` 容易少一个右括号；本任务用逐行括号平衡脚本先自查再渲染。
3. **保守文本盒**：K2 用 `1.3 × fontSize` 估算高度，会报告实际不重叠的相邻项；逐个看图判断后再决定是否调整。

## 素材与假设

全部纯 DSL，无外部素材。十个问题均为自拟但合理的日常场景（虚构机构、人物、号码与数据），没有做现场调研或用户实验，也没有声称做过；医疗、法律、保险内容均为示例，不构成建议。

## 复现

`node tmp/run-20261223-1003-subq/B06/build/b06-a.mjs` 与 `b06-b.mjs` 生成 DSL，`tmp/run-20261223-1003-subq/_suite/tools/render.mjs` 渲染；最终版本在 `portfolio.json` 的 `iteration_ids` 中列出。

## 未解决事项

无阻塞项。未经用户验证是明确的边界，不是隐藏缺陷。
