import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

const create = vi.fn(async (_request: unknown) => ({ name: "auth_tokens/short-lived" }))

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    authTokens = { create }
  },
}))

const ask = (body: unknown) =>
  new Request("http://localhost/api/agent/session", { method: "POST", body: JSON.stringify(body) })
const route = async () => (await import("./route")).POST

describe("agent session route", () => {
  const upstream = vi.fn(async (input: string) =>
    Response.json(input.includes("/user/subscription") ? { character_count: 100 } : { token: "short-lived" }),
  )

  beforeEach(() => {
    vi.resetModules()
    upstream.mockClear()
    vi.stubGlobal("fetch", upstream)
    vi.stubEnv("ELEVENLABS_API_KEY", "test-key")
    vi.stubEnv("ELEVENLABS_COACH_AGENT_ID", "agent_coach")
    vi.stubEnv("GEMINI_API_KEY", "gemini-key")
    create.mockClear()
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  test("returns an ElevenLabs token for the coach", async () => {
    const response = await (await route())(ask({ role: "coach", lang: "hi" }))
    expect(await response.json()).toEqual({ provider: "elevenlabs", token: "short-lived" })
    expect(response.headers.get("cache-control")).toBe("no-store")
    expect(upstream.mock.calls.map(([input]) => input).join(" ")).toContain("agent_id=agent_coach")
  })

  test.each([{ role: "admin", lang: "en" }, { role: "caller", lang: "ta" }, { role: "caller" }, null])(
    "refuses %j",
    async (body) => {
      expect((await (await route())(ask(body))).status).toBe(400)
      expect(upstream).not.toHaveBeenCalled()
    },
  )

  test("the caller is unavailable without a Gemini key", async () => {
    vi.stubEnv("GEMINI_API_KEY", "")
    expect((await (await route())(ask({ role: "caller", lang: "en", script: "kyc" }))).status).toBe(503)
  })

  test("the coach is unavailable without an agent", async () => {
    vi.stubEnv("ELEVENLABS_COACH_AGENT_ID", "")
    expect((await (await route())(ask({ role: "coach", lang: "en" }))).status).toBe(503)
  })

  test("limits repeated requests", async () => {
    const post = await route()
    for (let i = 0; i < 10; i += 1) await post(ask({ role: "coach", lang: "en" }))
    expect((await post(ask({ role: "coach", lang: "en" }))).status).toBe(429)
  })

  test("mints a locked Gemini token for the caller", async () => {
    const response = await (await route())(ask({ role: "caller", lang: "hi", script: "kyc", slow: true }))
    expect(await response.json()).toMatchObject({ provider: "gemini", token: "auth_tokens/short-lived" })
    expect(create.mock.calls[0]?.[0]).toMatchObject({
      config: { uses: 1, liveConnectConstraints: { config: { responseModalities: ["AUDIO"] } } },
    })
    expect(JSON.stringify(create.mock.calls[0]?.[0])).toContain("Speak only Hindi")
    expect(upstream).not.toHaveBeenCalled()
  })

  test("needs a script for the caller", async () => {
    expect((await (await route())(ask({ role: "caller", lang: "en", script: "lottery" }))).status).toBe(400)
    expect(create).not.toHaveBeenCalled()
  })

  test("hides a Gemini failure", async () => {
    create.mockRejectedValueOnce(new Error("key leaked in message"))
    const response = await (await route())(ask({ role: "caller", lang: "en", script: "kyc" }))
    expect(await response.json()).toEqual({ error: "upstream" })
  })
})
