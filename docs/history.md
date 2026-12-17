# Face evolution workbench

The interactive archive compares the original Espressif / VOCAT EAF clips, the first 480 px artwork, the first color trials, the full 240 px performances, two layered AFM generations, Mosaico's Square Pop branch, DeskBot's round-screen DFM1 player and the current procedural face.

## Run locally

From the repository root, run:

```powershell
python scripts/serve.py
```

Open `http://127.0.0.1:8769/history/?lang=zh-CN`. The server mounts the pinned `library` Git submodule at `/library/`. Initialize it with `git submodule update --init library`. On this workstation the existing sibling expression-library checkout is also discovered automatically. Pass `--library` to use another checkout.

## Compare

- Select an edition in the left timeline to load it into the active comparison panel.
- Choose two to four panels and select any expression represented in each edition.
- Play in original time or align each full performance by progress. Pause, replay, scrub or step by 40 ms.
- Choose the complete animation or continuous loop. Use each panel's mirror control to match device playback.
- The DeskBot runtime and procedural editions support pointer gaze in idle and listening. Quick cuts interrupt joy, surprise and thinking before returning to idle.

The first authored GIF collection and the generated performance GIFs use `ImageDecoder` frame access, which supports synchronized playback and seeking. Historical EAF, AFM and DFM1 samples go through their existing project decoders.

The Mosaico Square Pop edition remains a distinct branch for the rounded-rectangle display. The DeskBot timeline follows the contour micro-motion artwork through the 360 px DFM1 player to the live procedural renderer.

## Editions and sources

| Edition | Playback source | Shape |
| --- | --- | --- |
| Original EAF | Original profiles and EAFs in `expression-workbench-data.js` | Paired eyes on black |
| First 480 artwork | Nine original files in `mosaico-eaf-480/source-gif/` | Full square |
| First color trials | Current profiles in `expression-workbench-data.js` | Three color replacements with inherited source mappings |
| First generated artwork | `output/imagegen/airboat-expression-study-20261120/gif/` | Original GIF canvas |
| Complete performances | `expression-complete-data.js` | 240 px entry, body and return |
| Layered 480 | Optimized AFM pack and player | 480 px master |
| Micro-motion | Contour AFM pack and player | 480 px DeskBot master |
| Square Pop | Square AFM pack and player | Mosaico rounded rectangle |
| Published DFM1 | `history/snapshots/dfm-published.js` from `b6af924` | DeskBot circle |
| Interruptible DFM1 | Current `demo/dfm-player.js` | DeskBot circle |
| Procedural | Current `demo/procedural-face.js` | DeskBot circle |

The archive indexes 32 semantic names across 11 major stages. The procedural edition exposes all 29 DeskBot firmware entries, including aliases with shared visuals and distinct playback behavior. Run `python scripts/export-procedural-motion.py <path-to-studio_procedural_motion.h>` to refresh its browser data from a known firmware build. The generated asset records the source hash.

The published and current DFM1 players read the same `demo/assets/face-motion.dfm`. SHA-256 is `25b39d74cd08e29c0a2c2b954ffde67f20054b9dec17c60560ed476f40742d73`. Their transition behavior can be compared against identical artwork.

Use current Edge or Chrome for the GIF decoder. GIF timestamps determine seeking and synchronization. Authored entry/body/return markers also determine body looping. The player closes decoders when replacing a panel and drops results from earlier loads.

Browser playback validates resource decoding, timing and interaction. Device validation measures physical frame delivery, touch and speaker behavior separately.
