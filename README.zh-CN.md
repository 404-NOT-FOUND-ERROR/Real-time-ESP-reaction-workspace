# 实时 ESP 反应工作台

[English](README.md) · **简体中文**

面向 DeskBot 360 × 360 圆屏的 ESP32-S3 实时动作层。拖动时，眼睛追随手指，松手后轻轻回弹。收到新表情时，眼睛和底色从当下的姿态接着变化。

![DeskBot 圆屏预览，展示摸脸追视和途中切换表情](docs/media/reaction-preview.gif)

*画面由浏览器使用 DeskBot r8 表情包渲染。先拖动再松手，然后从开心途中切到惊讶，再切到思考。*

## 体验圆屏预览

在仓库根目录运行 `python -m http.server 8000`，打开[互动预览](http://localhost:8000/demo/?lang=zh-CN)。在脸上拖动后松手，再快速依次点「开心」「惊讶」「思考」，观察上一段被打断时画面如何接续。点「聆听」可再试一次追视。

| 输入 | 屏幕反应 |
| --- | --- |
| 触摸 | 待机与聆听时，瞳孔先跟，眼睑稍后跟上，松手时轻回弹。 |
| 双麦 | 聆听时可根据稳定的左右声源侧看，有触摸时优先跟手。 |
| 表情事件 | DFM1 播放器从当下的眼部图层和底色过渡到目标姿态。单次表演结束后回到待机。 |

[运行与接入](docs/integration.md) · [实机验证](docs/validation.md)

## 关联项目

**参数化表情工作台**负责美术、动作节拍和语义绑定，本仓库处理运行时的交互，**DeskBot Hardware** 承载设备与显示接入。

[参数化表情工作台](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench) · [DeskBot Hardware](https://github.com/404-NOT-FOUND-ERROR/DeskBot-Hardware) · [Grok Bot Study](https://github.com/legendtired/grok-bot-study)（动作架构参考）

[MIT 许可](LICENSE) · [素材来源](docs/provenance.md)
