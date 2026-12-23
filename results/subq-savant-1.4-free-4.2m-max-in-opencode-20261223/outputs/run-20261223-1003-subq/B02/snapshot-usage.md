# B02 · 回春修理铺视觉生态 · 使用与自检报告

状态：**completed**（2026-12-23）

## 交付概览

| # | 触点 | 尺寸 | 场景 | 入口 |
|---|---|---|---|---|
| 01 | 修复日海报 | 1080×1620 | 楼道/手机 | [case-01](case-01/case.md) |
| 02 | 修理受理单 | 900×600 | 前台登记 | [case-02](case-02/case.md) |
| 03 | 当日工位看板 | 1920×1080 | 店内屏幕 | [case-03](case-03/case.md) |
| 04 | 志愿者须知 | 1000×1400 | 签到发放 | [case-04](case-04/case.md) |
| 05 | 物品标签贴纸 | 800×480 | 贴物品 | [case-05](case-05/case.md) |
| 06 | 感谢卡 | 1200×600 | 活动后 | [case-06](case-06/case.md) |
| 07 | 备件清单 | 1000×1300 | 仓库 | [case-07](case-07/case.md) |
| 08 | 季度影响报告 | 1080×1350 | 邮件/张贴 | [case-08](case-08/case.md) |
| 09 | 工作坊课表 | 900×1280 | 手机/门口 | [case-09](case-09/case.md) |
| 10 | 捐赠与支持牌 | 800×1200 | 收银台 | [case-10](case-10/case.md) |

入口：[portfolio.md](portfolio.md) · [portfolio.json](portfolio.json) · [gallery.md](gallery.md) · [project-brief.md](project-brief.md) · [design-system.json](design-system.json) · [touchpoint-map.json](touchpoint-map.json)。
过程目录（path_base=suite_root）：`tmp/run-20261223-1003-subq/B02/`。

## 真实文档应用

- Stack/Positioned 绝对定位、Container 的 border/borderRadius、Text 的字号/字体族/字重/对齐/字距、Transform rotate、8 位十六进制颜色是本生态的核心能力。
- 字体：Noto Serif CJK SC（标题）、Inter + Noto Sans CJK SC（正文）、DejaVu Sans Mono + Noto Sans Mono CJK SC（编号/数量）。

## 逐件看图

共 30 次看图（含局部放大与变更区拼图）。每件最终图的查看记录在 case.md 与 `iterations.jsonl`。

## 主要修改

- 海报：双空格导致必需文案匹配失败、副标题压住大标题、11-15 实为周日 → 修正并重排。
- 受理单：编号跨过撕口 → 移入主区。
- 须知：第四条安全提示被边框裁掉 → 压缩行距。
- 感谢卡：心形被画成“黑桃” → 用两圆 + 旋转方形按几何关系重画。
- 影响报告：大数字与其标签相碰、比例条标签被遮挡 → 重排（并保留 v1/v2 失败版本）。
- 课表：难度点与说明文字重叠；一次补丁未生效导致 v2 与 v1 相同（如实保留）。
- 对账单式细节：全部字号经脚本核对，最小字号达到每件的计划门槛。

## 踩坑与经验

- PowerShell 内联 `node -e`/heredoc 的引号极易被吞；改用脚本文件或 edit 工具后稳定。
- 大字号文本的 1.3×行高模型远大于实际字墨，程序相交检查需配合真实图片判断，但为了留下干净记录，本轮把能挪的都挪开了。
- 两圆相减能做出月相与叶片，圆心距决定盈亏比例。

## 复现

- 生成器：`tmp/run-20261223-1003-subq/B02/build/case-01..10.mjs` + `lib-b02.mjs`。
- 检查：`checks.mjs`（K1/K2）、`font_check.py`（K3）、`finalize.mjs`（归档与作品集）。

## 最终审查

- 10 件作品是同一项目的不同触点：任务、尺寸、密度、读者均不同，不是同一版式换色。
- K1/K2/K3 在最终 DSL 上全部通过；K4 在数据类作品中由脚本断言；K5 以实际看图记录。
- 未解决事项：无。
