# Real-time ESP Reaction Workspace

**English** · [简体中文](README.zh-CN.md)

A real-time reaction layer for DeskBot’s 360 × 360 circular display on ESP32-S3. The eyes follow touch and settle with a soft rebound. New expressions continue from the current face and background color.

![DeskBot browser demo showing touch gaze and interrupted expressions](docs/media/reaction-preview.gif)

*Browser render using the DeskBot r8 pack. Touch and release, followed by joy → surprise → thinking.*

## Try the round-screen demo

Run `python -m http.server 8000` in this repository and open [the preview](http://localhost:8000/demo/). Drag across the face and release. Select **Joy**, **Surprise**, and **Thinking** in quick succession to interrupt the in-progress expression. **Listen** opens the second gaze-enabled state.

| Input | On-screen response |
| --- | --- |
| Touch | The pupils follow the contact in idle and listening. The eyelids lag slightly, and release adds a small rebound. |
| Dual microphones | During listening, stable sound direction can prompt a glance. Touch takes priority. |
| Expression event | The DFM1 player blends the current eye layers and background into the new pose. A one-shot performance returns to idle when it finishes. |

[Runtime and integration](docs/integration.md) · [Device validation](docs/validation.md)

## Related projects

The **Face Expression Parametric Workbench** produces the artwork, timing and semantic bindings. This workspace handles runtime reactions. **DeskBot Hardware** hosts the device and display integration.

[Face Expression Parametric Workbench](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench) · [DeskBot Hardware](https://github.com/404-NOT-FOUND-ERROR/DeskBot-Hardware) · [Grok Bot Study](https://github.com/legendtired/grok-bot-study) (motion research reference)

[MIT License](LICENSE) · [Asset provenance](docs/provenance.md)
