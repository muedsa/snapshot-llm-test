# A21 · round-01 · 叠光 Layerlight 发布物

状态：**completed**（2026-12-23）

## 交付文件（round-01）

| 文件 | 尺寸/说明 |
|---|---|
| [launch-portrait.png](launch-portrait.png) / [launch-portrait.snapshot](launch-portrait.snapshot) | 1080×1350 竖版 |
| [launch-wide.png](launch-wide.png) / [launch-wide.snapshot](launch-wide.snapshot) | 1440×810 横版 |
| [design-tokens.json](design-tokens.json) | 主色、字体层级、5 构件品牌几何、跨轮继承说明 |
| [content-map.json](content-map.json) | 每条文案的两图文字框/字号/行数、来源与检查 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A21/`（本轮迭代记录 `round-01/iterations.jsonl`）。

## 设计

- 主色：琥珀 `#F5A623`；底色深梅 `#150C24`；标题用 Noto Serif CJK SC，正文/标签用 Inter + Noto Sans CJK SC。
- 品牌图形：外环 + 三个交叠光瓣 + 光核，共 5 个构件；两图使用同一组比例与偏移（S=340 / S=400），仅位置和缩放不同。
- 两图分别构图：竖版为居中叠放（图形 → 标题 → 信息），横版为左文右图的两栏。
- 顶部/底部保留真实的扩展空间（96–100px 边距与中段留白），未写任何“待添加”文字。
- 所有非主标题文字 ≥24px；主标题 84（竖）/68（横）。

## 自检

| 检查 | 方法 | 结果 |
|---|---|---|
| 必需文案 | 在每个 DSL 中检索 5 条必需字符串 | 5/5 均出现 |
| 文字框碰撞 | 预留文字框轴对齐相交检查 | 0 |
| 边距 | 所有文字框距画布边 ≥64px | 通过 |
| 品牌构件数 | 生成器固定 5 个构件 | 5（3–6 范围内） |
| 实际看图 | 打开两 PNG | 通过（第一版 LAYERLIGHT 20px 不合规，改为 24px 后复查） |

## 未解决事项

无。
