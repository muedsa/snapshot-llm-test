# B03 · 技法笔记

每件作品的独到手法、实际文档依据、试验与看图证据、应用价值和已确认边界。全部最终图均由 open-snapshot 服务真实渲染。

## case-01 · 天文馆海报

- **手法**：`ClipOval` 裁出圆形星球；`ImageFiltered`（sigma 46）做光晕；`Container` 的 `gradientType/gradientBegin/gradientEnd/gradientColors/gradientStops` 画星球明暗。
- **文档依据**：`ClipRect、ClipOval 与 ClipRRect` 一节（可选裁剪模式）；`ColorFiltered、ImageFiltered 与 BackdropFilter` 一节（高斯模糊）；`Container` 渐变属性。
- **证据**：`tmp/run-20261223-1003-subq/B03/drafts/case-01/planetarium-poster-v{1,2,3}.png`；光晕在星球外缘可见，星球边缘为圆形而非方形。
- **应用价值**：不需要图片素材就能做天体、聚光、柔和投影一类的焦点。
- **已确认边界**：光晕是模糊后的形状，不是真正的发光材质；行星环只是一条旋转细矩形，没有透视遮挡。

## case-02 · 搬家空间估算卡

- **手法**：先用普通平面坐标画房间平面（地板、网格、12 个箱子和一盆植物），再把整个 `Stack` 放进 `<Transform matrix="(16 值列主序)">`，一次性投影为等距视图。矩阵 = rotate(−45°) 后 scaleY(0.5)：`[0.7071, 0.3536, 0, 0, −0.7071, 0.3536, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]`。
- **文档依据**：`Opacity 与 Transform` 一节（matrix 支持 16 值列主序、translate/rotate/scale 序列）。
- **证据**：`drafts/case-02/moving-card-v2.png`；平面矩形显示为菱形地板，圆形植物显示为椭圆。
- **应用价值**：任何平面信息图都能整体投影，无需为 3D 重画每个元素。
- **已确认边界**：投影不产生深度排序，多个元素之间的遮挡顺序仍按 DSL 绘制顺序。

## case-03 · 独立杂志封面

- **手法**：把整版几何拼贴包在 `<ColorFiltered color="#B4453A" blendMode="MULTIPLY">` 中，得到统一的暖红双色调；标题用 `Text textShadow`（未用，最终为纯墨色大字）。
- **文档依据**：`ColorFiltered、ImageFiltered 与 BackdropFilter` 一节（color + Skia blendMode）。
- **证据**：`drafts/case-03/zine-cover-v{1,2,3,4}.png`；拼贴整体变为同一红色系。
- **应用价值**：一套黑白/少量色拼贴能快速统一成品牌色调。
- **已确认边界**：混合模式作用于整个子树；文字若放在滤镜内也会被着色（本件把文字放在滤镜外）。

## case-04 · 咖啡馆菜单

- **手法**：`Row` + `Expanded`：名称占据剩余宽度、价格自然右对齐；分区标题与点线分隔。
- **文档依据**：`Row 与 Column` 一节及示例中 `Expanded` 只能直接放在 Row 下。
- **证据**：`drafts/case-04/cafe-menu-v3.png`；所有价格在右边缘对齐。
- **应用价值**：菜单、目录、设置项等“左标签右数值”的通用结构。
- **已确认边界**：`Expanded` 是 Row 的直接子节点约束，不能随意嵌套。

## case-05 · 演出门票

- **手法**：`ClipPath` 使用 SVG `d` 路径（含 `A` 圆弧命令）裁出上下缘的半圆缺口；`fillRule` 为 `NON_ZERO`；缺口处露出画布底色。
- **文档依据**：`ClipPath` 一节（path 使用 SVG d 语法，支持 M/L/H/V/Z、Q/T、C/S、A 命令）。
- **证据**：`drafts/case-05/concert-ticket-v{1,2}.png`；顶部与底部的缺口可见，背景色透出。
- **应用价值**：票据、贴纸、异形卡片等一切“撕口”造型。
- **已确认边界**：无 viewBox 时路径使用组件本地坐标；路径不决定布局尺寸（需要外层尺寸）。

## case-06 · 天气玻璃卡

- **手法**：`ClipRRect` 限定区域，内部 `BackdropFilter sigmaX/sigmaY=18` 模糊其后面的渐变天空与太阳；再叠一层半透明白色面板。
- **文档依据**：`ColorFiltered、ImageFiltered 与 BackdropFilter` 一节（BackdropFilter 读取已有背景，建议配合裁剪）。
- **证据**：`drafts/case-06/weather-glass-v{1,2,3}.png`；玻璃后的太阳边缘明显被模糊。
- **应用价值**：玻璃拟态面板、浮层、HUD。
- **已确认边界**：必须位于被模糊内容之后绘制；模糊只影响背景，不影响面板内文字。

## case-07 · 语言学习抽认卡

- **手法**：文字层级（150px 假名 → 30px 罗马字 → 40px 例词 → 22px 释义）与几何图标；雨滴最终用 `ClipPath` 水滴路径。
- **文档依据**：`Text` 与 `ClipPath` 两节。另实际查阅 `Emoji` 一节：它只接受 `url`/`dataUri` 的内联表情图片，不是字体字形；在无外部素材的本题不适用。
- **证据**：`drafts/case-07/language-flashcards-v{1,2,3,4,5}.png`；Emoji 方案被放弃并记录，水滴由两圆一菱形失败后改为路径裁剪。
- **应用价值**：教学卡片、词汇表。
- **已确认边界**：无 Emoji 字体标签；表情需内联图片。

## case-08 · 二十四节气长卷

- **手法**：程序化生成 24 段（每段颜色、竖排文字、按序号正弦变化的圆点高度），`ClipRect` 收边，`Opacity` 用于季节层次。
- **文档依据**：`ClipRect`、`Opacity`、`Text`（width 约束下逐字换行）。
- **证据**：`drafts/case-08/solar-terms-scroll-v{1,2,3}.png`；v1 的子元素误用画布坐标导致整条下移并被裁掉，v2 改为栈内局部坐标后完整。
- **应用价值**：时间轴、年历、任何重复单元的图案化长卷。
- **已确认边界**：嵌套 `Stack` 的 `Positioned` 使用父栈局部坐标，不继承画布坐标。

## case-09 · 睡眠周期图

- **手法**：按分钟比例计算 x 坐标，阶段行 + 分段条 + 周期参考线；阶段合计与百分比由脚本求和并断言为 480 分钟。
- **文档依据**：基础 `Stack/Positioned/Container/Text`。
- **证据**：`drafts/case-09/sleep-chart-v1.png`；四行阶段带与 23:00–07:00 轴对齐。
- **应用价值**：睡眠图、甘特图、任何时间比例图。
- **已确认边界**：纯静态图，不表达医学结论。

## case-10 · 字体标本

- **手法**：`Text` 的 fontSize、fontStyle(BOLD/NORMAL)、letterSpacing、height（行高）、maxLines + overflow=ELLIPSIS 的系统对照，并配基线参考线与字号标注。
- **文档依据**：`Text` 一节（height/topRatio/letterSpacing/wordSpacing、maxLines、overflow）。
- **证据**：`drafts/case-10/type-specimen-v{1,2,3,4,5}.png`；省略号与三种行高在图中可见。
- **应用价值**：字体选型、设计系统文件、排版说明。
- **已确认边界**：字重只有 NORMAL/BOLD/ITALIC/BOLD_ITALIC 四档（fontStyle 枚举），没有任意数值字重。
