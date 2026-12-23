# A13 · 品牌标志到完整活动应用 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 说明 |
|---|---|
| [symbol-color.png](symbol-color.png) / [symbol-color.snapshot](symbol-color.snapshot) | 512×512 透明彩色图标 |
| [symbol-black.png](symbol-black.png) / [symbol-black.snapshot](symbol-black.snapshot) | 512×512 透明纯黑图标（同几何） |
| [brand-banner.png](brand-banner.png) / [brand-banner.snapshot](brand-banner.snapshot) | 1200×400 品牌横幅 |
| [launch-poster.png](launch-poster.png) / [launch-poster.snapshot](launch-poster.snapshot) | 1080×1350 发布海报（独立构图） |
| [brand-system.json](brand-system.json) | 色彩、几何、构件计数、留白、应用映射、纯黑检查、32px 复核 |
| [rationale.md](rationale.md) | 方向差异、选择依据、小尺寸改进（≤300 字） |
| [snapshot-usage.md](snapshot-usage.md) | 本报告 |
| [task-metrics.json](task-metrics.json) | 请求、版本、看图与耗时统计 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A13/`（两个方向的 512 预览、逐版图标、32×32 预览）。

## 方向选择

- **A 三圆叠合 + 中心清晰核心**：直接表达“信息叠加后仍然清晰”。
- **B 三层圆角方片 + 前层开洞**：强调“层”，但缩略时孔洞会被读成实心圆点。
- 两个 512×512 透明预览实际渲染并查看后选择 A，再在同一方案上完善。

## 图标与构件

- 4 个主要几何构件：3 个等半径圆（r=106，120° 分布）+ 1 个核心圆（r=46），合计 ≤6。
- 负空间：三处凹口由圆排布自然产生；核心位于三重交叠。均不额外计为构件。
- 32×32 检查：预乘 alpha + Lanczos(a=3) 缩至 32×32 后恢复未预乘，在浅色底上按实际 32 像素查看，三瓣与中心亮点仍可辨。
- 纯黑检查（symbol-black.png 解码 RGBA）：alpha>0 的像素 81,689 个，RGB 非零违规 **0** 个；alpha 范围 1–255（可见处），全图 0–255。

## 应用

横幅与海报使用同一 `drawIcon(x,y,size)` 几何规则重新生成（非嵌入渲染 PNG）：横幅图标 240px，海报图标 420px；海报为独立构图（大图标 + 左对齐文字区 + 圆环装饰），不是横幅放大。

## 逐图自检

| 版本 | 请求 | 结果 | 观察与处理 |
|---|---|---|---|
| preview A / B | A13-req-preview-a/b | 通过 | 两方向实际查看后选 A。 |
| symbol v1 | A13-req-symbol-color/black | 基本可用 | 32×32 时核心偏小、三瓣偏挤。 |
| symbol v2 | A13-req-symbol-color-v2/black-v2 | 通过 | 拉开圆心距、核心半径 46；32×32 复查通过。 |
| final ×4 | A13-req-final-* | 通过 | 512/512/1200×400/1080×1350 均实际打开复核。 |

## 未解决事项

无。
