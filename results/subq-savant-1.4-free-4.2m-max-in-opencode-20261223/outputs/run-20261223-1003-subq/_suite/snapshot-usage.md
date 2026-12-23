# 全套使用报告 · run-20261223-1003-subq

状态：**completed**（30/30 题，2026-12-23 10:03–17:41 +08:00）

## 范围与结果

- 30 题全部完成：A01–A24（advanced）与 B01–B06（creative）。
- 124 张最终 PNG（与 catalog 的最低数量一致），每张都有同名完整 `.snapshot`。
- B 类 60 件独立作品（每题 10 件）；A21、A22 各 3 个预置轮次。
- 全套 375 次 open-snapshot 渲染请求，请求耗时合计约 1,306,960 ms；实际看图 300 次；129 个完整视觉迭代。
- 墙钟约 27,477 秒（7 小时 38 分）。墙钟不等于请求耗时之和：还包括读题、写脚本、构图、看图、等待与工具切换。

## 实际使用的文档与字体

- 共享文档缓存（`tmp/run-20261223-1003-subq/_suite/shared/docs/`，8 个页面，来自 `requests-shared.jsonl` 中 8 次 200 响应）：`llms.txt`、`guides/parser.md`、`reference/parser-tags.md`、`reference/parser-text.md`、`reference/parser-errors.md`、`guides/examples.md`、`guides/fonts.md`、`guides/media-text.md`。
- 字体面清单：`shared/fonts-face1.txt`，用于确定可用字体与中英文回退。
- 各题只在自己确实需要时再查文档；没有为了凑次数重复请求。

## DSL 能力应用（跨题）

- 布局：Stack/Positioned、Row、Column、Container、Spacer、Grid 式的手工几何。
- 文本：多级字号/字重、letterSpacing、等宽数字、CDATA、逐行排版与手工换行。
- 图形：Container 圆角/边框、Circle、Path/多边形、旋转、Transform（矩阵）、Clip、Opacity、阴影/渐变（按文档支持范围内）。
- 字体：Noto Serif CJK SC（展示）、Inter / Noto Sans CJK SC（正文）、DejaVu Sans Mono / Noto Sans Mono CJK SC（代码与数字）。

## 跨题经验与踩坑（全套通用）

1. **卡片内坐标系**：放在 card/panel 的 Stack 里的子元素使用卡片局部坐标，不是画布绝对坐标；早期多次因此错位。
2. **HTML 实体不解码**：文本里的 `&` 会原样显示 `&amp;`；含 `<`、`>`、`&` 的文本用 CDATA 或改写（B06 case-09 实际踩到）。
3. **八位十六进制颜色是 `#RRGGBBAA`**（alpha 在最后），不是 `#AARRGGBB`。
4. **结构约束**：`Positioned` 必须是 `Stack` 的直接子元素；`Opacity` 只接受一个子元素；`Transform.matrix` 必填；`Snapshot` 根只接受 `background/debug/type`，尺寸由布局决定。
5. **缓存**：相同 DSL 会返回 `server_timing: cache;desc=hit`，这仍是真实的 PNG 响应；各题如实记录，不当作新渲染。
6. **保守文本盒**：自检脚本用 `1.3 × fontSize` 估算文本框，会报告实际并不重叠的相邻项；逐个看图后再判断是否真的要改。
7. **脚本可靠性**：PowerShell 内联 `node -e`/heredoc 引号不可靠；把补丁与生成器写成脚本文件，并用逐行括号平衡检查提前发现语法错误。
8. **中文宽度**：CJK 约等于 1 em、拉丁约 0.6 em；估算换行时按此计算，密集页面留出余量。

## 总审查

- [index.md](index.md) 列出 30 题的最终图数量与入口；[gallery.md](gallery.md) 逐图展示全部 124 张最终图（A21/A22 分轮次、B 类分用例），每张都有 PNG 与 `.snapshot` 链接；生成脚本已核对每个条目都有对应 DSL 文件。
- 各题 `task-metrics.json` 的请求数与 `requests.jsonl` 可互相对账；总指标只累计各题顶层汇总与 shared，不重复累加轮次/用例明细。
- 每题最终图都实际打开查看过；各题 `snapshot-usage.md` 记录了逐题修改理由，未解决项均为空。
- 全套没有失败而未被记录的渲染：失败响应保存在各题临时目录，并计入 `failed_snapshot_requests`。

## 边界与剩余事项

- 没有阻塞项或未完成题目。
- 各题的数据、机构、人物与医疗/法律/保险内容为示例或虚构，已在图上与文档中注明；不构成专业建议。
- B 类作品的“更清楚、更好用”是可观察的结构改善，未做用户实验，不声称已验证真实效果。
- 复现：各题 DSL 由 `tmp/run-20261223-1003-subq/<task>/` 下的生成脚本产生，经 `tmp/run-20261223-1003-subq/_suite/tools/render.mjs` 调用 open-snapshot 渲染；最终版本在各题 `portfolio.json` 或 `task-metrics.json` 中记录。
