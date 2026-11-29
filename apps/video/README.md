# VoxShield demo film

A 2:59 film rendered with [HyperFrames](https://hyperframes.heygen.com). It opens on a real scam call that turns out to be a VoxShield drill, then a narrator explains why it matters and how it works. It ships with two audio tracks, Hinglish and English, over the same picture and English captions. Every phone and desk screen is the site's own code from `packages/blocks`, and every call state comes from the drill reducer in `packages/drill`.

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
| Caller | The words come from real calls with VoxShield's own Gemini Live caller (`tools/live-call.mjs`). They sit in `recordings/caller-lines.txt` and are voiced by Indian ElevenLabs voices through a phone filter (`tools/caller-voice.mjs`), because the Live voice did not sound Indian |
| Narrator | A Hindi ElevenLabs voice reading `recordings/narration.json`, timed word by word for the captions, and an Indian English voice reading each caption at the same moment |
| Parent and app lines | ElevenLabs voices in `recordings/voices.json`, with `ELEVENLABS_API_KEY` in `apps/video/.env` |
| Music | Two ElevenLabs Music pieces in a dark thriller style: the intro and the score after the twist |
| Background | Voice-free sound on both ends: the caller's office or street through the phone filter while they talk, and the mother's home while she talks |

## Commands

Run these from the repository root.

| Command | Does |
| --- | --- |
| `pnpm --filter video calls` | Records new caller turns from Gemini. Each run is a new take |
| `pnpm --filter video caller` | Voices `recordings/caller-lines.txt` again after you edit it |
| `pnpm --filter video audio` | Makes the narration, parent lines, ringtone and backgrounds and measures every clip |
| `pnpm video:build` | Bundles the film and writes `film/index.html` |
| `pnpm video:preview` | Opens the film in HyperFrames Studio |
| `pnpm video:render` | Renders `film/renders/voxshield-demo.mp4` with Hinglish narration |
| `pnpm --filter video render:en` | Renders `film/renders/voxshield-demo-en.mp4` with English narration |
| `pnpm --filter video dual` | Joins both into `film/renders/voxshield-demo-dual.mp4` with two audio tracks |
