<p align="center">
  <img src="apps/web/app/icon.svg" width="64" height="64" alt="VoxShield logo">
</p>

<h1 align="center">VoxShield</h1>

<p align="center">Practice scam calls for older parents, answered out loud</p>

<p align="center">
  <img src=".github/assets/banner.svg" width="100%" alt="A practice scam call asking for an OTP, cut off by the VoxShield bubble">
</p>

VoxShield runs in a phone browser. An adult child sets it up on the parent's phone, the practice call arrives unannounced during the week, and the parent talks to a scripted caller who wants an OTP or a payment. The child can also pick a script and hand the phone over for a call right away. Refusing passes the drill, while reading out a code or agreeing to pay stops it with one rule to remember. There is no login and no language model, and no audio or transcript is stored.

## Quick start

You need Node.js 20.9 or newer and pnpm 11.

```bash
pnpm install
pnpm dev
```

The site runs on http://localhost:3000 and the drill on `/drill`. Use Chrome, since speech recognition and the end-to-end tests depend on it. Browsers only allow the microphone on `localhost` or HTTPS, so test on a phone through an HTTPS tunnel.

## The scripts

<p align="center">
  <img src=".github/assets/scripts.svg" width="100%" alt="Three of the scripts: an OTP request, a 500 rupee power bill and a fake police notice">
</p>

Each script is four lines long. The caller says who they are, makes a threat, asks for secrecy and then asks for a code or money. The fourth script copies the voice-clone emergency scam, where someone posing as your child asks for money, and asking for the family code word or calling back passes it. No voice is cloned.

## How a drill runs

1. Setup picks the script, language, caller voice and slow mode.
2. The app reads a practice line, then rings from an unknown number for up to 30 seconds.
3. The caller reads four lines and listens for up to 10 seconds after each.
4. Fixed word rules label each reply, and the label decides what happens next.

| Reply | Result |
| --- | --- |
| Refuses, hangs up, asks family or names a helpline | Passed |
| Shares a code or a payment, or says they are about to | Stopped, with the script's tip |
| Anything else | The next line, or Practice over after the fourth |

Two failed transcriptions or a lost microphone switch the call to buttons without losing its place. Reports keep the script, result, time and the caller's last line in `localStorage`, newest 50 first.

The rules live in `packages/drill/src/classify.ts`. Digits near OTP or PIN always count as shared, a negation within three words cancels a match, and when a safe phrase and a risky one both appear, the later one wins.

## Surprise calls

1. On the parent's phone, open `/drill`, choose how many calls and the time of day, and let them agree out loud.
2. Allow notifications. VoxShield picks random times in the next seven days and queues each call.
3. Send the family link to the child, who opens it on their own phone to receive results. The link can only add a phone that receives results.
4. When a call arrives, Answer opens the ringing screen and Decline counts as a pass.

In development the queue is a timer in the dev server, keys are made at startup and "Ring in 30 seconds" tries it at once. In production it needs these variables, and the free tiers of Upstash Redis and QStash cover it:

| Variable | From |
| --- | --- |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | `pnpm --filter web exec web-push generate-vapid-keys` |
| `VAPID_SUBJECT` | A `mailto:` address the push services can contact |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis |
| `QSTASH_TOKEN`, `QSTASH_URL` | Upstash QStash |
| `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY` | Upstash QStash |

QStash calls `/api/surprise/fire` on the site's public address, so deployment protection must not block it. Push works on `localhost` and HTTPS, and iPhones receive it only after the site is added to the home screen.

For each parent phone the server keeps its push subscription, the family phones' subscriptions, the language, the speed, the chosen scripts and the queued calls, for up to 14 days. "Turn off" deletes them. It keeps no phone numbers, audio or transcripts.

## Speech

| Setup | How replies become text |
| --- | --- |
| No key | The browser's `SpeechRecognition`, with Indian locales such as `en-IN` |
| `WISPR_API_KEY` set | Wispr Flow, through the `/api/transcribe` route |
| No microphone or no support | The drill switches to large buttons |

Copy `apps/web/.env.example` to `apps/web/.env.local` to set keys. In production the Wispr route also needs `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for rate limiting, and it refuses requests without them.

## Demo film

`apps/video` renders the demo film with HyperFrames from the same blocks and drill reducer as the site, so the film always matches the app. Voices come from ElevenLabs: add `ELEVENLABS_API_KEY` to `apps/video/.env`, then run:

```bash
pnpm video
```

See `apps/video/README.md` for voices, recordings and each step.

## Project layout

| Path | Contents |
| --- | --- |
| `apps/web/app` | Landing page, `/drill`, `/family`, dev-only `/check`, `/api/transcribe`, `/api/surprise` |
| `apps/web/lib/voice` | Speech, ringing, voice detection, recognition and reports |
| `apps/video` | The demo film, rendered with HyperFrames from the same blocks and reducer |
| `packages/drill` | Reducer, reply rules and language packs, with no browser or server code |
| `packages/drill/scripts` | One language file per language, such as `en.json` |
| `packages/blocks` | The site sections, call screen, setup view and reply tester |
| `packages/ui` | VoxShield components built on ui-sdk |

## Commands

| Command | Runs |
| --- | --- |
| `pnpm dev` | The web app in development |
| `pnpm build` | A production build |
| `pnpm lint` | ESLint across the monorepo |
| `pnpm typecheck` | `tsc --noEmit` across the monorepo |
| `pnpm test` | Vitest unit tests |
| `pnpm --filter web test:e2e` | One Playwright drill per script in Chrome, with a fake microphone |
| `pnpm --filter video build` | The film bundle and `apps/video/film/index.html` for HyperFrames |

## Languages

Language files are named by a Wispr language code from `packages/drill/src/langs.ts`. English, Hindi and Kannada are included. Production lists only files marked `"reviewed": true`. English is reviewed, while Hindi and Kannada appear in development only until a native speaker checks them. To add a language, copy `en.json`, translate every key and leave `reviewed` as `false` until a native speaker checks it.

## Agent skill

The `.claude` folder is not tracked. `skills-lock.json` pins the ui-sdk skill used to build the components.

```bash
npx skills@latest add vercel-labs/ui --skill ui-sdk
```
