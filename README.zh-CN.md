# 实时 ESP 反应工作台

[English](README.md) · **简体中文**

面向 DeskBot 360 × 360 圆屏的 ESP32-S3 实时动作层。拖动时，眼睛追随手指，松手后轻轻回弹。收到新表情时，眼睛和底色从当下的姿态接着变化。

![DeskBot 圆屏预览，展示摸脸追视和途中切换表情](docs/media/reaction-preview.gif)

*画面由浏览器使用 DeskBot r8 表情包渲染。先拖动再松手，然后从开心途中切到惊讶，再切到思考。*

## 全实时渲染如何到达屏幕

![DeskBot 从设备事件和姿态表经过 PSRAM、GFX 到圆屏的全实时渲染](docs/media/rendering-pipeline-zh.svg)

固件姿态表含 19 段表演和 10 个语义别名，共 29 个表情入口。全实时程序会把眼形、瞳孔、底色和装饰逐帧画入 PSRAM 中的 RGB565 画面。切换时接续当前姿态，待机与聆听时响应视线输入，再由 GFX 更新 ST77916 圆屏的变化区域。

浏览器工作台读取同一份固件姿态表导出数据，并用源码 SHA-256 标记版本。可在分层 DFM1 参考旁原速播放、拖帧、镜像及快切。

## 体验圆屏预览

在仓库根目录运行 `python -m http.server 8000`，打开[互动预览](http://localhost:8000/demo/?lang=zh-CN)。点「播放对照」，在两块圆屏上看同一组 r8 表演。开心途中切到惊讶，惊讶转场中切到思考。待机和聆听时都可以在任一屏幕拖动试追视。

打开[全实时绘制对照](http://localhost:8000/demo/?lang=zh-CN&mode=procedural)，和 r8 并排比较全部 29 个表情入口。可单独选播，也可连续播放全套。

## 对比表情的演进

双语工作台将 **11 个主要版本** 放到同一条时间线上，从官方 EAF、第一套美术到 Mosaico Square Pop 和 DeskBot 实时几何。支持 **2–4 版本同屏**、**32 个语义名称**，以及进入、表演、收尾分段。每一代读取当时的素材和映射。

![DeskBot 表情演进工作台中，分层版与全实时版的开心表情对照](docs/media/procedural-comparison-zh.png)

```sh
git clone --recurse-submodules https://github.com/404-NOT-FOUND-ERROR/Real-time-ESP-reaction-workspace.git
cd Real-time-ESP-reaction-workspace
python scripts/serve.py
```

打开[中文工作台](http://127.0.0.1:8769/history/?lang=zh-CN)，右上角可切换语言。选中面板，从左侧换版本，再选表情。支持暂停、拖动时间轴、每次前后移动 40 ms、倍速，以及设备画幅或完整方形。每块面板可独立设置镜像。

![微动作、Mosaico Square Pop、DeskBot DFM1 和程序绘制的四路对照](docs/media/history-comparison.png)

「同步时间」保留各版原速，「同步进度」对齐完整时长。「快切」在动作途中依次派发开心、惊讶、思考、待机。当前运行时和程序绘制版可在待机、聆听中拖动追视。

全实时版使用固件同源动作表。19 段表演和 10 个共享动作的语义提供 29 个入口。浏览器已检查 299 个版本与表情组合。两个预览页面均支持中英切换。GIF 逐帧预览使用当前 Chrome 或 Edge。已有检出可运行 `git submodule update --init library` 加载对应历史素材。[来源与播放规则](docs/history.md)

12 月 17 日主线安装通过 App 回读、开机身份、五步圆屏检查和 12 次表情派发。用户确认表情交互正常，也反馈语音偶有卡顿。主机回归覆盖 29 个语义入口和逐像素一致的局部重绘。实机记录还收录了 12 月 16 日恢复版的逐帧时序案例。[实机检查与时序](docs/procedural-device-trial.md#主线安装与实机反馈)

| 输入 | 屏幕反应 |
| --- | --- |
| 触摸 | 待机与聆听时，瞳孔先跟，眼睑稍后跟上，松手时轻回弹。 |
| 双麦 | 聆听时可根据稳定的左右声源侧看，有触摸时优先跟手。 |
| 表情事件 | 程序绘制播放器从当前姿态接续到新动作，并延续近期眼部运动。单次表演按姿态表定义的生命周期结束后回到待机。 |

[运行与接入](docs/integration.md) · [实机验证](docs/validation.md) · [DeskBot 表情工作流技能](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench/tree/main/skills/deskbot-expression-workflow)

## 关联项目

**参数化表情工作台**负责美术、动作节拍和语义绑定，本仓库处理运行时的交互，**DeskBot Hardware** 承载设备与显示接入。

[参数化表情工作台](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench) · [DeskBot Hardware](https://github.com/404-NOT-FOUND-ERROR/DeskBot-Hardware) · [Grok Bot Study](https://github.com/legendtired/grok-bot-study)（动作架构参考）

[MIT 许可](LICENSE) · [素材来源](docs/provenance.md)
