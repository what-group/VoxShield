import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { PACKS } from "@workspace/drill/packs"
import { linesOf, parseSpoken } from "@/lib/server/speak-input"

const line = PACKS[0]?.lines.pass.refused ?? ""
const url = (text: string, voice = "app") =>
  new Request(`http://localhost/api/speak?${new URLSearchParams({ lang: "en", voice, text })}`)
const route = async () => (await import("./route")).GET

describe("speak input", () => {
  const ask = (params: Record<string, string>) => parseSpoken(new URLSearchParams(params), PACKS)

  test("accepts every line of a pack", () => {
    for (const pack of PACKS) {
      for (const text of linesOf(pack)) {
        expect(ask({ lang: pack.lang, voice: "caller", text })).toEqual({ lang: pack.lang, voice: "caller", text })
      }
    }
  })

  test("refuses anything else", () => {
    expect(ask({ lang: "en", voice: "app", text: "Read this for me" })).toBeNull()
    expect(ask({ lang: "hi", voice: "app", text: line })).toBeNull()
    expect(ask({ lang: "en", voice: "narrator", text: line })).toBeNull()
    expect(ask({ lang: "en", voice: "app" })).toBeNull()
  })
})

describe("speak route", () => {
  const usage = { character_count: 100, next_character_count_reset_unix: 4_102_444_800 }
  const upstream = vi.fn(async (input: string) =>
    input.includes("/user/subscription") ? Response.json(usage) : new Response(new Uint8Array([1, 2, 3])),
  )
  const spoken = () => upstream.mock.calls.filter(([input]) => input.includes("/text-to-speech/"))

  beforeEach(() => {
    vi.resetModules()
    upstream.mockClear()
    vi.stubGlobal("fetch", upstream)
    vi.stubEnv("ELEVENLABS_API_KEY", "test-key")
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  test("is unavailable without a key", async () => {
    vi.stubEnv("ELEVENLABS_API_KEY", "")
    expect((await (await route())(url(line))).status).toBe(503)
    expect(upstream).not.toHaveBeenCalled()
  })

  test("speaks a line once and then serves the copy", async () => {
    const get = await route()
    const first = await get(url(line))
    expect(first.headers.get("content-type")).toBe("audio/mpeg")
    expect(new Uint8Array(await first.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3]))
    expect((await get(url(line))).status).toBe(200)
    expect(spoken()).toHaveLength(1)
  })

  test("refuses once the ElevenLabs budget is spent", async () => {
    vi.stubEnv("ELEVENLABS_TOTAL_CREDIT_LIMIT", "100")
    const response = await (await route())(url(line))
    expect(response.status).toBe(429)
    expect(spoken()).toHaveLength(0)
  })

  test("caps production speech in memory without Upstash", async () => {
    vi.stubEnv("IS_PRODUCTION", "true")
    vi.stubEnv("ELEVENLABS_PRODUCTION_CREDIT_LIMIT", String(line.length))
    const get = await route()
    expect((await get(url(line))).status).toBe(200)
    expect((await get(url(PACKS[0]?.lines.stop ?? ""))).status).toBe(429)
  })

  test("never sends other text upstream", async () => {
    expect((await (await route())(url("anything at all"))).status).toBe(400)
    expect(upstream).not.toHaveBeenCalled()
  })

  test("hides an upstream failure", async () => {
    upstream.mockImplementation(async (input: string) =>
      input.includes("/user/subscription") ? Response.json(usage) : new Response("quota", { status: 401 }),
    )
    const response = await (await route())(url(line))
    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({ error: "upstream" })
  })
})
