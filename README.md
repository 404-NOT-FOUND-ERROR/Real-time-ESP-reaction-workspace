# Real-time ESP Reaction Workspace

**English** · [简体中文](README.zh-CN.md)

A real-time reaction layer for DeskBot’s 360 × 360 circular display on ESP32-S3. The eyes follow touch and settle with a soft rebound. New expressions continue from the current face and background color.

![DeskBot browser demo showing touch gaze and interrupted expressions](docs/media/reaction-preview.gif)

*Browser render using the DeskBot r8 pack. Touch and release, followed by joy → surprise → thinking.*

## Try the round-screen demo

Run `python -m http.server 8000` in this repository and open [the preview](http://localhost:8000/demo/). Select **Run comparison** to watch the same r8 expressions on two round screens. Joy switches to surprise mid-performance, then to thinking mid-transition. You can also drag either face to try touch gaze in **Idle** and **Listen**.

Open the [procedural comparison](http://localhost:8000/demo/?mode=procedural) to run the same controls against five expressions drawn from live geometry.

## Explore the expression history

The bilingual workbench brings **11 major editions** onto one timeline, from the original EAFs and first artwork to Mosaico Square Pop and DeskBot's live geometry. Compare **two to four editions**, choose from **32 semantic names**, and inspect entry, performance and return. Each edition plays its recorded assets and mappings.

![Expression evolution workbench comparing the original EAFs and live procedural face](docs/media/history-overview.png)

```sh
git clone --recurse-submodules https://github.com/404-NOT-FOUND-ERROR/Real-time-ESP-reaction-workspace.git
cd Real-time-ESP-reaction-workspace
python scripts/serve.py
```

Open [the English workbench](http://127.0.0.1:8769/history/?lang=en). Switch language in the top right. Select a panel, choose an edition in the left rail, then select an emotion. Pause, scrub, step by 40 ms, change speed, and choose device shape or full canvas. Each panel has its own mirror setting.

![Four-way comparison of micro-motion, Mosaico Square Pop, DeskBot DFM1 and live geometry](docs/media/history-comparison.png)

**Same time** keeps each edition's original speed. **Same progress** aligns its complete duration. **Quick cuts** sends joy → surprise → thinking → idle during playback. Drag the current runtime or procedural face in idle and listening to try gaze.

The procedural edition currently includes idle, listening, joy, surprise and thinking. The archive checks all 275 available edition/semantic combinations. Use current Chrome or Edge for GIF frame decoding. The historical library is pinned as a Git submodule. For an existing clone, run `git submodule update --init library` before starting. [Sources and playback details](docs/history.md)

The full procedural DeskBot candidate now handles 29 semantic entries and has passed installation and device UI checks. Physical motion and three audible conversation rounds are next. The first measured complete-update intervals average 81.25 ms during idle and 119.48 ms during transitions. [Device trial and performance](docs/procedural-device-trial.md)

| Input | On-screen response |
| --- | --- |
| Touch | The pupils follow the contact in idle and listening. The eyelids lag slightly, and release adds a small rebound. |
| Dual microphones | During listening, stable sound direction can prompt a glance. Touch takes priority. |
| Expression event | The DFM1 player takes the current eye layers and background into the new pose while carrying the recent motion of each eye. A one-shot performance returns to idle when it finishes. |

[Runtime and integration](docs/integration.md) · [Device validation](docs/validation.md)

## Related projects

The **Face Expression Parametric Workbench** produces the artwork, timing and semantic bindings. This workspace handles runtime reactions. **DeskBot Hardware** hosts the device and display integration.

[Face Expression Parametric Workbench](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench) · [DeskBot Hardware](https://github.com/404-NOT-FOUND-ERROR/DeskBot-Hardware) · [Grok Bot Study](https://github.com/legendtired/grok-bot-study) (motion research reference)

[MIT License](LICENSE) · [Asset provenance](docs/provenance.md)
