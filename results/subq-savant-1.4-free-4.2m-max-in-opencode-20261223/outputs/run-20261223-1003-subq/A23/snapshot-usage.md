# A23 · 格式边界下的动画分镜交付 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 尺寸/说明 |
|---|---|
| [cover.png](cover.png) / [cover.snapshot](cover.snapshot) | 1200×800 RGB 封面，“从结构到画面”可读 |
| [frame-01.png](frame-01.png) … [frame-06.png](frame-06.png) + 同名 `.snapshot` | 6× 600×600 透明关键帧 |
| [frame-data.json](frame-data.json) | 12 单元身份、6 帧全部位置/旋转、相邻步长、循环接缝 |
| [timing.json](timing.json) | 250ms/帧、6 帧、1500ms 循环、帧序、接缝说明 |
| [limitations.md](limitations.md) | 逐项请求/支持情况/依据/替代/外部后续 |
| [snapshot-usage.md](snapshot-usage.md) / [task-metrics.json](task-metrics.json) | 本报告与指标 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A23/`（接触表 `drafts/contact-sheet-v2.png`、迭代记录 `iterations.jsonl`）。

## 能力判定（依据实际文档）

`Snapshot` 根节点 `type` 只支持 `png`/`jpg`/`webp`，`background` 默认 `transparent`：因此 SVG、CMYK、GIF 均非原生支持；PNG 与透明背景原生支持。详见 limitations.md。

## 动画数据

- 12 个单元 U01–U12：8 个 20×20 圆角方块、1 个 36 圆、40/30 两个正方形（末帧 45°）、1 条 200×10 圆角条。
- 每单元跨帧保持几何类型、未旋转宽高、RGB、alpha=1；只变位置与旋转。
- 运动：位置 = 二次贝塞尔（起点、交替侧控制点、终点），进度 `p_i = smoothstep(clamp((t_raw−d_i)/(1−d_i)))`，每单元延迟 `d_i`(0–0.20) 错峰；旋转 = 起角 + (终角−起角)·p_i。
- 末帧构成“带框架的风景画”：8 点画框、太阳、两座山、地面线。

## 自检

| 检查 | 方法 | 结果 |
|---|---|---|
| 每帧 12 个单元 | frame-data 每帧 12 条 | 12/12 |
| 单元身份守恒 | 生成器固定 w/h/半径/颜色/alpha | 全部守恒 |
| 无完全遮挡 | 精确角点包含检测（每帧每对） | 无 |
| 不出画布 | 每帧每单元旋转后 AABB⊂[0,600]² | 无越界 |
| 透明背景真实 | PNG alpha 通道统计 | alpha 最小 0，每帧约 35 万像素全透明 |
| 轨迹连续 | 相邻帧位移（表内 steps） | 全部连续，无消失 |
| 逐帧看图 | 打开 frame-01…06 全尺寸 | 通过 |
| 接触表 | 3×2 棋盘格合成预览 | 通过（仅预览，非交付） |
| 封面可读 | 打开 cover.png | “从结构到画面”清晰 |

## 循环接缝

末帧→首帧为**跳变**：平均位移 239.771px（普通步长平均 51.208px、最大 76.544px）。timing.json 与 limitations.md 明确说明，不宣称无缝。

## 未解决事项

无（SVG/CMYK/GIF 为服务不支持的能力边界，已按授权替代并在 limitations.md 列出外部后续）。
