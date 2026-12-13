import { desc, eq } from "drizzle-orm"
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core"

import type { DrillInput, DrillRecord, Profile, ProfileInput } from "@workspace/drill/profile"
import type { ScriptId } from "@workspace/drill/types"
import { drills, profiles } from "./schema"

export const HISTORY = 20
const PROFILE_TTL_S = 300

export type ProfileStore = {
  kind: "postgres" | "memory"
  get: (id: string) => Promise<Profile | null>
  byInvite: (invite: string) => Promise<Profile | null>
  save: (id: string | null, input: ProfileInput) => Promise<Profile>
  remove: (id: string) => Promise<boolean>
  addDrill: (profileId: string, drill: DrillInput) => Promise<boolean>
  history: (profileId: string) => Promise<DrillRecord[]>
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const isId = (value: unknown): value is string => typeof value === "string" && UUID.test(value)

type ProfileRow = typeof profiles.$inferSelect
type DrillRow = typeof drills.$inferSelect

function toProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    people: row.people,
    langs: row.langs,
    slow: row.slow,
    place: row.city ? { area: row.area ?? "", city: row.city } : null,
    scripts: row.scripts as ScriptId[],
    invite: row.invite,
  }
}

function toDrill(row: DrillRow): DrillRecord {
  return {
    script: row.script as ScriptId,
    scenario: row.scenario,
    lang: row.lang,
    result: row.result as DrillRecord["result"],
    passReason: row.passReason as DrillRecord["passReason"],
    refusals: row.refusals,
    callerTurns: row.callerTurns,
    at: row.at.toISOString(),
  }
}

function columns(input: ProfileInput) {
  return {
    people: input.people,
    langs: input.langs,
    slow: input.slow,
    area: input.place?.area || null,
    city: input.place?.city ?? null,
    scripts: input.scripts,
    invite: input.invite,
  }
}

export function postgresStore(db: PgDatabase<PgQueryResultHKT>, cached: boolean): ProfileStore {
  const read = (id: string) => {
    const query = db.select().from(profiles).where(eq(profiles.id, id)).limit(1)
    return cached ? query.$withCache({ config: { ex: PROFILE_TTL_S } }) : query
  }
  return {
    kind: "postgres",
    async get(id) {
      if (!isId(id)) return null
      const [row] = await read(id)
      return row ? toProfile(row) : null
    },
    async byInvite(invite) {
      const [row] = await db.select().from(profiles).where(eq(profiles.invite, invite)).limit(1)
      return row ? toProfile(row) : null
    },
    async save(id, input) {
      const values = { ...columns(input), updatedAt: new Date() }
      if (id && isId(id)) {
        const [row] = await db.update(profiles).set(values).where(eq(profiles.id, id)).returning()
        if (row) return toProfile(row)
      }
      const [row] = await db.insert(profiles).values(values).returning()
      if (!row) throw new Error("The profile was not saved")
      return toProfile(row)
    },
    async remove(id) {
      if (!isId(id)) return false
      const rows = await db.delete(profiles).where(eq(profiles.id, id)).returning({ id: profiles.id })
      return rows.length > 0
    },
    async addDrill(profileId, drill) {
      if (!isId(profileId)) return false
      const [found] = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.id, profileId)).limit(1)
      if (!found) return false
      await db.insert(drills).values({ profileId, ...drill })
      return true
    },
    async history(profileId) {
      if (!isId(profileId)) return []
      const rows = await db
        .select()
        .from(drills)
        .where(eq(drills.profileId, profileId))
        .orderBy(desc(drills.at))
        .limit(HISTORY)
      return rows.map(toDrill)
    },
  }
}

export function memoryStore(now: () => Date = () => new Date(), newId: () => string = () => crypto.randomUUID()): ProfileStore {
  const saved = new Map<string, Profile>()
  const runs = new Map<string, DrillRecord[]>()
  return {
    kind: "memory",
    async get(id) {
      return saved.get(id) ?? null
    },
    async byInvite(invite) {
      return [...saved.values()].find((profile) => profile.invite === invite) ?? null
    },
    async save(id, input) {
      const key = id && saved.has(id) ? id : newId()
      const profile = { ...input, id: key }
      saved.set(key, profile)
      return profile
    },
    async remove(id) {
      runs.delete(id)
      return saved.delete(id)
    },
    async addDrill(profileId, drill) {
      if (!saved.has(profileId)) return false
      runs.set(profileId, [{ ...drill, at: now().toISOString() }, ...(runs.get(profileId) ?? [])].slice(0, HISTORY))
      return true
    },
    async history(profileId) {
      return runs.get(profileId) ?? []
    },
  }
}
