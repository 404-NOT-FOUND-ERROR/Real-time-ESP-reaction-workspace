# Real-time ESP Reaction Workspace

**English** · [简体中文](README.zh-CN.md)

A real-time reaction layer for DeskBot’s 360 × 360 circular display on ESP32-S3. The eyes follow touch and settle with a soft rebound. New expressions continue from the current face and background color.

![DeskBot browser demo showing touch gaze and interrupted expressions](docs/media/reaction-preview.gif)

*Browser render using the DeskBot r8 pack. Touch and release, followed by joy → surprise → thinking.*

## How the live renderer reaches the screen

![DeskBot live expression rendering from device events and the motion table through PSRAM, GFX and the circular display](docs/media/rendering-pipeline-en.svg)

DeskBot's firmware motion table provides 19 performances and 10 semantic aliases for 29 expression entries. The procedural runtime draws eye shapes, pupils, color and accents into an RGB565 frame in PSRAM. It carries the current pose into a new event, applies gaze during idle and listening, and hands completed frames to GFX for changed-region updates on the ST77916.

The browser workbench uses an export of that same firmware motion table, identified by source SHA-256. It supports full-speed review, scrubbing, mirroring and quick cuts beside the layered DFM1 reference.

## Try the round-screen demo

Run `python -m http.server 8000` in this repository and open [the preview](http://localhost:8000/demo/). Select **Run comparison** to watch the same r8 expressions on two round screens. Joy switches to surprise mid-performance, then to thinking mid-transition. You can also drag either face to try touch gaze in **Idle** and **Listen**.

Open the [procedural comparison](http://localhost:8000/demo/?lang=en&mode=procedural) to compare all 29 DeskBot expression entries with r8. Pick an expression or play the whole set.

## Explore the expression history

The bilingual workbench brings **11 major editions** onto one timeline, from the original EAFs and first artwork to Mosaico Square Pop and DeskBot's live geometry. Compare **two to four editions**, choose from **32 semantic names**, and inspect entry, performance and return. Each edition plays its recorded assets and mappings.

![The DeskBot history workbench comparing the layered and live versions of Joy](docs/media/procedural-comparison-en.png)

```sh
git clone --recurse-submodules https://github.com/404-NOT-FOUND-ERROR/Real-time-ESP-reaction-workspace.git
cd Real-time-ESP-reaction-workspace
python scripts/serve.py
```

Open [the English workbench](http://127.0.0.1:8769/history/?lang=en). Switch language in the top right. Select a panel, choose an edition in the left rail, then select an emotion. Pause, scrub, step by 40 ms, change speed, and choose device shape or full canvas. Each panel has its own mirror setting.

![Four-way comparison of micro-motion, Mosaico Square Pop, DeskBot DFM1 and live geometry](docs/media/history-comparison.png)

**Same time** keeps each edition's original speed. **Same progress** aligns its complete duration. **Quick cuts** sends joy → surprise → thinking → idle during playback. Drag the current runtime or procedural face in idle and listening to try gaze.

The procedural edition uses the firmware motion table. Its 19 performances and 10 aliases provide 29 selectable entries. Browser checks cover 299 edition and expression combinations. Both preview pages offer English and Chinese. Use current Chrome or Edge for GIF frame decoding. For an existing clone, run `git submodule update --init library` to load the pinned historical library. [Sources and playback details](docs/history.md)

The 17 December mainline install passed App readback, startup identity, five screen checks and 12 expression requests. The owner confirmed normal expression interaction and reported occasional speech stutter. All 29 semantic entries and pixel-equivalent partial redraw were checked in the host regression. The device record also includes a frame-by-frame timing example from the 16 December recovery build. [Device checks and timing](docs/procedural-device-trial.md)

| Input | On-screen response |
| --- | --- |
| Touch | The pupils follow the contact in idle and listening. The eyelids lag slightly, and release adds a small rebound. |
| Dual microphones | During listening, stable sound direction can prompt a glance. Touch takes priority. |
| Expression event | The procedural player retargets from the current pose and carries recent eye motion into the new sequence. One-shot performances follow their motion-table lifecycle and return to idle when they finish. |

[Runtime and integration](docs/integration.md) · [Device validation](docs/validation.md) · [DeskBot expression skill](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench/tree/main/skills/deskbot-expression-workflow)

## Related projects

The **Face Expression Parametric Workbench** produces the artwork, timing and semantic bindings. This workspace handles runtime reactions. **DeskBot Hardware** hosts the device and display integration.

[Face Expression Parametric Workbench](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench) · [DeskBot Hardware](https://github.com/404-NOT-FOUND-ERROR/DeskBot-Hardware) · [Grok Bot Study](https://github.com/legendtired/grok-bot-study) (motion research reference)

[MIT License](LICENSE) · [Asset provenance](docs/provenance.md)
