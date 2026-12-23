# A10 · 透明合成与滤镜语义实验板 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 说明 |
|---|---|
| [compositing-lab.png](compositing-lab.png) | 1440×1100，服务真实 PNG |
| [compositing-lab.snapshot](compositing-lab.snapshot) | 与 PNG 同名的完整 DSL |
| [composite-audit.json](composite-audit.json) | 六格参数、成对共用项、①② 采样与理论/实际 RGB、③–⑥ 视觉判断 |
| [snapshot-usage.md](snapshot-usage.md) | 本报告 |
| [task-metrics.json](task-metrics.json) | 请求、版本、看图与耗时统计 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A10/`。

## 布局与坐标

- 6 个 320×240 白底实验区，3 列 × 2 行，列间距 32；左上原点依次为 (208,200)、(560,200)、(912,200)、(208,540)、(560,540)、(912,540)，均为整数。
- 局部坐标原点为每区左上外边界；采样点 (180,100) 对应最终 PNG 的 (origin_x+180, origin_y+100)。

## ①② 合成核对（从最终 PNG 解码读取，非截图）

| 区 | 模型 | 理论浮点 RGB | 取整 | 实际 RGB | 逐通道误差 | 结果 |
|---|---|---|---|---|---|---|
| ① | 每层 α=128/255≈0.5020，红后蓝两次 source-over | (127.00, 63.25, 191.25) | (127,63,191) | (127,63,191) | 0, 0.25, 0.25 | 通过（≤3） |
| ② | 不透明蓝覆盖红，整组 Opacity 0.5 再与白底合成 | (127.50, 127.50, 255.00) | (128,128,255) | (126,126,255) | 1.5, 1.5, 0 | 通过（≤3） |

采样处 alpha 均为 255。②的 126 来自 8 位合成舍入，误差在容差内，未修改采样值或图片。
`128/255` 与 `0.5` 不是同一个 alpha：前者作用在每个矩形上（红色透过蓝色仍可见），后者作用在已压平的整组上。

## ③–⑥ 实际观察（引用最终图像与 DSL 节点）

- ③ `ClipRRect > BackdropFilter(6,6)`：文字 “SHARP / BLUR” 清晰；卡内条纹边缘变柔，卡外同样条纹保持锐利；无外溢。
- ④ `ClipRRect > ImageFiltered(6,6)`：同一场景，文字与图形整体模糊不可读；卡外条纹仍清晰。
- ⑤ `ClipRect > ColorFiltered(#F6B94A, MULTIPLY) > ImageFiltered(6,6)`：形状、阴影、黄条均模糊；MULTIPLY 在子树边界内也把透明间隙染成琥珀色（文档已说明部分混合模式会如此）。
- ⑥ 在⑤结果外增加 `ClipOval`（圆心 (160,120)、半径 100）：圆外保持白底，黄条在 x=260 处被圆边界切断，裁剪边界清晰。

文档来源：parser-tags.md 的 BackdropFilter、ImageFiltered、ColorFiltered、ClipOval、ClipRRect、Opacity 条目。

## 逐图自检

| 版本 | 请求 | 结果 | 观察与处理 |
|---|---|---|---|
| v1 | A10-req-0001 | 400 | Opacity 只能有一个子节点。改为包住一个 SizedBox+Stack。 |
| v2 | A10-req-0002 | 需重做 | 说明文字互相重叠；③–⑥ 空白（卡与滤镜内容仍用画布坐标）。改为区局部坐标并缩短说明。 |
| v3 | A10-req-0003 | 需修改 | “SHARP / BLUR” 底片过窄裁字；④ 缺少卡片边框。 |
| v4 | A10-req-0004 | 通过 | 六格完整、成对对照成立。 |
| final | A10-req-0005 | 通过 | 输出目录同名 DSL 重新渲染，1440×1100，采样值来自该 PNG。 |

## 未解决事项

无。②的 1.5 误差为 8 位合成舍入，已在审计中说明而非掩盖。
