# VoxShield demo film

A 3:06 film rendered with [HyperFrames](https://hyperframes.heygen.com). It opens on a real scam call that turns out to be a VoxShield drill, then a Hinglish narrator, with English captions, explains why it matters and how it works. Every phone and desk screen is the site's own code from `packages/blocks`, and every call state comes from the drill reducer in `packages/drill`.

## How it fits together

| Path | Contents |
| --- | --- |
| `src/score/score.ts` | The timeline. It places every sound and feeds timed events to the real drill reducer |
| `src/score/live.json` | The words of each recorded caller turn |
| `recordings/narration.json` | The Hinglish script with an English caption for each line |
| `src/film` | The devices, the camera and the type-led scenes |
| `film/index.html` | The HyperFrames composition, written by `tools/emit.mjs` from the score |
| `film/assets` | Caller, parent, music, sound and screen files |
| `recordings/live-calls.json` | The calls to record: language, scam, random seed and the parent's replies |

## Sound

| Part | Comes from |
| --- | --- |
| Caller | A real call with VoxShield's own Gemini Live caller, recorded by `tools/live-call.mjs` with `GEMINI_API_KEY` from `apps/web/.env.local` |
| Narrator | A Hindi ElevenLabs voice reading `recordings/narration.json`, timed word by word for the captions |
| Parent and app lines | ElevenLabs voices in `recordings/voices.json`, with `ELEVENLABS_API_KEY` in `apps/video/.env` |
| Music | Two ElevenLabs Music pieces in a dark thriller style: the intro and the score after the twist |
| Background | The call-centre, office and police station sounds the app plays, through a phone filter |

## Commands

Run these from the repository root.

| Command | Does |
| --- | --- |
| `pnpm --filter video calls` | Records the caller turns again from Gemini. Each run is a new take |
| `pnpm --filter video audio` | Makes the narration, parent lines, ringtone and backgrounds and measures every clip |
| `pnpm video:build` | Bundles the film and writes `film/index.html` |
| `pnpm video:preview` | Opens the film in HyperFrames Studio |
| `pnpm video:render` | Renders `film/renders/voxshield-demo.mp4` |
