# A01 · 六个月经营诊断驾驶舱 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 说明 |
|---|---|
| [operations.png](operations.png) | 1600×1000，open-snapshot 服务真实返回的 PNG（SHA-256 `5A6D19E8…77BE767`） |
| [operations.snapshot](operations.snapshot) | 与 PNG 同名的完整 DSL（v5 定稿） |
| [computed-data.json](computed-data.json) | 每月计算值、汇总、图轴定义与结论引用数值 |
| [snapshot-usage.md](snapshot-usage.md) | 本报告 |
| [task-metrics.json](task-metrics.json) | 请求、版本、看图与耗时统计 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A01/`（v1–v5 DSL、各次 PNG、请求日志、迭代日志）。

## 真实文档应用

- 实际读取 `https://open-snapshot.muedsa.com/ai-guide.md`：确认 `POST /snapshot` 请求体是 UTF-8 纯文本、成功响应为图片二进制、错误为 JSON、属性简写与布尔值规则。
- 实际读取 snapshot 文档站的 Parser 标签参考：使用 `Stack` + `Positioned` 绝对布局、`Container` 装饰/渐变、`Text` 的 `fontFamily` 列表回退、`Transform` 的 `rotate(deg)` 函数矩阵。
- 实际调用 `GET /fonts`：本图使用 `Inter, Noto Sans CJK SC`（数字与中文分别取自两族回退链）；缓存于 `tmp/run-20261223-1003-subq/_suite/shared/fonts-face1.txt`。

## 数据与几何

- 唯一数据源 `inputs/monthly.csv`（6 个月）。净收入 = gross_revenue − refund_amount；经营利润 = 净收入 − operating_cost；退款率 = refund/gross；转化率 = orders/sessions。
- 汇总：净收入 ¥918,624；经营利润 ¥262,124；订单 3,045；访问 27,300；总体转化率 3,045/27,300 = 11.15%（非月比例平均）；总体退款率 5.79%。
- 柱图两系列共用零起点与同一比例（210,000 元对应 236px），金额与百分比分别放在不同小图，未共用数轴；负值不存在（若出现，零线以下的映射已在 `computed-data.json` 的 axes 中定义）。
- 结论引用：6 月、8 月退款率 8.00%，常规月份 4.00–5.00%；按 5% 常规退款率计算两次异常多退款 ¥9,782（= 4,138.5 + 5,643），相当于实际利润的 3.7%；9 月净收入 ¥202,368、退款率 4.00%。

## 设计与标签能力

深色经营驾驶舱：顶部品牌区与数据截止徽标，四张 KPI 卡（各配语义色点），左侧净收入/利润分组柱图（带 6/8 月退款异常高亮带与红色注记），右侧两个共享月份 x 映射的小图（访问量柱、转化率折线 + 圆点 + 末值标签），六行明细表（异常退款率标红），底部结论条与口径脚注。全部主体由 DSL 构造，无外部图片素材。

## 逐图自检

| 版本 | 请求 | 结果 | 观察与处理 |
|---|---|---|---|
| v1 | A01-req-0001 | 不可用 | 徽标跑到左侧（`right` 属性未被 helper 输出）；三张图表内容整体偏移（卡内用了画布绝对坐标）；结论两行溢出。修复：支持 right/bottom、卡片局部坐标发射器、结论区加高。 |
| v2 | A01-req-0002 | 需修改 | 图表正常；转化率末值标签换行并遮住末点；KPI 标签 18px 低于正文要求；退款异常缺少视觉强调。修复：KPI 标签 20px、加异常高亮带、标签加宽。 |
| v3 | A01-req-0003 | 需修改 | 20px 副标题与 KPI 行相撞；末值标签仍两行。修复：副标题回到 18px、标签宽 68px。 |
| v4 | A01-req-0004 | 基本可用 | 末值标签单行，但贴近折线末端。修复：上移 12px。 |
| v5 | A01-req-0005 | 通过 | 1600×1000；四 KPI、柱图、两个小图、六行表、结论均完整可读；表格数字右对齐、最后一个月标签完整。 |
| final | A01-req-0006 | 通过 | 从输出目录用同名 DSL 重新渲染，实际打开复核，尺寸 1600×1000，内容与 v5 一致。 |

## 问题与未解决事项

- 已修复：Positioned 缺少 right/bottom；卡片内坐标系混用；结论溢出；末值标签换行/遮挡；副标题与 KPI 重叠。
- 未解决：无。看图时间未在当下取时，`iterations.jsonl` 以渲染完成与下一请求之间的窗口记录（`viewed_between`），不伪造精确时刻；后续任务改为即时记录。
