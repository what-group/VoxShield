# VoxShield demo film

A 2:40 demo film rendered with [HyperFrames](https://hyperframes.heygen.com). It reuses the site's own code: every phone and desktop screen is a block from `packages/blocks`, drawn inside an iframe the size of a real device, and every call state comes from the drill reducer in `packages/drill`.

## How it fits together

| Path | Contents |
| --- | --- |
| `src/score/score.ts` | The timeline. It places every voice line, tap and sound, and feeds timed events to the real drill reducer |
| `src/film` | The scenes, the camera and the device frames |
| `film/index.html` | The HyperFrames composition, written by `tools/emit.mjs` from the score |
| `film/assets` | Narration, caller and reply audio, ambience, music and sound effects |
| `recordings` | Narration text, reply text, the voice choices and your own reply recordings |
| `tools` | Scripts that make the audio and write the composition |

## Voices

Every voice comes from ElevenLabs (`eleven_v4`). Put your key in `apps/video/.env`, copied from `.env.example`. The key stays on your machine and the file is ignored by git.

| Role | Set in | Notes |
| --- | --- | --- |
| Narrator | `recordings/voices.json` | Reads `recordings/narration.json` |
| Caller | `recordings/voices.json` | Reads the drill's own lines from `packages/drill/scripts`, through a phone-line filter |
| Parent | `recordings/voices.json` | A stand-in until you add your own recordings, listed in `recordings/LINES.md` |

`pnpm --filter video voices` lists Indian-accent voices from the ElevenLabs library to choose from. Generated audio is cached against `recordings/voices.lock.json`, so a line is only sent again when its text or voice changes.

## Commands

Run these from the repository root.

| Command | Does |
| --- | --- |
| `pnpm video` | Makes the audio, builds the film and renders the MP4 |
| `pnpm --filter video audio` | Makes or refreshes the voice and ambience files |
| `pnpm video:build` | Bundles the film and writes `film/index.html` |
| `pnpm video:preview` | Opens the film in HyperFrames Studio to scrub and edit |
| `pnpm video:render` | Renders `film/renders/voxshield-demo.mp4` |
| `pnpm --filter video dev` | Opens the film in Vite; add `?t=12.5` to the URL to see one moment |

Rendering needs FFmpeg and takes about four minutes.
