# DeskBot 圆屏表情工作台

[English](README.md) · **简体中文**

同样是「搞怪」，吸血鬼绯夜放出蝙蝠吓人，蝙蝠一掉头，他先躲了。牛仔流金沙丘想抛接雪茄耍帅，差点失手，幸好胡子接住了。

[![绯夜和流金沙丘在两块圆屏上演出开心、生气、困惑、搞怪和放松](artifacts/round-face-v2/duet.gif)](https://raw.githubusercontent.com/404-NOT-FOUND-ERROR/Real-time-ESP-reaction-workspace/main/artifacts/round-face-v2/characters.html)

**[下载双语离线工作台](https://raw.githubusercontent.com/404-NOT-FOUND-ERROR/Real-time-ESP-reaction-workspace/main/artifacts/round-face-v2/characters.html)** · [看全套 27 组定格对照](artifacts/round-face-v2/character-sheet.png) · [构建与实测](docs/characters.md#中文)

把页面保存为 `characters.html`，双击打开，右上角可切换语言。两位角色都用 DeskBot 的 C++ 播放器实时绘制，电脑上就能体验 360 × 360 圆屏的表情。

## 先猜猜谁在装镇定

关掉「表演提示」，选一个表情，看看哪个小动作先暴露了他的心思。再打开提示，放慢速度或逐帧看。

| 表情 | 绯夜 · 吸血鬼 | 流金沙丘 · 牛仔 |
| --- | --- | --- |
| 生气 | 咬紧嘴，只露一点牙尖。獠牙收回去了，眼睛还盯着你。 | 收起笑容，摆正脸，只有一边胡梢抽了一下。 |
| 思考 | 眼珠左右转，坏主意刚冒出来，嘴角就先翘了。 | 盯着胡梢拨弄两下，突然抬眼，有办法了。 |
| 害羞 | 躲开视线，偷偷回看，被发现又赶紧缩回去。 | 眨眼耍帅弄歪了胡子，越想理好越脸红。 |

选「待机」或「聆听」，在任一圆屏上拖动，两双眼睛会一起跟过来。趁动作还没结束，连点「开心 → 惊讶 → 思考」，新动作会从当下的姿态接上。

## 说话时，看嘴角和胡子

| 绯夜 | 流金沙丘 |
| :---: | :---: |
| ![吸血鬼说话时嘴角收放，露出牙尖](docs/media/vampire-speech.gif) | ![牛仔说话时嘴唇先动，胡梢跟随](docs/media/cowboy-speech.gif) |
| 嘴角收放，牙尖时隐时现。 | 嘴唇先动，胡梢跟着起伏。 |

打开「模拟说话」，两个角色会跟着同一段无声节奏表演。实机从扬声器播放的音频里提取响度和高频变化，分别控制开口和嘴角。短暂停顿时双唇合拢，说完后自然回到原来的表情。

## 给新角色写一句话

> 做一只逞强的猫头鹰。受惊先缩成一团，等别人看过来才挺直，最后一根耳羽还在抖。请给每个情绪设计它自己的动作，做成可逐帧看的圆屏预览。

1. [表情创作 Skill](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench/tree/main/skills/deskbot-expression-workflow) 从性格出发，逐个情绪编排动作，安排眼神、嘴型和道具出场的时机。
2. [角色预览与测试](docs/characters.md#中文) 用同一套播放器核对原速、说话、追视和中途切换。每位角色有 **27 段表演、29 个表情入口**。
3. [固件接入 Skill](https://github.com/404-NOT-FOUND-ERROR/DeskBot-Hardware/tree/main/.agents/skills/deskbot-firmware-face) 核对目标版本、屏幕刷新、语音和实机表现。

## 小圆屏怎样画得更快

ESP32-S3 分别记录两只眼睛和嘴部的轮廓。胡梢动一下，只需更新它原来和现在占用的区域。牛仔在三次独立的实机待机测试中，每秒完成的画面更新从 **15.97 次**提高到 **22.40 次**。

| 牛仔待机 | 初版 | 优化绘制后 | 按轮廓送屏后 |
| --- | ---: | ---: | ---: |
| 每秒完整更新次数 | 15.97 | 18.85 | 22.40 |
| 平均更新间隔 | 62.62 ms | 53.06 ms | 44.65 ms |

[查看实机采样、局部刷新和语音测试范围](docs/characters.md#中文)

## 回看之前的 11 个版本

从早期 EAF 动画到分层版和实时绘制版，可以同时比较 2–4 个版本，按时间或进度对齐，再慢放、逐帧或镜像。历史工作台保留了 32 个表情名称，其中上一代实时版用 19 段表演和 10 个别名覆盖 29 个入口。

![分层版和上一代实时绘制版的开心表情对照](docs/media/procedural-comparison-zh.png)

```sh
git clone --recurse-submodules https://github.com/404-NOT-FOUND-ERROR/Real-time-ESP-reaction-workspace.git
cd Real-time-ESP-reaction-workspace
python scripts/serve.py
```

打开[历史工作台](http://127.0.0.1:8769/history/?lang=zh-CN)、[实时与分层对照](http://127.0.0.1:8769/demo/?lang=zh-CN&mode=procedural)或 [r8 追视演示](http://127.0.0.1:8769/demo/?lang=zh-CN)。已有仓库可用 `git submodule update --init library` 补齐历史素材。

<details>
<summary>查看四路对照、追视演示和渲染流程</summary>

![历史版本四路对照](docs/media/history-comparison.png)

![r8 追视与中途切换](docs/media/reaction-preview.gif)

![设备事件和姿态表经 PSRAM 与 GFX 到圆屏](docs/media/rendering-pipeline-zh.svg)

</details>

[历史素材与播放规则](docs/history.md) · [运行与接入](docs/integration.md) · [实机验证](docs/validation.md) · [上一代实机记录](docs/procedural-device-trial.md)

## 关联项目

**参数化表情工作台**负责美术、动作节拍和语义绑定，本仓库处理运行时的交互，**DeskBot Hardware** 承载设备与显示接入。

[参数化表情工作台](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench) · [DeskBot Hardware](https://github.com/404-NOT-FOUND-ERROR/DeskBot-Hardware) · [Grok Bot Study](https://github.com/legendtired/grok-bot-study)（动作架构参考）

[MIT 许可](LICENSE) · [素材来源](docs/provenance.md)
