# A17 · 四页可实践的 DSL 入门手册 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 说明 |
|---|---|
| [handbook-01.png](handbook-01.png) … [handbook-04.png](handbook-04.png) | 4 页 1200×1600 教学页（各配同名 .snapshot） |
| [example-01.png](example-01.png) … [example-04.png](example-04.png) | 4 个 400×240 独立可运行示例（各配同名 .snapshot） |
| [examples.json](examples.json) | 每页完整示例路径、核心子树定位、教学页定位、包装差异、印刷行段与逐字原文 |
| [sources.md](sources.md) | 每条技术结论对应的实际阅读页面 |
| [snapshot-usage.md](snapshot-usage.md) | 本报告 |
| [task-metrics.json](task-metrics.json) | 请求、版本、看图与耗时统计 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A17/`（生成器、四套完整示例、平衡检查器、逐版 DSL/PNG）。

## 内容

1. **真实调用契约**：文本请求 → 图片成功 / JSON 错误；示例画出请求体、200、400 三条。
2. **尺寸与布局**：根尺寸来自布局；有界 Row/Column + Expanded；Stack/Positioned。
3. **文本与 alpha**：Raw 保空白、CDATA 处理 `<> &`、富文本 Span、`#RRGGBBAA` 尾部 alpha。
4. **滤镜与交付**：BackdropFilter（仅背景）对比 ImageFiltered（整棵子树），以及自检与留痕。

每页印刷片段均为完整示例 DSL 的真实行（17/18/18/17 行，含行号），省略行段以“省略第 x–y 行”单独标注。教学插图把同一核心 Stack 子树以 400×240、1:1 放入页面，只多外层容器与外框。

## 关键问题与修复（实际发生）

- 页面 1–3 在插图以下全空白：印刷范围在 `</Stack>` 之前结束，嵌入的核心子树未闭合，后续页面元素被吞进 400×240 的裁剪框。改为完整平衡子树，并在生成器里加入标签平衡断言、另附 `check-balance.mjs`。
- 深色文字在深色示例背景上不可读 → 改为浅色。
- 条纹背景最初用无宽度的 margin 容器不显示 → 补 width；后为印刷宽度改为 margin+width 写法。
- 示例 04 的印刷行过长 → 用参数化短写法并明确标注省略范围。

## 自检

- 8 张最终图（4 手册页 + 4 示例）在 v7 全部实际打开查看；四份手册 DSL 通过标签平衡检查。
- 印刷片段、插图核心子树、独立示例三者由同一 `EX` 字符串生成，`examples.json` 记录 1-based 行段与逐字原文。
- 尺寸实测：手册 1200×1600，示例 400×240。

## 未解决事项

无。
