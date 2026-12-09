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

[Browser demo still](media/reaction-still.png)
