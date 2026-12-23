# A21 · round-03 · 浅色主题与全量对比度

状态：**completed**（2026-12-23）

## 交付文件（round-03）

| 文件 | 尺寸/说明 |
|---|---|
| [launch-portrait.png](launch-portrait.png) / [launch-portrait.snapshot](launch-portrait.snapshot) | 1080×1350 |
| [launch-wide.png](launch-wide.png) / [launch-wide.snapshot](launch-wide.snapshot) | 1440×810 |
| [design-tokens.json](design-tokens.json) | 浅色主题色板、角色、本轮变化 |
| [content-map.json](content-map.json) | 全部文案的两图文字框与继承/新增状态 |
| [contrast-audit.json](contrast-audit.json) | 两图完整文字清单、逐段最差对比度、每图 8 处详细样本、公式与证据 |

过程目录：`tmp/run-20261223-1003-subq/A21/`（本轮 `round-03/iterations.jsonl`）。

## 本轮实际变化（相对 round-02）

- 深色 → 浅色主题：底色 `#F7F1E6`，墨色 `#1F1430`，正文 `#33254A`，弱化 `#4A3A63`，强调文字 `#8A5200`。
- 主色琥珀 `#F5A623` 现在只用于品牌图形与装饰分隔线（不承担阅读信息）；文字不再用它，因为它对浅底不足 4.5:1。
- 新增英语短句 “Clarity through structure”（竖版 28px、横版 24px），位于网址上方。
- round-02 的全部文案（含赞助方、免费参加）与品牌 5 构件图形保留；两尺寸不变；中文长标题仍为竖版 2 行 / 横版 2 行（≤3 行，≥48px）。

## 对比度审计方法

1. 用与最终图完全相同的 DSL（去掉全部 Text）渲染“纯背景图”，保留装饰圆与品牌图形的实际叠层。
2. 最终图与背景图逐像素比较，取字形覆盖像素中**完整不透明**的部分（最终像素恰等于前景实色，抗锯齿边缘不计）。
3. 对每个覆盖像素，用 8 位 sRGB 归一化→线性化→相对亮度，按 WCAG 公式计算未舍入对比度，取最小值。
4. 每段文字记录覆盖像素数、最差坐标、前景/背景实际颜色、亮度与对比度范围；每图给出 8 处详细样本（含全局最差位置）。

结果：两图共 20 段文字全部通过，最差 5.040（ONLINE LAUNCH 落在装饰圆上），阈值 4.5。

## 逐图自检

| 图 | 请求 | 结果 | 观察 |
|---|---|---|---|
| round-03/launch-portrait | A21-r3-req-launch-portrait-v1 | 通过 | 浅色排版完整，短句在网址上方 |
| round-03/launch-wide（初版） | A21-r3-req-launch-wide-v1 | 需改 | 英语短句紧贴“免费参加”行 |
| round-03/launch-wide（最终） | A21-r3-req-launch-wide-v2 | 通过 | 短句下移，分隔线与网址随之下移，间距清晰 |

## 视觉回归说明

- 深色→浅色是整体反转，但层级、字号、图文位置和品牌图形保持一致，可与 round-01/02 逐项对照（旧轮完整保留）。
- 文字颜色随主题重新分配角色，但同一角色在两尺寸中仍一致；无文字被压缩或变形。

## 未解决事项

无。
