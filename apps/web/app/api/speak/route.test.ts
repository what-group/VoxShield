import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { PACKS } from "@workspace/drill/packs"
import { linesOf, parseSpoken } from "@/lib/server/speak-input"

const line = PACKS[0]?.lines.pass ?? ""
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
  const upstream = vi.fn(async () => new Response(new Uint8Array([1, 2, 3])))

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
    expect(upstream).toHaveBeenCalledTimes(1)
  })

  test("never sends other text upstream", async () => {
    expect((await (await route())(url("anything at all"))).status).toBe(400)
    expect(upstream).not.toHaveBeenCalled()
  })

  test("hides an upstream failure", async () => {
    upstream.mockResolvedValueOnce(new Response("quota", { status: 401 }))
    const response = await (await route())(url(line))
    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({ error: "upstream" })
  })
})
