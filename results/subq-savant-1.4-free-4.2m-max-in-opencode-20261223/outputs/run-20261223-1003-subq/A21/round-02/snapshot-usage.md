# A21 · round-02 · 长标题与新增信息

状态：**completed**（2026-12-23）

## 交付文件（round-02）

| 文件 | 尺寸/说明 |
|---|---|
| [launch-portrait.png](launch-portrait.png) / [launch-portrait.snapshot](launch-portrait.snapshot) | 1080×1350 |
| [launch-wide.png](launch-wide.png) / [launch-wide.snapshot](launch-wide.snapshot) | 1440×810 |
| [design-tokens.json](design-tokens.json) | 继承项与本轮实际变化 |
| [content-map.json](content-map.json) | 文案状态（继承/替换/新增）、两图文字框与检查 |

过程目录：`tmp/run-20261223-1003-subq/A21/`（本轮 `round-02/iterations.jsonl`）。

## 本轮实际变化（相对 round-01）

1. 主标题替换为“当所有信息都想成为标题：让复杂信息变得清晰的结构化方法”，竖版 56px、横版 52px，`maxLines=3`，无任何文字变形/缩放。
2. 新增“赞助方 · Northstar Research / 云构工具”和“免费参加 · 无需报名”。
3. 日期时间、讲者、ONLINE LAUNCH、网址全部保留。
4. 主色 `#F5A623` 与品牌 5 构件形态不变；图形仅移动/缩放（竖版 S=300 @ 540,372）。
5. 移除了 round-01 自加的副标题及其细分隔线，为长标题让出垂直空间（旧轮文件完整保留）。

## 如何避免长标题与新信息碰撞

- 标题独占固定列（竖版 888px、横版 760px），按最坏情况 3 行预留高度：竖版 560+3×73=779 < 日期 830；横版 180+3×68=384 < 日期 444。
- 实际渲染为竖版 2 行、横版 2 行，均低于预留上界。
- 新增的赞助方与免费参加各占独立一行，位于讲者下方；网址固定在底部细线之上，均经预留框两两相交检查（0 碰撞、均在 64px 边距内）。

## 逐图自检

| 图 | 请求 | 结果 | 观察 |
|---|---|---|---|
| round-02/launch-portrait | A21-r2-req-launch-portrait-v1 | 通过 | 长标题 2 行，信息块间距充足 |
| round-02/launch-wide（初版） | A21-r2-req-launch-wide-v1 | 需改 | 标题 3 行且末行孤立 |
| round-02/launch-wide（720px） | A21-r2-req-launch-wide-v2 | 需改 | 仍 3 行，孤立“法” |
| round-02/launch-wide（760px，最终） | A21-r2-req-launch-wide-v3 | 通过 | 标题 2 行，其余信息无碰撞 |

## 未解决事项

无。
