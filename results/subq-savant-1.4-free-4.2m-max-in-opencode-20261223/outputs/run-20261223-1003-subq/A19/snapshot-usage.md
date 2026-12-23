# A19 · 构造可核验的视觉题场 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付文件

| 文件 | 说明 |
|---|---|
| [grid-scene.png](grid-scene.png) / [grid-scene.snapshot](grid-scene.snapshot) | 1600×1600，8×8，64 个编号对象 |
| [occlusion.png](occlusion.png) / [occlusion.snapshot](occlusion.snapshot) | 800×800，遮挡场景 A |
| [occlusion-alternative.png](occlusion-alternative.png) / [occlusion-alternative.snapshot](occlusion-alternative.snapshot) | 800×800，隐藏内容不同的场景 B |
| [scene-data.json](scene-data.json) | 种子、真实几何、频数/组合/逐行计数与检查 |
| [questions.json](questions.json) | 14 道题（12 网格 + 2 遮挡），不含答案 |
| [answers.json](answers.json) | 答案、计算方法、引用对象、容差、可见性依据 |
| [equivalence.json](equivalence.json) | 两版 DSL/PNG、文件哈希、解码 RGBA 对比与结论 |
| [snapshot-usage.md](snapshot-usage.md) | 本报告 |
| [task-metrics.json](task-metrics.json) | 请求、版本、看图与耗时统计 |

过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/A19/`。

## 场景约束（由生成器实际计算并核对）

- 4 颜色 × 16、4 形状 × 16；16 种“颜色×形状”组合全部覆盖。
- 每种颜色、每种形状都出现 48/64/80 三种尺寸；三种尺寸总数为 64（48:24、64:21、80:19）。
- 每行至少 3 种颜色与 3 种形状（`scene-data.json` 逐行列明）。
- 每格一个主体，ID 在主体外（单元格左上角，18px，不计入主体）；圆环外径=尺寸、内径=一半。
- 编号 G01–G64 按行优先从左到右、从上到下。

## 题目覆盖（14 题）

复合属性检索、严格中心左右、距离、排序、包围框、颜色/形状计数；其中 Q09–Q12 为两步关系（先定位再统计/比较）。每题写明画布原点、比较标准与并列处理，答案由求解器在真实几何上计算，不是手写猜测。遮挡题 Q13 的答案为“无法确定”（A/B 隐藏内容不同且被不透明面板完全遮住），Q14 为可数的可见形状。

## 像素等价

- 同一 PIL 解码器把两份原始 PNG 解成 8 位未预乘 RGBA 数组（不合成白底、不缩放、不忽略 alpha 或透明像素 RGB）。
- 尺寸均 800×800；不同像素数 **0**；最大通道差 **0**；数组哈希相同；两份文件 SHA-256 也恰好相同（记录用于留痕，不作为判据）。
- 结论：pixel-equivalent。

## 逐图自检

| 图 | 请求 | 结果 | 观察 |
|---|---|---|---|
| grid-scene | A19-req-grid-scene-v1 | 通过 | 64 个对象与 ID 全部可见，形状/尺寸/颜色有变化，无重叠。 |
| occlusion | A19-req-occlusion-v1 | 通过 | 可见前景一致，面板不透明，无虚线泄漏。 |
| occlusion-alternative | A19-req-occlusion-alternative-v1 | 通过 | 与 A 视觉一致；隐藏层在 DSL 中不同。 |

## 未解决事项

无。
