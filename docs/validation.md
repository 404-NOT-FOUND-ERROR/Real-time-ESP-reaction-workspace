# Validation

| Scope | Result |
| --- | --- |
| Touch gaze | The owner verified drag tracking, release, low perceived latency and tap-to-talk. |
| Voice | The owner confirmed three audible Xiaozhi replies after the receive-task repair. |
| Dual-mic gaze | The candidate passed host left/center/right filtering, flash readback and startup identity checks. A fixed-body test of physical direction and quiet return to center is pending. |
| Display | The dual-mic candidate completed five device checks covering the percussion page, return home, listening and return to idle. |

The recorded ESP32-S3 N32R16 candidate is `build-er91p4rq`. Its App is 4,904,944 bytes and built with zero warnings. App SHA-256 is `a4e2dd50cdd1cff1daee582d8a6ab24e031b2b4af643eb259d45e1503cb69410`.

A representative native gaze update covered 32,250 pixels, about 25% of the round display’s 360 × 360 backing frame. Its partial redraw matched full composition pixel for pixel. Three on-device idle windows averaged 49.44–50.48 ms between complete display updates, with P95 near 90 ms. The software samples on a 40 ms target cadence. Visible touch latency awaits a video measurement.

## Workspace checks

The C++ host regression passed 29 semantic entries, 261 redraw cases, 24 color sequences, interruption and cancellation. The Edge demo passed desktop drag and release, consecutive interruptions, listening, the gaze toggle and the Chinese layout at 390 px.

## Interruptible transition candidate

N32R16 build build-u1i5bfyq passed with three existing alarm UI warnings. App size is 4,905,792 B. Each of the two interruptions preserves the first frame in the C++ compositor and the browser. The C++ suite also checks 42 redraws at intervals of 40, 65, 95 and 120 ms, including cancellation and exact target arrival. The Edge comparison passed two fixed replays, touch tracking in idle and listening, and the 390 px layout. Device installation and physical display timing are pending.

[Browser demo still](media/reaction-still.png)

## Procedural comparison

The 17 December mainline checks passed App readback, startup identity, five screen checks and 12 expression requests. The owner confirmed normal expression interaction and reported occasional speech stutter. The firmware tests cover all 29 semantic entries. [Mainline and historical device trials](procedural-device-trial.md)

The first five-performance browser prototype introduced staggered blinks, asymmetric gaze, squash and rebound, and pupils that bend into smile arcs. Its tests covered 64 pixel-identical first frames across four interruption positions and four sampling intervals. The current browser player takes its pose data from the firmware export. [Motion source and playback](history.md)

## Evolution archive

The bilingual history workbench passed load and three-position render checks for 299 edition and expression combinations across 11 editions. The live player passed pose-continuity checks on entry, interruption and cancellation for all 29 semantic entries. Controls passed pause, 40 ms stepping, normalized progress, original time, pixel-identical horizontal mirroring, authored GIF body loops, consecutive semantic changes, DFM1 quick cuts, gaze and release, two/three/four panels, language persistence and a 390 px viewport. Browser exceptions and HTTP errors were zero. The Git submodule pins the historical source library at `2fcb1be67e07da158206136395031508cf36c5f9`.
