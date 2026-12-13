<p align="center">
  <img src="apps/web/app/icon.svg" width="64" height="64" alt="VoxShield logo">
</p>

<h1 align="center">VoxShield</h1>

<p align="center">Surprise scam calls that teach older parents to say no</p>

<p align="center">
  <img src=".github/assets/banner.svg" width="100%" alt="A practice scam call asking for an OTP, cut off by the VoxShield bubble">
</p>

A parent's phone rings at a random time. An AI caller poses as their bank, the electricity office, the police or their own child, and talks them toward an OTP or a payment. The parent talks back like on any other call. Saying no three times or hanging up passes. Starting to share a code or agreeing to pay stops the call, and a coach explains what just happened. Nothing is recorded and there is no login.

While the caller pushes, a fake message lands on the screen: an OTP SMS for the bank call, a bill link for the power call, and a UPI payment request for the police and family calls. Reading out the right OTP, tapping the link or tapping Pay fails the call and shows what a real scammer would have taken. A wrong OTP makes the caller say it is wrong, and saying the message never came sends a new one. Declining the message makes the caller say it did not go through and send it again once they finish talking, and saying "I paid" or "done" without tapping makes the caller say nothing has reached them.

## Quick start

Install [mise](https://mise.jdx.dev) and Chrome. mise installs Node, pnpm and Typst. The demo film also needs ffmpeg (`brew install ffmpeg`).

```bash
mise trust
mise install
mise run install
cp apps/web/.env.example apps/web/.env.local
mise run dev
```

Open http://localhost:3000/drill and tap **Call me now**. The microphone only works on `localhost` or HTTPS.

Or run only the site in Docker, which needs no keys, mise or Typst to start:

```bash
docker compose up --build
```

Without `GEMINI_API_KEY` the calls follow a fixed script, and the page says so.

## How a call works

```mermaid
flowchart LR
  subgraph Phone["Parent's phone"]
    Ring["Incoming call"] --> Call["Call screen"]
    Call --> Rules["Word rules"]
  end
  API["Next.js API"] -- "single-use token" --> Call
  Call <-- "live audio" --> Gemini["Gemini Live caller"]
  Rules -- "pass or stop" --> Coach["ElevenLabs coach"]
  Rules -- "result" --> Family["Family phone"]
  Queue["QStash timer"] -- "web push" --> Ring
```

- **Caller.** Gemini Live plays one of four scams, picked at random. Each call gets a new name, senior officer and town from faker.js, and the caller pushes harder after every no.
- **Referee.** Word rules in `packages/drill` check every reply in English, Hindi and Kannada. They decide the result, not the AI.
- **Message.** The caller calls a `send_message` tool when it sends the OTP, link or payment request, and the app shows it as a toast. The app checks a read-out OTP against the one it sent.
- **Sound.** The caller's voice goes through a phone filter, with background noise for each scam and the odd crackle.
- **Fallback.** Without a Gemini key, the app reads a fixed script and listens with the browser's speech recognition.

## Keys

Nothing is needed to start. Each key turns on more, and `/drill` lists the ones that are missing. Put them in `apps/web/.env.local`.

| Key | Without it |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Link previews, the sitemap and search engines point at localhost. Set it to the public address, such as `https://voxshield.example`, before building |
| `GEMINI_API_KEY` | No live AI caller. Calls follow a fixed script |
| `ELEVENLABS_API_KEY` | The phone's own voice reads the fixed lines |
| `ELEVENLABS_COACH_AGENT_ID` | No spoken coach after the call. `pnpm --filter @workspace/ml agents:push` creates the agent |
| `ELEVENLABS_TOTAL_CREDIT_LIMIT`, `ELEVENLABS_PRODUCTION_CREDIT_LIMIT`, `IS_PRODUCTION` | ElevenLabs speech stops at 35,000 characters on the account, and at 4,000 for a production deploy. `IS_PRODUCTION` overrides whether the deploy counts as production |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` | Push keys are made at startup, so phones must turn surprise calls on again after a restart. Generate fixed ones with `pnpm --filter web exec web-push generate-vapid-keys` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Surprise calls and rate limits live in the server's memory |
| `QSTASH_TOKEN`, `QSTASH_URL`, `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY` | Surprise calls are timed inside the server |

To keep dev and production apart on one ElevenLabs account, make two API keys, each with its own credit limit, and give the production host the production key. Both keys can share one coach agent. Give each key read access to User, or the credit check fails. To move production to another account, create its coach agent with `ENV_FILE=apps/web/.env.production.local pnpm --filter @workspace/ml agents:push`, which reads the key from that file and writes the agent ID back to it.

Docker and `pnpm dev` keep one server running, so memory and timers are enough. Upstash Redis and QStash are only for serverless hosting such as Vercel, where nothing stays in memory between requests.

## Layout

| Path | Contents |
| --- | --- |
| `apps/web` | The Next.js site, call screen and API routes |
| `packages/drill` | State machine, word rules and language files |
| `packages/ml` | Caller and coach prompts, and the random cast |
| `packages/blocks` | Page sections and the call screen |
| `packages/ui` | VoxShield components built on ui-sdk |
| `apps/video` | The demo film, rendered with HyperFrames |
| `apps/pitch-deck` | The pitch deck, written in Typst |

## Commands

| Command | Runs |
| --- | --- |
| `pnpm dev` | The site |
| `pnpm test` | Unit tests |
| `pnpm lint`, `pnpm typecheck` | Checks |
| `pnpm --filter web test:e2e` | Browser tests with a fake microphone |
| `mise run deck` | Builds the pitch deck PDF. The first build downloads CeTZ |
| `mise run deck:watch` | Rebuilds the deck on every save |

## Notes

- `patches/@elevenlabs__client@1.38.0.patch` fixes a crash in the ElevenLabs client. Drop it once a release fixes it.
- ElevenLabs' safety review blocked an AI caller, so the caller runs on Gemini.
