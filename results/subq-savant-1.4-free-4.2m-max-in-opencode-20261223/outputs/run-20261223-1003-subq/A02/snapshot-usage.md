# A02 · 三会场密集会议日程 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 说明 |
|---|---|
| [agenda-wide.png](agenda-wide.png) | 1920×1200 泳道日程，服务真实 PNG |
| [agenda-wide.snapshot](agenda-wide.snapshot) | 与 PNG 同名的完整 DSL |
| [agenda-mobile.png](agenda-mobile.png) | 720×1280 手机导览，服务真实 PNG |
| [agenda-mobile.snapshot](agenda-mobile.snapshot) | 与 PNG 同名的完整 DSL |
| [schedule-audit.json](schedule-audit.json) | 每场时长、会场空档、冲突检查、内容映射与时间轴 |
| [snapshot-usage.md](snapshot-usage.md) | 本报告 |
| [task-metrics.json](task-metrics.json) | 请求、版本、看图与耗时统计 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A02/`。

## 真实文档应用

- 复用已实际读取的 ai-guide 与 Parser 标签参考；确认 `Positioned` 的 left/top/right/bottom、`Container` 的 `borderLeft`、`Text` 的 `maxLines`/`overflow` 能力。
- 字体沿用 `Inter, Noto Sans CJK SC`（来自实际 `/fonts` 响应）。

## 数据与几何

- 唯一数据：`inputs/agenda.csv` 15 场；`inputs/venues.json` 容量 A 320 / B 80 / C 160 与类别中文名。
- 时间轴：Asia/Shanghai，09:00–16:00 共 420 分钟；大图 x = 200 + (分钟 − 540) × 4，即 4px/分钟；块宽 = 时长 × 4 − 4，未为塞字改变任何时长。
- 公共午休 12:00–13:00 单独成带，跨三泳道，未与任何会议合并；各会场空档在 `schedule-audit.json` 中分段记录（午休前后分开）。
- 冲突检查：同一会场内无重叠，`conflicts: []`（非捏造，逐场排序比较得出）。
- 10 点附近密集区：A 10:00 起、B 10:10 起、C 10:15 起（C 上一场恰于 10:00 结束），三条泳道并排可见，无同泳道覆盖。

## 设计与标签能力

大图：三条泳道 + 共用线性时间轴 + 半透明午休带 + 类别色的活动块（左侧 4px 实线边、浅色底）+ 底部三栏编号索引（编号、标题、起止、讲者、类别、会场）+ 读图说明与容量。短块只放编号与起始时间，完整起止时间在索引中，遵守“编号索引解决文字空间”。手机图：分时段列表（上午 / 午休 / 下午），15 项全部保留编号、标题、会场、起止时间与类别，讲者按题意移到大图并注明“讲者详见完整日程”。

## 逐图自检

| 版本 | 请求 | 结果 | 观察与处理 |
|---|---|---|---|
| wide v1 | A02-req-0001 | 不可用 | 泳道内活动块全部不可见：块用了画布绝对 top，落在泳道本地坐标系之外被裁剪。修复为泳道本地坐标并在泳道内画小时网格。 |
| mobile v1 | A02-req-0002 | 需修改 | “讲者详见完整日程”与“上午”标题相撞。修复：并入会场行。 |
| wide v2 | A02-req-0003 | 基本可用 | 块正常；S15（30 分钟，最窄）时间换行、标题被裁。修复：极窄块只显示开始时间，完整区间保留在索引。 |
| wide v3 | A02-req-0004 | 通过 | 1920×1200；三泳道、时间轴、午休带、15 块、索引、容量与读图说明完整。 |
| mobile v3 | A02-req-0005 | 通过 | 720×1280；15 项、两个时段标题、午休带、页脚容量与“讲者详见完整日程”均完整可读。 |
| final wide / mobile | A02-req-0006/0007 | 通过 | 从输出目录用同名 DSL 重新请求（服务命中缓存），实际打开复核，尺寸与内容正确。 |

## 问题与未解决事项

- 已修复：泳道本地坐标、窄块时间换行、手机头部重叠。
- 未解决：无。看图时间以渲染完成与下一请求之间的窗口记录（`iterations.jsonl` 的 `viewed_between`），不伪造精确时刻。
