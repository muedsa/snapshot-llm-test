# A23 · 能力边界与替代交付说明

依据：实际读取的 open-snapshot 文档（`Snapshot` 根节点：`type` 仅支持 `png`/`jpg`/`webp`，`background` 默认 `transparent`；文本以 Text 节点绘制）与服务的实际返回。只使用 Snapshot DSL 和 open-snapshot 服务作图。

| 客户请求 | 原生支持 | 依据 | 本交付的替代 |
|---|---|---|---|
| 文字可编辑 SVG | 否 | 服务只输出位图 PNG/JPG/WebP，无 SVG/矢量输出；DSL 本身是文本，但不是 SVG | 1200×800 RGB PNG 封面；文字源仍在 `cover.snapshot` 的 Text 节点里可编辑，改后重渲染即可 |
| CMYK 印刷稿 | 否 | 服务输出 sRGB 位图，无 ICC/CMYK 参数或色彩空间选项 | RGB PNG 封面；CMYK 转换属于外部印前流程 |
| 6 帧透明 GIF 动画 | 否 | 服务不输出 GIF，也不承载动画容器；每张 PNG 只是一个静态帧 | 6 张 600×600 透明 PNG 关键帧（各带完整 DSL）+ `timing.json`（250ms/帧、1500ms 循环、帧序、接缝说明） |
| PNG 封面 | 是 | `Snapshot type="png"` | `cover.png`（1200×800） |

## 仍需外部后续工作

- 真正的文字可编辑 SVG：需要矢量导出或按 `cover.snapshot` 的 Text 内容在矢量工具中重建。
- CMYK 印刷稿：需要色彩管理与打样。
- GIF：可用 `timing.json` 把 6 张 PNG 合成（本任务不要求，也未生成）。
- 接缝：循环在末帧→首帧会跳变（见 `timing.json`），若需无缝需重新设计闭合轨迹。
