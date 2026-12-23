# B03 作品集 · DSL 创意边界

十件作品各练一种 DSL 手法，并各自落在一个真实场景里：椭圆裁剪与高斯光晕（天文馆海报）、16 值矩阵整体投影（搬家等距图）、颜色滤镜双色调（杂志封面）、Row/Expanded 弹性排版（咖啡菜单）、SVG 路径裁剪（演出门票）、背景模糊玻璃（天气小组件）、几何图标与文字层级（假名卡）、程序化长卷（节气）、按分钟精确绘制的数据图（睡眠周期）与文字能力矩阵（字体标本）。

| # | 作品 | 尺寸 | 手法 | 入口 |
|---|---|---|---|---|
| 1 | 天文馆放映海报 | 1080×1620 | ClipOval + ImageFiltered(blur) + Container gradient | [case-01](case-01/case.md) |
| 2 | 搬家空间估算卡 | 1200×900 | Transform 16-value column-major matrix (isometric projection of a whole Stack) | [case-02](case-02/case.md) |
| 3 | 独立杂志封面 | 1000×1400 | ColorFiltered(color, blendMode) + Text textShadow + letterSpacing | [case-03](case-03/case.md) |
| 4 | 咖啡馆菜单 | 900×1200 | Row / Column / Expanded flex layout | [case-04](case-04/case.md) |
| 5 | 演出门票 | 1200×520 | ClipPath path (SVG d) + fillRule EVEN_ODD + ClipRect | [case-05](case-05/case.md) |
| 6 | 天气玻璃卡 | 800×800 | BackdropFilter(sigma) + ClipRRect + gradient sky | [case-06](case-06/case.md) |
| 7 | 语言学习抽认卡 | 1000×700 | Emoji + Text hierarchy + Row layout | [case-07](case-07/case.md) |
| 8 | 二十四节气长卷 | 1600×600 | procedural composition + Opacity + ClipRect | [case-08](case-08/case.md) |
| 9 | 睡眠周期图卡 | 1080×1350 | computed geometry + rounded bars + clipped stage bands | [case-09](case-09/case.md) |
| 10 | 字体标本页 | 1200×1600 | Text typography matrix + maxLines/ellipsis + baseline guides | [case-10](case-10/case.md) |

技法笔记见 [technique-notes.md](technique-notes.md)，完整画廊见 [gallery.md](gallery.md)。
