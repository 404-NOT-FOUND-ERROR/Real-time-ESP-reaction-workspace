# Runtime and integration

## Procedural rendering on DeskBot

The current DeskBot mainline samples poses from its generated motion table and draws eye geometry, clipped pupils, background and accents into RGB565 frames in PSRAM. The face task carries the current pose into each new expression. GFX takes the finished frame and sends changed regions to the ST77916. The Canvas preview uses the same exported motion table for reviewing the pose and timing.

[Motion table export and playback](history.md) · [Mainline device checks](procedural-device-trial.md) · [DeskBot expression skill](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench/tree/main/skills/deskbot-expression-workflow)

## Layered DFM1 reference

```mermaid
flowchart LR
    Touch["Touch samples"] --> Gaze["Live gaze"]
    DOA["Dual-mic direction"] --> Gaze
    Gaze --> Player["DFM1 face player"]
    Art["360 px expression pack"] --> Player
    Event["Expression event"] --> Player
    Player --> Raster["RGB565 composition"]
    Raster --> LCD["ST77916 changed regions"]
```

The [portable C++ motion module](../firmware/studio_live_gaze.h) handles touch, direction filtering and damped gaze. The [DFM1 compositor](../firmware/studio_layered_face.inc) blends the eye layers and background, snapshots a pose on interruption and calculates changed regions. The [browser demo](../demo/) uses the same r8 resource and a Canvas player.

## DeskBot adapter

The existing LVGL read callback samples touch. A drag of at least 30 px from inside the face suppresses tap-to-talk. Edge-origin gestures navigate. Releasing contact, losing contact or leaving the page releases the gaze target.

The existing direction monitor supplies an angle during detected speech. Three recent same-side readings outside 90° ±14° can trigger a glance. The latest valid sample expires after 500 ms. Touch takes priority and has a 220 ms release window.

The face task applies gaze during idle and the listening body phase. The r8 pack uses a 360 ms transition from the current pose and color to the new opening pose. A recent pair of poses supplies bounded center and size velocities for the eye layers. The displacement decays to zero at the opening pose. The face task presents any frame already in flight before applying the latest cue. The adapter targets a 40 ms composition cadence, uses paired RGB565 buffers in PSRAM and submits changed regions through Emote/GFX.

In the DeskBot candidate checkout, the adapter entry points sit under `firmware/body/main/boards/esp_vocat`. They include `ui_bridge.cc`, `audio_analysis.cc`, `studio_role_player.cc` and `studio_face_raster.inc`.

## Host regression

```sh
c++ -std=c++17 -O2 -UNDEBUG -DDESKBOT_FACE_RASTER=1 -Ifirmware tests/layered_face_test.cc -o layered-face-test
./layered-face-test demo/assets/face-motion.dfm gaze-suite
./layered-face-test demo/assets/face-motion.dfm background-suite
./layered-face-test demo/assets/face-motion.dfm retarget-suite
```

For Zig on Windows, the equivalent build uses `zig c++` with `-Wl,--stack,4194304`. The `damage-suite` and `suite` arguments cover partial updates and all semantic entry points.

The side-by-side preview starts joy, switches to surprise during its body, then switches to thinking during the previous transition. Both views play the same pack at the same times.
