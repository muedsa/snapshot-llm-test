# A17 资料来源

每条技术结论都指向实际阅读过的公开文档（本套运行中真实请求并缓存）。

| 结论 | 来源 |
|---|---|
| 请求体是 UTF-8 纯文本 DSL；成功响应是图片二进制；失败响应是含 code/message/requestId 的 JSON | https://open-snapshot.muedsa.com/ai-guide.md（错误处理；最小示例） |
| Content-Type 用 text/plain; charset=utf-8；先检查响应 Content-Type | https://open-snapshot.muedsa.com/ai-guide.md（最小示例；错误处理） |
| Snapshot 根只有 background、debug、type；画布尺寸由布局决定 | https://snapshot.muedsa.com/reference/parser-tags.md（Snapshot） |
| Row/Column 主轴有界才可分配；Expanded 强制 TIGHT | https://snapshot.muedsa.com/reference/parser-tags.md（Row 与 Column；Expanded 与 Flexible） |
| Positioned 必须是 Stack/IndexedStack 的直接子节点 | https://snapshot.muedsa.com/reference/parser-tags.md（Positioned） |
| Stack 默认 TOP_LEFT、HARD_EDGE 裁剪 | https://snapshot.muedsa.com/reference/parser-tags.md（Stack） |
| 解析器不做 HTML 实体解码；含 <、> 的文本用 CDATA | https://snapshot.muedsa.com/guides/parser.md（文本与 CDATA） |
| Text 会 trim；Raw 保留空白；嵌套 Text 是行内 Span | https://snapshot.muedsa.com/reference/parser-tags.md（Text；Raw） |
| 8 位十六进制颜色是 #RRGGBBAA（alpha 在最后） | https://snapshot.muedsa.com/reference/parser-tags.md（通用属性格式 · 颜色） |
| BackdropFilter 读取已有背景并应配合裁剪；ImageFiltered 模糊子树 | https://snapshot.muedsa.com/reference/parser-tags.md（ColorFiltered、ImageFiltered 与 BackdropFilter） |
| ClipOval 可用于限定滤镜范围 | https://snapshot.muedsa.com/reference/parser-tags.md（ClipRect、ClipOval 与 ClipRRect） |
| 429/503 参考 Retry-After；错误响应不要当图片 | https://open-snapshot.muedsa.com/ai-guide.md（错误处理） |
