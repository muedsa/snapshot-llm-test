# A03 · 多层语义故障恢复 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 说明 |
|---|---|
| [system-pulse.png](system-pulse.png) | 1280×800，服务真实 PNG |
| [system-pulse.snapshot](system-pulse.snapshot) | 与 PNG 同名的完整 DSL |
| [repair-log.json](repair-log.json) | 每个问题的原稿位置、类别、证据、文档依据、修改与验证 |
| [snapshot-usage.md](snapshot-usage.md) | 本报告 |
| [task-metrics.json](task-metrics.json) | 请求、版本、看图与耗时统计 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A03/`（原稿、三次失败稿与错误响应、v4/v5 草稿、请求与迭代日志）。

## 真实文档应用

- ai-guide.md：`POST /snapshot` 为纯文本请求、成功返回图片二进制、失败为含 `code/message/requestId/diagnostic` 的 JSON；错误按 `code` 分类。
- parser-tags.md：`Transform.matrix` 必填；`Positioned` 只能作为 Stack/IndexedStack 直接子节点；`Snapshot` 根属性只有 background/debug/type；`Text` 属性为 `fontSize`；`Expanded` 强制 TIGHT；8 位十六进制颜色为 `#RRGGBBAA`；`BackdropFilter` 读取已有背景并建议配合裁剪；`Container` 只在有装饰属性时构造 `BoxDecoration`。
- 字体：`Inter, Noto Sans CJK SC`（实际 `/fonts` 响应）。

## 修复路径（逐次失败稿保留）

| 版本 | 请求 | 结果 | 问题/处理 |
|---|---|---|---|
| 原稿 | A03-req-0001 | 400 | `PARSE_ERROR`：Transform 缺 `matrix`。原样提交并保存响应。 |
| fix-v1 | A03-req-0002 | 400 | `RENDER_ERROR`：Positioned 父级不是 Stack。 |
| fix-v2 | A03-req-0003 | 400 | `RENDER_ERROR`：无界 Column 中的 Spacer 导致无限布局。 |
| fix-v3 | A03-req-0004 | 200 图 | 显式错误清零；图像暴露静默与视觉问题：标题默认字号、单张拉伸指标卡、REVIEW 变不透明青色、ImageFiltered 模糊了文字。 |
| v4 | A03-req-0005 | 200 图 | 按规格重排；彩色细条压到说明文字上。 |
| v5 | A03-req-0006 | 200 图 | 细条移至文字下方、指标卡比例调整、底部平衡。 |
| final | A03-req-0007 | 200 图 | 输出目录同名 DSL 重新渲染，实际打开复核 1280×800。 |

## 最终规格自检

- 画布 1280×800、深底 `#0B1220`、安全边距 32；标题 44px 完整可见。
- 三张等宽指标卡：USAGE 72% / LATENCY 148 ms / SUCCESS 99.2%，文案 28px。
- LIVE 96×36 位于右上（1152,32），与标题不重叠。
- REVIEW 160×56 位于右下，Transform 实际逆时针 8°，白底 `#FFFFFF33`（20%），文字 24px 不透明；旋转后四角仍在安全区内。
- 中央说明卡 500×150、圆角 24；三条彩色细条（x 250–1030）穿过卡片左右边界；`ClipRRect + BackdropFilter` 只模糊卡内背景，文字独立绘制保持锐利。
- 说明文字 “Background-only blur” 28px。

## 未解决事项

无。看图时间以渲染完成后的窗口记录（`iterations.jsonl`），不伪造精确时刻。
