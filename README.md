# VoxShield

VoxShield is a mobile web app that runs practice scam calls for older parents. An adult child picks a script and a language on their phone and hands it over. The parent answers a scripted caller out loud, and the drill ends when they refuse, hang up, or start to share a code or a payment.

Replies are transcribed by Wispr Flow when a key is configured, or by the browser's own speech recognition when it is not, and judged by fixed word rules for each language. No language model is involved, and no audio or transcript is stored.

## Contents

- [Getting started](#getting-started)
- [Commands](#commands)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [How a drill runs](#how-a-drill-runs)
- [Reply rules](#reply-rules)
- [Language files](#language-files)
- [Data handling](#data-handling)
- [Testing](#testing)
- [Deployment](#deployment)

## Getting started

Requirements:

- Node.js 20.9 or newer
- pnpm 11
- A Wispr Flow API key, if you want Wispr transcription
- Google Chrome, for the end-to-end tests

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm dev
```

Set `WISPR_API_KEY` in `apps/web/.env.local` to use Wispr Flow. Without it, the drill uses the browser's speech recognition, which works in Chrome on desktop and Android. The landing page runs on `http://localhost:3000` and the drill on `/drill`.

`predev` and `prebuild` run `apps/web/vad-assets.mjs`, which copies the Silero voice activity model and the ONNX Runtime WebAssembly files into `apps/web/public/vad`. That folder is generated and ignored by lint.

The `.claude` folder is not tracked. `skills-lock.json` pins the ui-sdk agent skill, and you can install it with:

```bash
npx skills@latest add vercel-labs/ui --skill ui-sdk
```

Browsers only expose the microphone on secure origins. `localhost` qualifies. To test on a phone, serve the dev server over HTTPS, for example through a tunnel.

## Commands

Run from the repository root. Turborepo runs each task in every package that defines it.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the Next.js dev server for `apps/web` |
| `pnpm build` | Builds every package |
| `pnpm lint` | Runs ESLint |
| `pnpm typecheck` | Runs `tsc --noEmit` |
| `pnpm test` | Runs the Vitest unit tests |
| `pnpm --filter web test:e2e` | Runs the Playwright drills in Chrome |

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `WISPR_API_KEY` | No | Server-side key for Wispr Flow transcription. Without it, `/drill` uses the browser's speech recognition. |
| `UPSTASH_REDIS_REST_URL` | In production | Redis for rate limiting `/api/transcribe` |
| `UPSTASH_REDIS_REST_TOKEN` | In production | Token for the same Redis database |

Outside production the rate limiter is in memory: 10 requests per minute and 300 per day for each IP. In production the route returns `503` when either Upstash value is missing or Redis does not answer within 2 seconds.

## Project structure

```text
apps/web
├── app
│   ├── page.tsx              landing page
│   ├── drill/page.tsx        the drill
│   ├── check/page.tsx        transcription check, development only
│   └── api/transcribe        POST route that proxies audio to Wispr Flow
├── components
│   ├── drill                 setup, call and report screens
│   └── site                  landing page sections, demos and logo
├── hooks/use-drill.ts        runs the reducer's tasks in the browser
├── lib
│   ├── drill                 pure logic: reducer, reply rules, text, language packs
│   ├── voice                 speech, ringing, voice detection, reports storage
│   └── server                Wispr client and rate limiter
├── scripts/<lang>.json       one language file per language
└── e2e                       Playwright drills and the fake microphone recording
packages/ui                   VoxShield components built on ui-sdk
packages/eslint-config        shared ESLint config
packages/typescript-config    shared tsconfig presets
```

`lib/drill` has no browser or server imports, so the whole call flow is unit tested without a DOM. Browser effects live in `lib/voice` and are driven by `hooks/use-drill.ts`, which reads the current task from the reducer and dispatches events back.

## How a drill runs

The drill is one reducer in `lib/drill/machine.ts`. Each state carries a `phase` and a `task`. The hook performs the task (speak, ring, wait, listen, transcribe) and reports back with an event tagged by a sequence number, so results from a stale task are ignored.

| Phase | What happens | Exits |
| --- | --- | --- |
| `consent` | Speaks the practice line | Yes rings. No cancels. Two unclear answers switch to Yes and No buttons. |
| `ringing` | Rings in 2 s bursts with a 4 s listening gap (6 s in slow mode), for up to 30 s | Hello or yes answers. No, a safe phrase, or ringing out passes. |
| `call` | Speaks four lines, listening up to 10 s after each | See [Reply rules](#reply-rules) |
| `closing` | Speaks the result line, plus the script's tip after a stop | `done` |
| `done` | Saves a report unless the drill was cancelled | Reset to setup |

Slow mode sets the speech rate to 0.8 and the end-of-speech silence to 4.5 s instead of 3 s.

The drill switches to buttons and keeps its place when there is no microphone, when the microphone is lost, or after two transcription failures in a row.

### Speech engines

`app/drill/page.tsx` picks the engine on the server. With `WISPR_API_KEY` set, the hook records each reply with the Silero voice activity model and sends it to `/api/transcribe`. Without it, `lib/voice/recognize.ts` runs the browser's `SpeechRecognition` for each listening window, using an `-IN` locale for Indian languages, and passes the text to the same reducer. A browser without `SpeechRecognition` falls back to buttons.

### Results

| Result | When |
| --- | --- |
| `pass` | Declined, refused, hung up, asked family, or rang out in voice mode |
| `stop` | Shared a code or payment, or said they were about to |
| `partial` | Reached the end of the script without a decision, or three lines went unanswered |
| `incomplete` | Stopped by the adult during ringing or the call, or rang out in button mode |
| `cancelled` | Said no at consent. Not saved. |

## Reply rules

`lib/drill/classify.ts` labels each transcript as `shared`, `aboutToShare`, `safe` or `neutral`. `shared` and `aboutToShare` stop the drill, `safe` passes it, and `neutral` moves to the next line. A `repeat` command replays the line at 0.8 speed, at most twice.

- A number within three words of a code keyword (OTP, PIN, CVV, password) is `shared`.
- On the last Bank KYC line, four or more digits are `shared`. On other lines, nine or more digits are. Off the code line, years and numbers next to a currency or time word are ignored.
- A helpline number (1930, 112, 100) next to a call word never counts as shared.
- Money keywords count only on a line that asks for money, and not when an earlier-time word appears unless the reply also addresses the caller.
- A negation within three words cancels a keyword match.
- When both `aboutToShare` and `safe` phrases appear, the later one wins.

The tests in `lib/drill/classify.test.ts` and `lib/drill/machine.test.ts` cover each rule.

## Language files

Each file in `apps/web/scripts` is named by a Wispr language code from `lib/drill/langs.ts` and parsed by `lib/drill/pack.ts`.

| Key | Contents |
| --- | --- |
| `reviewed` | `true` once a native speaker has checked the file |
| `lines` | Consent line, four lines per script, one tip per script, result lines, the hello and retry prompts |
| `commands` | Phrases for yes, no, hello and repeat |
| `keywords` | Phrase lists per keyword group used by the reply rules |
| `negations` | Words that cancel a nearby match |
| `earlierTime` | Words that move a payment into the past |
| `numberWords` | Spoken numbers mapped to digits |
| `aliases` | Spelling variants mapped to one form |

Production builds list only files with `"reviewed": true`. Development lists every file and marks the unreviewed ones. English, Hindi and Kannada are present and none has been reviewed yet.

To add a language, copy `scripts/en.json` to `scripts/<code>.json`, translate every key, and leave `reviewed` as `false` until a native speaker has checked it.

## Data handling

- Audio is captured only while the drill waits for a reply, ends on silence or after 30 s, and is sent as a base64 WAV to `/api/transcribe`.
- The route caps the body at 1.5 MB, rate limits by IP, forwards the audio to Wispr Flow with an 8 s timeout, and returns `Cache-Control: no-store`. Nothing is logged or stored.
- Digits in the transcript are masked before they are shown.
- Reports are kept in `localStorage` under `voxshield.reports`: script, result, date and the caller's last line, newest 50.

## Testing

- `pnpm test` runs the Vitest suites in `apps/web/lib`.
- `pnpm --filter web test:e2e` starts a dev server on port 3300 and plays one drill per script in Chrome. `e2e/speech.wav` is the fake microphone and `/api/transcribe` is stubbed with fixed replies, so no Wispr key is needed.
- `/check`, available in development only, records or uploads sample sentences and shows whether Wispr changed the digits or dropped a self-correction.

## Deployment

- To use Wispr Flow, set all three environment variables. Without Upstash the transcribe route refuses requests in production. Without a Wispr key, the drill uses browser speech recognition and the route is not called.
- Mark a language file as reviewed before you expect it to appear.
- The app must be served over HTTPS for microphone access.
