import { beforeEach, expect, test, vi } from "vitest"

const post = (body: unknown) => new Request("http://localhost/api/profile", { method: "POST", body: JSON.stringify(body) })

const profile = {
  people: [
    { name: "Ramesh", age: 68, gender: "man" },
    { name: "Lata", age: 64, gender: "woman" },
  ],
  langs: ["kn", "en"],
  place: { area: "Jayanagar", city: "Bengaluru" },
}

beforeEach(() => {
  vi.resetModules()
  vi.stubEnv("DATABASE_URL", "")
  delete (globalThis as { voxshieldProfiles?: unknown }).voxshieldProfiles
})

test("a profile is saved, read with its history, and deleted with its drills", async () => {
  const save = (await import("./route")).POST
  const read = (await import("./read/route")).POST
  const drill = (await import("./drill/route")).POST
  const remove = (await import("./delete/route")).POST

  const saved = (await (await save(post({ profile }))).json()) as { profile: { id: string } }
  const { id } = saved.profile
  const run = { script: "kyc", scenario: "kyc-card-points", lang: "kn", result: "stop", refusals: 1, callerTurns: 4 }
  expect((await drill(post({ id, drill: run }))).status).toBe(200)

  const found = (await (await read(post({ id }))).json()) as { profile: unknown; history: unknown[]; next: string }
  expect(found.profile).toMatchObject({ id, place: { city: "Bengaluru" } })
  expect(found.history).toHaveLength(1)
  expect(found.next).not.toBe("kyc")

  expect((await remove(post({ id }))).status).toBe(200)
  expect((await read(post({ id }))).status).toBe(404)
})

test("a bad profile or an unknown id is refused", async () => {
  const save = (await import("./route")).POST
  const drill = (await import("./drill/route")).POST
  expect((await save(post({ profile: { people: [] } }))).status).toBe(400)
  const run = { script: "kyc", lang: "en", result: "pass", refusals: 5, callerTurns: 8 }
  expect((await drill(post({ id: crypto.randomUUID(), drill: run }))).status).toBe(404)
})

test("the family page sees history by invite, never the profile", async () => {
  const save = (await import("./route")).POST
  const drill = (await import("./drill/route")).POST
  const family = (await import("./family/route")).POST
  const invite = crypto.randomUUID()
  const { profile: made } = (await (await save(post({ profile: { ...profile, invite } }))).json()) as { profile: { id: string } }
  await drill(post({ id: made.id, drill: { script: "power", lang: "en", result: "pass", passReason: "hungUp", refusals: 0, callerTurns: 3 } }))
  const body = (await (await family(post({ invite }))).json()) as Record<string, unknown>
  expect(body).toMatchObject({ summary: "1 of the last 1 calls passed" })
  expect(JSON.stringify(body)).not.toContain("Ramesh")
})
