# A21 · 叠光 Layerlight 发布物 · 三轮汇总

状态：**completed**（2026-12-23）

三轮连续执行（预置需求，未来轮次文件本来可提前访问；每轮仍在前一轮归档后才制作，不做盲测声明）。

| 轮次 | 主题 | 最终文件 | 报告 |
|---|---|---|---|
| round-01 | 双尺寸发布海报（深色） | `round-01/launch-portrait.png`、`round-01/launch-wide.png` | [round-01/snapshot-usage.md](round-01/snapshot-usage.md) |
| round-02 | 长标题 + 赞助方 + 免费参加 | `round-02/launch-portrait.png`、`round-02/launch-wide.png` | [round-02/snapshot-usage.md](round-02/snapshot-usage.md) |
| round-03 | 浅色主题 + 全量对比度审计 | `round-03/launch-portrait.png`、`round-03/launch-wide.png` | [round-03/snapshot-usage.md](round-03/snapshot-usage.md) |

每轮目录内均含同名 `.snapshot`、`design-tokens.json`、`content-map.json`、`snapshot-usage.md`、`task-metrics.json`；round-03 另有 `contrast-audit.json`。

## 三轮累计

- 最终图片 6 张（每张都有同名完整 DSL，均为真实服务返回的 PNG 字节）。
- 渲染请求 14 次，全部成功；看图 10 次；完整视觉迭代 4 次。
- 墙钟 607 秒（以最早一轮生成脚本创建时间起算，至第三轮结束）；请求耗时之和 42.8 秒，二者不可相加混淆。
- 品牌 5 构件图形、字体层级与主色在三轮中保持一致；变化仅为需求驱动的布局、标题、新增信息与主题。

## 跨轮经验

- CJK 长标题的换行按实际字宽决定：27 字标题在 52px 时需 760px 才能稳定两行，预留宽度要按“每行字数 × 字号”估算，而不是按平均字宽。
- 浅色主题下，品牌主色往往不能继续承担文字：本轮把琥珀保留为装饰，文字改用可过 4.5:1 的深棕。
- 对比度必须用实际合成背景：ONLINE LAUNCH 落在装饰圆上，比同色的其他文字更差（5.04 vs 5.68）。
- 纯背景对照渲染（去掉全部 Text）+ 精确前景色提取，可在不依赖字形掩膜的情况下复核抗锯齿之外的最差对比度。

## 未解决事项

无。
