<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## VoxShield app

- Pure logic is in `lib/drill`: `text.ts` (normalising, digit joining, masking), `classify.ts` (reply labels), `machine.ts` (the one reducer) and `pack.ts` (language files). Keep it free of browser and server APIs.
- Browser effects are thin adapters in `lib/voice`, run by `hooks/use-drill.ts`. Server code is in `lib/server` and `app/api/transcribe`.
- Language files are `scripts/<lang>.json`, named by a Wispr language code from `lib/drill/langs.ts`. New files ship with `"reviewed": false`; production lists only files a native speaker has reviewed.
- `pnpm test` runs Vitest. `pnpm test:e2e` runs one Playwright drill per script on the installed Google Chrome at port 3300, with `e2e/speech.wav` as a fake microphone.
- Set `WISPR_API_KEY`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (see `.env.example`). In production the transcribe route refuses requests when Upstash is missing or unreachable.
