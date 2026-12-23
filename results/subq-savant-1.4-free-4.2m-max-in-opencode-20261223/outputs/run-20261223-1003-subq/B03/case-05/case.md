# case-05 · 演出门票

- 尺寸：1200×520（以实际 PNG 为准）
- 主图：[final.png](final.png) · DSL：[final.snapshot](final.snapshot)
- 技法：ClipPath path (SVG d) + fillRule EVEN_ODD + ClipRect
- 渲染请求：B03-case05-req-0001、B03-case05-req-v2

## 场景 / 受众

购票观众 · 手机电子票与现场验票 · 目标：找到座位、时间与入口

## 内容

虚构演出。

## 视觉选择

ClipPath 用 SVG 路径裁出票根缺口，EVEN_ODD 镂空，双栏票面

## 实际自检

K1 全部出现；K2 通过；K3 最小 16；K6 ClipPath 的 SVG 路径在票面上下缘形成缺口，背景透过缺口可见。

最小字号 16px（计划门槛 14px）。

## 素材情况

无外部素材；全部由 DSL 构造，虚构内容已注明。
