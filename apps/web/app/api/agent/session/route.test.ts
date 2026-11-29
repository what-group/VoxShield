import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

const ask = (body: unknown) =>
  new Request("http://localhost/api/agent/session", { method: "POST", body: JSON.stringify(body) })
const route = async () => (await import("./route")).POST

describe("agent session route", () => {
  const upstream = vi.fn(async (_url: string) => Response.json({ token: "short-lived" }))

  beforeEach(() => {
    vi.resetModules()
    upstream.mockClear()
    vi.stubGlobal("fetch", upstream)
    vi.stubEnv("ELEVENLABS_API_KEY", "test-key")
    vi.stubEnv("ELEVENLABS_CALLER_AGENT_ID", "agent_caller")
    vi.stubEnv("ELEVENLABS_COACH_AGENT_ID", "agent_coach")
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  test.each(["caller", "coach"])("returns a token for the %s", async (role) => {
    const response = await (await route())(ask({ role, lang: "hi" }))
    expect(await response.json()).toEqual({ token: "short-lived" })
    expect(response.headers.get("cache-control")).toBe("no-store")
    expect(upstream.mock.calls[0]?.[0]).toContain(`agent_id=agent_${role}`)
  })

  test.each([{ role: "admin", lang: "en" }, { role: "caller", lang: "ta" }, { role: "caller" }, null])(
    "refuses %j",
    async (body) => {
      expect((await (await route())(ask(body))).status).toBe(400)
      expect(upstream).not.toHaveBeenCalled()
    },
  )

  test("is unavailable without an agent", async () => {
    vi.stubEnv("ELEVENLABS_CALLER_AGENT_ID", "")
    expect((await (await route())(ask({ role: "caller", lang: "en" }))).status).toBe(503)
  })

  test("limits repeated requests", async () => {
    const post = await route()
    for (let i = 0; i < 10; i += 1) await post(ask({ role: "caller", lang: "en" }))
    expect((await post(ask({ role: "caller", lang: "en" }))).status).toBe(429)
  })
})
