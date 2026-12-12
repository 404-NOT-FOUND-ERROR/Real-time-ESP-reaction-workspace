# Procedural face on DeskBot

[English](#english) · [简体中文](#简体中文)

## English

On 13 December 2026, the ESP32-S3 N32R16 DeskBot received candidate `build-qualc8j4`, based on the current daily firmware `build-85znzbpb`. Live geometry handles all 29 semantic entry points. Shared artwork keeps each semantic lifecycle. The browser comparison currently demonstrates five performances.

![Four generations compared in the workbench](media/history-comparison.png)

| Check | Recorded result |
| --- | --- |
| Firmware | 3,669,312 B App, zero build warnings |
| Installation | App readback, NVS, flash outside the App, periodic startup identity and five device UI checks passed |
| Host regression | Four checks passed, covering 29 semantics, 116 switches and 1,856 partial redraws, plus listening, menus, sleep, cancellation and the speech watchdog |
| Device sequence | Ten expression requests reached the display layer, with 4,116 of 4,116 display tiles completed |
| Idle application | 993 complete-update intervals averaged 81.25 ms, with a maximum of 185.04 ms |
| Expression transitions | 44 intervals averaged 119.48 ms, with a maximum of 197.74 ms |
| Three-minute idle observation | 8,617 display tiles completed, zero display errors, minimum free PSRAM 13,454,180 B, minimum largest contiguous DMA block 25,600 B |

The cumulative background composition mean was about 67.4–67.8 ms. The next performance pass profiles contour scanning, coverage blending and PSRAM writes while checking the same motions and pixel output. The five-second timing windows report separate histograms. Their P95 values remain window statistics.

The candidate retains the daily firmware's 13 voice-related source files and compiled UDP receive repair. The speech watchdog regression passed. Three audible conversation rounds, visible transition quality, touch gaze and menu return await physical acceptance for this App. A second device sequence switched surprise to thinking after 260 ms, inside the 360 ms transition window. All 79 transition tiles completed. Host checks cover interruption-frame continuity.

App SHA-256 `4fb3fc6ada3c74a580f040eecaf90780fe00e5c9d1629ca903284cec9fd0a969`.

ELF SHA-256 `9b1ef72d25eb1f0879c41112ec63d793e2929b19fc508b51fb904b61768497da`.

## 简体中文

2026 年 12 月 13 日，ESP32-S3 N32R16 DeskBot 已安装全实时候选 `build-qualc8j4`，基于日常版 `build-85znzbpb`。29 个语义入口接入程序绘制，共享视觉分别保留语义生命周期。浏览器对照当前展示五种表演。

| 检查项 | 本轮记录 |
| --- | --- |
| 固件 | App 3,669,312 B，0 条构建警告 |
| 安装 | App 回读、NVS、应用区外 Flash、周期启动身份与五步圆屏检查通过 |
| 主机回归 | 4 项通过，覆盖 29 语义、116 次切换、1,856 次局部重绘，以及聆听、菜单、休眠、取消与语音看门狗 |
| 实机序列 | 十次派发到显示层，4,116 / 4,116 个显示块完成 |
| 应用待机期间 | 993 个完整送屏间隔平均 81.25 ms，最长 185.04 ms |
| 表情转场 | 44 个间隔平均 119.48 ms，最长 197.74 ms |
| 三分钟待机 | 8,617 个块完成，显示错误为 0，PSRAM 最低空闲 13,454,180 B，最大连续 DMA 块最低 25,600 B |

后台合成累计均值约 67.4–67.8 ms。下一轮沿轮廓扫描、覆盖率混色和 PSRAM 写出定位开销，保持同一动作和像素结果复测。日志按五秒窗口输出直方图，P95 按窗口分别记录。

候选的 13 个语音相关源文件和实际编译 UDP 接收修复与日常基线一致，语音看门狗回归通过。同版三轮有声问答、表情观感、触摸追视和菜单返回待实屏验收。第二轮实机惊讶到思考的调用间隔为 260 ms，进入 360 ms 转场窗口，79 个转场显示块全部完成。窗口内打断的首帧连续性已有主机回归覆盖。

版本摘要与英文段落对应。接入路径见[运行与适配](integration.md)。
