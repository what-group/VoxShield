import { afterEach, beforeEach, expect, test, vi } from "vitest"

import voices from "@workspace/ml/agents/voices.json" with { type: "json" }

const upstream = vi.fn(async (input: string) =>
  Response.json(input.includes("/user/subscription") ? { character_count: 100 } : { token: "fresh" }),
)
const ask = (body: unknown) => new Request("http://localhost/api/agent/voice", { method: "POST", body: JSON.stringify(body) })
const route = async () => (await import("./route")).POST

beforeEach(() => {
  vi.resetModules()
  upstream.mockClear()
  vi.stubGlobal("fetch", upstream)
  vi.stubEnv("ELEVENLABS_API_KEY", "test-key")
  vi.stubEnv("IS_PRODUCTION", "false")
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

test("a dropped call gets a fresh token for the same caller voice", async () => {
  const response = await (await route())(ask({ lang: "kn", voiceId: voices.callerWoman.id }))
  expect(await response.json()).toMatchObject({ voice: { token: "fresh", voiceId: voices.callerWoman.id, lang: "kn" } })
})

test("only the caller voices can be asked for", async () => {
  expect((await (await route())(ask({ lang: "en", voiceId: voices.coach.id }))).status).toBe(400)
  expect((await (await route())(ask({ lang: "en" }))).status).toBe(400)
  expect(upstream).not.toHaveBeenCalled()
})
