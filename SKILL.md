---
name: bi-bak-cizgi
description: Produce and extend "Bi Bak" cartoon Shorts (YouTube channel Bi Bak TR, Turkish) - the ink-outlined 3D/2D cartoon style with the turquoise-scarf seagull. Use when the user wants a new Bi Bak cartoon, changes to the Galata video, or uploads this package.
---

# Bi Bak cartoon Shorts

Portable copy of the working project behind "Galata Köprüsü'nü Satan Adam" (34.5 s, 1035 frames, 1080x1920, 30 fps). The user is a Turkish speaker working from an iPad: talk in plain, everyday Turkish, avoid technical words, and deliver a finished MP4 file they can save to Photos.

## Read in this order
1. This file (it wins where the two differ).
2. `temel/ANA-KILAVUZ.md`: the user's own skill for ideas, script, shot planning, engine gotchas. Its `setup.sh`, `mix.py` and `finish.sh` are NOT needed here (`mix.py` was never in the kit).
3. `ornek-galata-kareler.jpg`: the target look, 2 frames per second of the finished video.

## Channel facts
- Channel: Bi Bak TR. Short Turkish curiosity videos ("... neden ...?") plus these cartoon true stories. Signature: a white seagull with a turquoise scarf and a magnifying glass, in most shots as a silent, sceptical witness.
- Published/planned at packing time (28 Dec 2026): "Parmakların suda neden buruşur?" live 28 Dec; "Futbol topunda neden beşgen var?" 30 Dec; "Galata Köprüsü'nü Satan Adam" 1 Jan 2027 18:00 (TR). Suggested rhythm: Mon / Wed / Fri.
- Voice: ElevenLabs, voice "Emrullah" (`DpEiQMnL9WxMsymCsjPY`), model eleven_v4. It reads slowly: 71 words came out at 34.5 s, so plan about 2.1 words per second. If ElevenLabs tools are connected, generate it (spends the user's credits, about 230 for this length); otherwise ask the user to make the voice in the ElevenLabs app and upload the mp3.
- Disputed stories get "anlatılanlara göre" in the script and a note in the description. Verify facts by web search. Never publish, upload or schedule without the user's explicit yes. YouTube's AI-use question is the user's own declaration: explain, let them answer.

## Setup (fresh environment)
Copy this folder somewhere writable, then:
```
cd proje && bash kur.sh
```
Needs node 18+, python3 with numpy + pillow, ffmpeg, and Playwright with Chromium. three.js and the drawing library are bundled. If Chromium cannot be found or downloaded, `CHROME=/path/to/chrome` points to another one. If no browser is possible at all, say so plainly in Turkish; do not fake a lower-quality result.

## Render time without a graphics card
Measured on a 12-thread PC: about 1.8 s per frame in software mode, 0.1-0.2 s with a GPU. A small cloud machine can be several times slower. So:
- Measure first: `node render.mjs stills/t "5,450,850"`. Tell the user the realistic total before the long render.
- Commands may have a time limit. Run in slices: `RESUME=1 MAXSEC=240 node render.mjs frames "0-1034"` and repeat until it reports 0 new frames, or run it in the background with RESUME=1.
- `WORKERS=2` helps only if there are spare cores; measure.
- Too slow? Draw every 2nd frame: `node render.mjs frames "0-1034" 2`, then `python3 finish.py slug 2`. It halves the time; motion looks a little choppier, like hand-drawn animation.

## Files in `proje/`
| File | Role | Per new story |
|---|---|---|
| `script.txt`, `voice.mp3`, `words.json` | narration, voice, word times (s) | replace |
| `web/story.js` | shots, lights, cameras, actors, props, effects per frame | rewrite |
| `web/cast.js` | people, poses, faces, gull, stamps, coins, key, bulb, bills | add people/props |
| `web/world_part.js` | sets: B bridge+city+sea, S square+clock tower, J cell, C classroom | reuse / add sets |
| `build.py` | builds `web/main.js` + `web/toon.js`; its `worldState` text places set props | rerun after any cast/world edit; extend for new sets |
| `audio.py` | synthesized music, effects, mix -> `mix_raw.wav` | rewrite cue table; `N` (frames) and the `F(...)` section times at top are for Galata |
| `render.mjs`, `sheet.py`, `finish.py` | frames, contact sheet, MP4 + QA | leave |

`story.js` is loaded directly (no build). Generated: `main.js`, `toon.js`. Never edit those.

## Steps for a new video
1. Idea and script with the user (temel guide, stages 2-3); wait for their choice.
2. Voice -> word times. Use ElevenLabs transcription, whisper, or `python3 timing.py voice.mp3 script.txt --out work`. Total frames = round(seconds x 30). Check the transcript matches the script.
3. Copy `proje/` to a new folder; keep Galata as reference. Write the shot table, then `story.js`.
4. Reuse the cast system: `PEOPLE` entries (jacket, pants, shirt, tie, vest, hat fedora/cap/polis/hair, skin, moustache, stout, ...) and the `L`/`R` arm poses and `expr` faces listed in `cast.js`. No real living people, no logos.
5. `python3 build.py`, render one still in the middle of every shot and at each key action, `python3 sheet.py stills/a a.jpg 6`, LOOK at it, fix, repeat. Show the sheet to the user before the long render.
6. `python3 audio.py`. Music sits 10 dB below the voice (deliberately quieter than the temel guide's rule, for clarity), effects about 6 dB below. You cannot hear it: say so and ask the user to listen.
7. Render all frames, `python3 finish.py slug`, look at `out/qa.jpg`, deliver the MP4 with title, description and pinned comment.

## Fast flat 2D engine (`seri/`) - use this for new videos by default
A flat 2D version of the same cast and gull (canvas only, no 3D sets): a whole video takes about a minute instead of a long render. Tell the user it is flat 2D, not the 3D look of Galata / Tencere.
- One folder per video: `seri/videolar/<ad>/` with `script.txt`, `voice.mp3`, `words.json` (word times), `story.js` (music, effects, cover, shots). Eleven worked examples are there. Drawing helpers: `seri/engine/kit.js`; people, faces and arm poses: `seri/engine/cizim.js`; effect names: `seri/ses.py`.
- `cd seri`; `bash dene.sh <ad>` draws 3 stills per shot into `videolar/<ad>/stills/sayfa.jpg` (LOOK at it); `bash yap.sh <ad> <dosya-adi>` makes the MP4, `kapak.jpg` and `qa.jpg` in `videolar/<ad>/out/`.
- `w('kelime', n)` gives the frame where the n-th such word starts (from 0; exact match first, else beginning). Check repeated words such as "Kürk"/"kürk": a wrong n makes a scene start at the wrong time.
- Titles, descriptions, tags, pinned comments and publish times: `seri/yayin/`.

## Traps already met
- Hands covering sign text; tower, stamps or ferry cropped at the narrow frame edge; prison bar across the face; speed lines drawn over a face (keep `order: 1` and place them behind the head); bills not on the palm. All only visible in stills, so look.
- Fonts: Windows had Arial Black, Georgia and Segoe Print. Elsewhere they fall back to DejaVu Sans, which is wider: check sign, stamp and blackboard text in stills and set `maxW` or a smaller size. Check ç ğ ı İ ö ş ü.
- Shot changes need fresh `KICKS` / flash frame numbers in `camAt`, and the same frame numbers in `audio.py`.

## Licences
three.js (MIT), drawing library from mromidev/claude-animated-shorts (MIT, `temel/LICENSE-toon.txt`). Music and effects are synthesized by `audio.py`.
