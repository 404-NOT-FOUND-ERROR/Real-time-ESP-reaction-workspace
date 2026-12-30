# DeskBot · Real-time ESP Reaction Workspace

**English** · [简体中文](README.zh-CN.md)

Pick **Playful**. Crimson Night sends out a bat to scare you, then ducks when it doubles back. Dust Trail nearly fumbles his cigar toss. His moustache saves the day.

[![Crimson Night and Dust Trail play Happy, Angry, Confused, Playful and Relaxed on two round displays](artifacts/round-face-v2/duet-en.gif)](https://raw.githubusercontent.com/404-NOT-FOUND-ERROR/Real-time-ESP-reaction-workspace/main/artifacts/round-face-v2/characters.html)

**[Download the bilingual offline lab](https://raw.githubusercontent.com/404-NOT-FOUND-ERROR/Real-time-ESP-reaction-workspace/main/artifacts/round-face-v2/characters.html)** · [See all 27 pairs](artifacts/round-face-v2/character-sheet.png) · [Build and measurements](docs/characters.md)

Save the page as `characters.html`, double-click it and select **EN** at the top right. The browser runs DeskBot’s C++ player locally, drawing both faces in real time at 360 × 360 pixels.

## Who breaks character first?

Turn off **Acting notes** and pick an expression. Look for the gesture that gives each character away. Then turn the notes back on and step through the moment frame by frame.

| Cue | Crimson Night · Vampire | Dust Trail · Cowboy |
| --- | --- | --- |
| Angry | He bares the tips of his fangs. Even after they disappear, he holds your gaze. | He squares up and holds perfectly still until one whisker twitches. |
| Thinking | His eyes dart from side to side. A smirk gives away the plan. | He studies his moustache. Two twitches later, he looks up with an answer. |
| Shy | He sneaks a glance and ducks when you catch him looking. | A wink knocks his moustache askew. Trying to fix it makes him blush. |

Drag either face during **Idle** or **Listening** to guide both pairs of eyes. Try **Happy → Surprised → Thinking** before the first act ends. Each new reaction picks up from the pose on screen.

## Watch the corners of the mouth

| Crimson Night | Dust Trail |
| :---: | :---: |
| ![Crimson Night speaking with small changes in fang exposure](docs/media/vampire-speech.gif) | ![Dust Trail speaking with a slight delay in his moustache](docs/media/cowboy-speech.gif) |
| The lips pull back just enough to reveal the fangs. | The lips lead and the whiskers follow. |

**Simulate speech** plays the same silent rhythm on both faces. On the device, the player measures loudness and high-frequency changes in the speaker audio to shape the opening and the corners of the mouth. The lips meet during a pause and return to the underlying expression at the end of the phrase.

## Start a character with one prompt

> Make a little owl who tries to look brave. When startled, he shrinks into a ball. As soon as someone looks his way, he sits tall again. One ear tuft is still shaking. Give each emotion its own timing and build a round-screen preview I can step through.

1. Use the [expression design skill](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench/tree/main/skills/deskbot-expression-workflow) to plan the eyes, mouth, props and timing for each reaction.
2. [Preview and test](docs/characters.md) the **27 acts and 29 expression entries per character** with speech, gaze and interruptions.
3. Use the [firmware skill](https://github.com/404-NOT-FOUND-ERROR/DeskBot-Hardware/tree/main/.agents/skills/deskbot-firmware-face) to match the target player, check display updates and test voice on the device.

## Faster updates on a small screen

The ESP32-S3 tracks the outlines of each eye and the mouth separately. When a whisker moves, the display needs the area it left and the area it now covers. Across three separate idle recordings, the cowboy went from **15.97 to 22.40 completed updates per second**.

| Cowboy at idle | First build | Faster drawing | Outline-based updates |
| --- | ---: | ---: | ---: |
| Completed updates per second | 15.97 | 18.85 | 22.40 |
| Mean interval | 62.62 ms | 53.06 ms | 44.65 ms |

[See device samples, pixel checks and speech coverage](docs/characters.md#measurements)

## Explore 11 earlier editions

Compare two to four editions from the original EAF animations to layered art and live drawing. Align by time or progress, slow the action down, mirror it or step through frames. The archive covers 32 expression names. Its earlier procedural edition maps 19 acts and 10 aliases to 29 entries.

![Joy rendered by the layered player and the earlier procedural edition](docs/media/procedural-comparison-en.png)

```sh
git clone --recurse-submodules https://github.com/404-NOT-FOUND-ERROR/Real-time-ESP-reaction-workspace.git
cd Real-time-ESP-reaction-workspace
python scripts/serve.py
```

Open the [history workbench](http://127.0.0.1:8769/history/?lang=en), [procedural comparison](http://127.0.0.1:8769/demo/?lang=en&mode=procedural) or [r8 gaze demo](http://127.0.0.1:8769/demo/?lang=en). For an existing clone, run `git submodule update --init library` to fetch the historical assets.

<details>
<summary>Four-way comparison, gaze demo and rendering pipeline</summary>

![Four editions playing side by side](docs/media/history-comparison.png)

![Touch gaze and mid-act switches in r8](docs/media/reaction-preview.gif)

![From device events and poses through PSRAM and GFX to the round display](docs/media/rendering-pipeline-en.svg)

</details>

[Playback and sources](docs/history.md) · [Runtime and integration](docs/integration.md) · [Device validation](docs/validation.md) · [Earlier device trials](docs/procedural-device-trial.md)

## Related projects

The **Face Expression Parametric Workbench** produces the artwork, timing and semantic bindings. This workspace handles runtime reactions. **DeskBot Hardware** hosts the device and display integration.

[Face Expression Parametric Workbench](https://github.com/404-NOT-FOUND-ERROR/Face_Expression_Parametric_Workbench) · [DeskBot Hardware](https://github.com/404-NOT-FOUND-ERROR/DeskBot-Hardware) · [Grok Bot Study](https://github.com/legendtired/grok-bot-study) (motion research reference)

[MIT License](LICENSE) · [Asset provenance](docs/provenance.md)
