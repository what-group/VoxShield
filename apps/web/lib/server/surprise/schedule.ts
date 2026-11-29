import { familyNotice } from "@workspace/drill/labels"
import type { ScriptId } from "@workspace/drill/types"
import type { Enrolled, Enrolment, Job, Notice, Outcome, Ring, Subscription, Window } from "@/lib/surprise/types"

export type Store = {
  get: <T>(key: string) => Promise<T | null>
  set: (key: string, value: unknown, seconds: number) => Promise<void>
  del: (...keys: string[]) => Promise<void>
}

export type Deps = {
  store: Store
  push: (to: Subscription, payload: Ring | Notice) => Promise<"sent" | "gone">
  schedule: (job: Job, at: number, origin: string) => Promise<void>
  now: () => number
  random: () => number
  id: () => string
}

type Parent = Pick<Enrolment, "subscription" | "lang" | "slow" | "scripts"> & {
  invite: string
  pending: Record<string, ScriptId>
}

const HOUR = 3_600_000
const DAY = 24 * HOUR
const DAYS = 7
const LEAD = 10 * 60_000
export const SOON_MIN = 20_000
export const SOON_SPAN = 100_000
export const TTL_SECONDS = (14 * DAY) / 1000
export const MAX_FAMILY = 5

const parentKey = (id: string) => `vs:parent:${id}`
const familyKey = (id: string) => `vs:family:${id}`
const inviteKey = (invite: string) => `vs:invite:${invite}`

export function pickTimes(now: number, window: Window, random: () => number): number[] {
  const shift = window.offset * 60_000
  const midnight = Math.floor((now - shift) / DAY) * DAY + shift
  const slots = Array.from({ length: DAYS }, (_, day) => ({
    from: Math.max(midnight + day * DAY + window.startHour * HOUR, now + LEAD),
    to: midnight + day * DAY + window.endHour * HOUR,
  })).filter((slot) => slot.to > slot.from)
  return slots
    .map((slot) => ({ slot, order: random() }))
    .sort((a, b) => a.order - b.order)
    .slice(0, window.calls)
    .map(({ slot }) => Math.floor(slot.from + random() * (slot.to - slot.from)))
    .sort((a, b) => a - b)
}

export function createSurprise({ store, push, schedule, now, random, id: newId }: Deps) {
  const parentOf = (id: string) => store.get<Parent>(parentKey(id))
  const save = (id: string, parent: Parent) => store.set(parentKey(id), parent, TTL_SECONDS)
  const pick = (scripts: ScriptId[]) => scripts[Math.floor(random() * scripts.length)] as ScriptId

  const cancel = async (id: string) => {
    const parent = await parentOf(id)
    await store.del(parentKey(id), familyKey(id), ...(parent ? [inviteKey(parent.invite)] : []))
  }

  return {
    cancel,

    async enrol(enrolment: Enrolment, origin: string): Promise<Enrolled> {
      const { subscription, lang, slow, scripts } = enrolment
      const id = newId()
      const invite = newId()
      const drills = pickTimes(now(), enrolment, random).map((at) => ({ at, drill: newId(), script: pick(scripts) }))
      const pending = Object.fromEntries(drills.map(({ drill, script }) => [drill, script]))
      await save(id, { subscription, lang, slow, scripts, invite, pending })
      await store.set(inviteKey(invite), id, TTL_SECONDS)
      await Promise.all(drills.map(({ drill, at }) => schedule({ id, drill }, at, origin)))
      return { id, invite }
    },

    async ringSoon(id: string, origin: string): Promise<boolean> {
      const parent = await parentOf(id)
      if (!parent) return false
      const drill = newId()
      await save(id, { ...parent, pending: { ...parent.pending, [drill]: pick(parent.scripts) } })
      await schedule({ id, drill }, now() + SOON_MIN + Math.floor(random() * SOON_SPAN), origin)
      return true
    },

    async fire({ id, drill }: Job): Promise<boolean> {
      const parent = await parentOf(id)
      const script = parent?.pending[drill]
      if (!parent || !script) return false
      const { lang, slow } = parent
      const sent = await push(parent.subscription, { kind: "drill", id, drill, script, lang, slow })
      if (sent === "gone") await cancel(id)
      return sent === "sent"
    },

    async addFamily(invite: string, subscription: Subscription): Promise<boolean> {
      const id = await store.get<string>(inviteKey(invite))
      if (!id || !(await parentOf(id))) return false
      const family = (await store.get<Subscription[]>(familyKey(id))) ?? []
      const others = family.filter((item) => item.endpoint !== subscription.endpoint)
      await store.set(familyKey(id), [...others, subscription].slice(-MAX_FAMILY), TTL_SECONDS)
      return true
    },

    async report({ id, drill, result, passReason }: Outcome): Promise<boolean> {
      const parent = await parentOf(id)
      if (!parent?.pending[drill]) return false
      const pending = Object.fromEntries(Object.entries(parent.pending).filter(([key]) => key !== drill))
      await save(id, { ...parent, pending })
      const family = (await store.get<Subscription[]>(familyKey(id))) ?? []
      const notice: Notice = { kind: "family", ...familyNotice(result, passReason) }
      await Promise.allSettled(family.map((to) => push(to, notice)))
      return true
    },
  }
}

export type Surprise = ReturnType<typeof createSurprise>

export function memoryStore(now: () => number = Date.now): Store {
  const items = new Map<string, { value: string; until: number }>()
  return {
    async get<T>(key: string) {
      const item = items.get(key)
      return item && item.until > now() ? (JSON.parse(item.value) as T) : null
    },
    async set(key, value, seconds) {
      items.set(key, { value: JSON.stringify(value), until: now() + seconds * 1000 })
    },
    async del(...keys) {
      keys.forEach((key) => items.delete(key))
    },
  }
}
