# case-06 · 天气玻璃卡

- 尺寸：800×800（以实际 PNG 为准）
- 主图：[final.png](final.png) · DSL：[final.snapshot](final.snapshot)
- 技法：BackdropFilter(sigma) + ClipRRect + gradient sky
- 渲染请求：B03-case06-req-0001、B03-case06-req-v2、B03-case06-req-v3

## 场景 / 受众

手机桌面小组件用户 · 锁屏小组件预览 · 目标：3 秒读到当前天气与建议

## 内容

示例天气数据。

## 视觉选择

BackdropFilter 磨砂玻璃压在渐变天空上，ClipRRect 圆角

## 实际自检

K1 全部出现；K2 通过；K3 最小 15；K6 BackdropFilter 让玻璃后的太阳与渐变变模糊。

最小字号 16px（计划门槛 16px）。

## 素材情况

无外部素材；全部由 DSL 构造，虚构内容已注明。
