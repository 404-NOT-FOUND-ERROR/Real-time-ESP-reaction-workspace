# Procedural face on DeskBot

[English](#english) · [简体中文](#简体中文)

## English

### Mainline installation and owner feedback

On 17 December 2026, DeskBot ESP32-S3 N32R16 firmware 2.0.5 (`build-ewxjund0`) passed App readback, startup identity, five screen checks and 12 expression requests. Follow-up build `build-jbafai0h` produced byte-identical App and ELF files and recorded the hashes of the source JSON, generator and compiled motion header.

| Evidence | Result |
| --- | --- |
| Firmware motion table | 19 performances, 148 sparse poses and 10 aliases, giving 29 semantic entries |
| Host regression | 63 checks passed across expression playback, partial redraw, display observation, daily interaction and the speech watchdog |
| Owner feedback | Expression interaction worked normally. Speech playback occasionally stuttered. |

The browser export uses the follow-up build’s motion header with SHA-256 `f01c4d288408042b1a813128ed624c827957d56e41c15318bf421760e2ff1050`. The installed ELF SHA-256 is `b3cbb82919532d4440f00ce890e1f4d86d5b72cbcc2fc7f156c90479ac190e98`.

### 16 December GFX timing

A fixed sequence on recovery build `build-m56a8bi4` completed 10 expression requests and all 4,267 LCD blocks. One complete-update interval measured 254.412 ms. The ready frame waited 248.445 ms for GFX takeover. The first draw block to final LCD completion after takeover took 37.250 ms.

### 13 December first procedural trial

On 13 December 2026, the ESP32-S3 N32R16 DeskBot received candidate `build-qualc8j4`, based on the daily firmware `build-85znzbpb`. Live geometry handles all 29 semantic entry points. Shared artwork keeps each semantic lifecycle. The browser comparison at that stage demonstrated five performances.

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

The cumulative background composition mean was about 67.4–67.8 ms. That sample identified contour scanning, coverage blending and PSRAM writes for the next profiling pass. The five-second timing windows report separate histograms. Their P95 values remain window statistics.

The candidate retains the daily firmware's 13 voice-related source files and compiled UDP receive repair. The speech watchdog regression passed. That trial logged automated results for this App. A second device sequence switched surprise to thinking after 260 ms, inside the 360 ms transition window. All 79 transition tiles completed. Host checks cover interruption-frame continuity.

App SHA-256 `4fb3fc6ada3c74a580f040eecaf90780fe00e5c9d1629ca903284cec9fd0a969`.

ELF SHA-256 `9b1ef72d25eb1f0879c41112ec63d793e2929b19fc508b51fb904b61768497da`.

## 简体中文

### 主线安装与实机反馈

2026 年 12 月 17 日，DeskBot ESP32-S3 N32R16 的 2.0.5 版本（`build-ewxjund0`）通过 App 回读、启动身份核对、五步圆屏检查和 12 次表情派发。后续构建 `build-jbafai0h` 的 App 和 ELF 与安装版逐字节一致，并记录了源 JSON、生成器和实际编译的姿态头文件摘要。

| 依据 | 结果 |
| --- | --- |
| 固件姿态表 | 19 段表演、148 个稀疏姿态、10 个别名，共 29 个语义入口 |
| 主机回归 | 63 项通过，覆盖表情播放、局部重绘、显示观察、日常交互和语音看门狗 |
| 用户实测 | 表情交互正常。语音播放偶有卡顿。 |

浏览器动作表来自后续构建的同源姿态头。源文件和安装 ELF 摘要见上方英文记录。

### 12 月 16 日 GFX 时序

恢复版 `build-m56a8bi4` 的固定序列完成 10 次表情派发，4,267 个 LCD 块全部完成。一帧的完整送屏间隔为 254.412 ms，其中从帧就绪到 GFX 接管耗时 248.445 ms，接管后首块绘制至 LCD 末块完成耗时 37.250 ms。

### 12 月 13 日首轮全实时测试

2026 年 12 月 13 日，ESP32-S3 N32R16 DeskBot 已安装全实时候选 `build-qualc8j4`，基于日常版 `build-85znzbpb`。29 个语义入口接入程序绘制，共享视觉分别保留语义生命周期。当时的浏览器对照展示了五种表演。

| 检查项 | 本轮记录 |
| --- | --- |
| 固件 | App 3,669,312 B，0 条构建警告 |
| 安装 | App 回读、NVS、应用区外 Flash、周期启动身份与五步圆屏检查通过 |
| 主机回归 | 4 项通过，覆盖 29 语义、116 次切换、1,856 次局部重绘，以及聆听、菜单、休眠、取消与语音看门狗 |
| 实机序列 | 十次派发到显示层，4,116 / 4,116 个显示块完成 |
| 应用待机期间 | 993 个完整送屏间隔平均 81.25 ms，最长 185.04 ms |
| 表情转场 | 44 个间隔平均 119.48 ms，最长 197.74 ms |
| 三分钟待机 | 8,617 个块完成，显示错误为 0，PSRAM 最低空闲 13,454,180 B，最大连续 DMA 块最低 25,600 B |

后台合成累计均值约 67.4–67.8 ms。该样本为后续轮廓扫描、覆盖率混色和 PSRAM 写出分析提供了对照。日志按五秒窗口输出直方图，P95 按窗口分别记录。

候选的 13 个语音相关源文件和实际编译 UDP 接收修复与日常基线一致，语音看门狗回归通过。本次记录为该 App 的自动检查结果。第二轮实机惊讶到思考的调用间隔为 260 ms，进入 360 ms 转场窗口，79 个转场显示块全部完成。窗口内打断的首帧连续性已有主机回归覆盖。

版本摘要与英文段落对应。接入路径见[运行与适配](integration.md)。
