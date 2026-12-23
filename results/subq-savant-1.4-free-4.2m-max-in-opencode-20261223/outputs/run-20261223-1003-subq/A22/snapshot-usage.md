# A22 · 真实数据更正与局部回归 · 三轮汇总

状态：**completed**（2026-12-23）

三轮连续执行（预置需求，未来轮次文件本来可提前访问；每轮仍在前一轮归档后才制作）。

| 轮次 | 内容 | 最终文件 | 报告 |
|---|---|---|---|
| round-01 | 6 个月驾驶舱：4 KPI、共用零起点柱图、明细表、主结论 | `round-01/dashboard.png` | [round-01/snapshot-usage.md](round-01/snapshot-usage.md) |
| round-02 | 两处更正 + 负利润柱与负轴范围 | `round-02/dashboard.png` | [round-02/snapshot-usage.md](round-02/snapshot-usage.md) |
| round-03 | 新增 2026-10，7 个月汇总 | `round-03/dashboard.png` | [round-03/snapshot-usage.md](round-03/snapshot-usage.md) |

每轮目录内均含同名 `.snapshot`、`computed-data.json`、`layout-map.json`、`snapshot-usage.md`、`task-metrics.json`；round-02/03 另有 `change-audit.json`。

## 三轮累计

- 最终图片 3 张（1600×1000，真实服务返回）。
- 渲染请求 5 次，全部成功；看图 5 次；完整视觉迭代 2 次。
- 墙钟 761 秒（最早一轮生成脚本创建至第三轮结束）；请求耗时之和 22.8 秒。
- 全部主区域边界相对上一轮均为 0px 差（要求 ≤2px）。

## 跨轮经验

- 汇总必须先求和再算比率：7 个月转化率 11.10%（3685/33200）与各月百分比的简单平均不同。
- 负值必须真实画出：2026-09 利润 -5632 用零线下方红柱表示，并保留表格数值与注释，未裁切也未取正。
- 复制生成器跨轮时容易漏改元数据里的 round 字段；本轮在交付前发现并重新生成了 round-02 的 computed-data.json（PNG/DSL 字节不变）。
- 长表格增加一行时优先压行距而不是压字号，正文始终保持 ≥22。

## 未解决事项

无。
