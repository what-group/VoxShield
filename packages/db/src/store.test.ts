import { PGlite } from "@electric-sql/pglite"
import { drizzle } from "drizzle-orm/pglite"
import { migrate } from "drizzle-orm/pglite/migrator"
import { beforeAll, describe, expect, test } from "vitest"

import type { DrillInput, ProfileInput } from "@workspace/drill/profile"
import { memoryStore, postgresStore, type ProfileStore } from "./store"

const input: ProfileInput = {
  people: [
    { name: "Ramesh", age: 68, gender: "man" },
    { name: "Lata", age: 64, gender: "woman" },
  ],
  langs: ["kn", "en"],
  slow: true,
  place: { area: "Jayanagar", city: "Bengaluru" },
  scripts: ["kyc", "family"],
  invite: null,
}

const drill: DrillInput = {
  script: "kyc",
  scenario: "kyc-card-points",
  lang: "kn",
  result: "pass",
  passReason: "refused",
  refusals: 5,
  callerTurns: 9,
}

async function pglite(): Promise<ProfileStore> {
  const db = drizzle(new PGlite())
  await migrate(db, { migrationsFolder: new URL("../drizzle", import.meta.url).pathname })
  return postgresStore(db, false)
}

const stores: [string, () => Promise<ProfileStore>][] = [
  ["memory", async () => memoryStore()],
  ["postgres", pglite],
]

describe.each(stores)("%s profile store", (_, make) => {
  let store: ProfileStore
  beforeAll(async () => {
    store = await make()
  })

  test("saves, reads and updates a profile", async () => {
    const saved = await store.save(null, input)
    expect(await store.get(saved.id)).toEqual(saved)
    const updated = await store.save(saved.id, { ...input, people: [input.people[1]!] })
    expect(updated.id).toBe(saved.id)
    expect((await store.get(saved.id))?.people).toEqual([input.people[1]])
  })

  test("finds a profile by its family invite", async () => {
    const invite = crypto.randomUUID()
    const saved = await store.save(null, { ...input, invite })
    expect((await store.byInvite(invite))?.id).toBe(saved.id)
  })

  test("keeps drill history newest first, with no words or digits", async () => {
    const { id } = await store.save(null, input)
    expect(await store.addDrill(id, drill)).toBe(true)
    expect(await store.addDrill(id, { ...drill, result: "stop", passReason: null })).toBe(true)
    const history = await store.history(id)
    expect(history.map((item) => item.result)).toEqual(["stop", "pass"])
    expect(JSON.stringify(history)).not.toMatch(/\d{4}(?!-)/)
  })

  test("deleting a profile removes its drills", async () => {
    const { id } = await store.save(null, input)
    await store.addDrill(id, drill)
    expect(await store.remove(id)).toBe(true)
    expect(await store.get(id)).toBeNull()
    expect(await store.history(id)).toEqual([])
    expect(await store.addDrill(id, drill)).toBe(false)
  })

  test("an unknown id reads as no profile", async () => {
    expect(await store.get(crypto.randomUUID())).toBeNull()
    expect(await store.addDrill(crypto.randomUUID(), drill)).toBe(false)
  })
})
