import { describe, expect, test } from "vitest"

import { createSurprise, memoryStore, pickTimes, TTL_SECONDS } from "./schedule"
import { parseEnrolment, parseOutcome, parseSubscription } from "./input"
import type { Job, Notice, Ring, Subscription } from "@/lib/surprise/types"

const HOUR = 3_600_000
const DAY = 24 * HOUR
const IST = -330
const NOW = Date.UTC(2026, 10, 29, 6, 30)
const window = { calls: 3, startHour: 10, endHour: 19, offset: IST }
const subscription = (name: string): Subscription => ({
  endpoint: `https://fcm.googleapis.com/fcm/send/${name}`,
  keys: { p256dh: "p256dh-key-value", auth: "auth-key-value" },
})

const localHour = (at: number) => ((at - IST * 60_000) % DAY) / HOUR

function setup(gone: string[] = []) {
  const pushed: { to: string; payload: Ring | Notice }[] = []
  const jobs: (Job & { at: number })[] = []
  let time = NOW
  let count = 0
  const service = createSurprise({
    store: memoryStore(() => time),
    push: async (to, payload) => {
      if (gone.includes(to.endpoint)) return "gone"
      pushed.push({ to: to.endpoint, payload })
      return "sent"
    },
    schedule: async (job, at) => void jobs.push({ ...job, at }),
    now: () => time,
    random: () => 0.5,
    id: () => `00000000-0000-0000-0000-${String((count += 1)).padStart(12, "0")}`,
  })
  const enrol = () =>
    service.enrol(
      { ...window, subscription: subscription("parent"), lang: "en", slow: false, scripts: ["family"] },
      "https://example.test",
    )
  return { service, pushed, jobs, enrol, wait: (ms: number) => (time += ms) }
}

describe("pickTimes", () => {
  test.each([0, 0.25, 0.5, 0.999])("keeps calls inside the window on separate days (%s)", (value) => {
    const times = pickTimes(NOW, window, () => value)
    expect(times).toHaveLength(3)
    expect(times.every((at) => at > NOW && at < NOW + 7 * DAY)).toBe(true)
    expect(times.every((at) => localHour(at) >= 10 && localHour(at) < 19)).toBe(true)
    expect(new Set(times.map((at) => Math.floor((at - IST * 60_000) / DAY))).size).toBe(3)
  })

  test("skips today when the window has passed", () => {
    const evening = Date.UTC(2026, 10, 29, 15, 0)
    const times = pickTimes(evening, window, () => 0)
    expect(times.every((at) => at > evening + 12 * HOUR)).toBe(true)
  })
})

describe("surprise drills", () => {
  test("enrolling schedules each call and fire rings the parent", async () => {
    const { service, pushed, jobs, enrol } = setup()
    const { id } = await enrol()
    expect(jobs).toHaveLength(3)
    expect(await service.fire(jobs[0]!)).toBe(true)
    expect(pushed[0]?.payload).toMatchObject({ kind: "drill", id, script: "family", lang: "en" })
  })

  test("a result reaches the family once", async () => {
    const { service, pushed, jobs, enrol } = setup()
    const { invite } = await enrol()
    await service.addFamily(invite, subscription("child"))
    const outcome = { ...jobs[0]!, result: "pass" as const, passReason: "family" as const }
    expect(await service.report(outcome)).toBe(true)
    expect(await service.report(outcome)).toBe(false)
    expect(pushed).toHaveLength(1)
    expect(pushed[0]?.payload).toMatchObject({ kind: "family", title: "Passed, and they want to check with you" })
  })

  test("the family invite cannot ring or join as the parent", async () => {
    const { service, enrol } = setup()
    const { id, invite } = await enrol()
    expect(await service.ringSoon(invite, "https://example.test")).toBe(false)
    expect(await service.addFamily(id, subscription("child"))).toBe(false)
  })

  test("a finished drill does not ring again", async () => {
    const { service, jobs, enrol } = setup()
    await enrol()
    await service.report({ ...jobs[0]!, result: "stop", passReason: null })
    expect(await service.fire(jobs[0]!)).toBe(false)
  })

  test("ring soon schedules a call at a random moment in the next two minutes", async () => {
    const { service, jobs, enrol } = setup()
    const { id } = await enrol()
    expect(await service.ringSoon(id, "https://example.test")).toBe(true)
    expect(jobs.at(-1)?.at).toBe(NOW + 70_000)
  })

  test("cancelling stops later calls", async () => {
    const { service, jobs, enrol } = setup()
    const { id, invite } = await enrol()
    await service.cancel(id)
    expect(await service.fire(jobs[0]!)).toBe(false)
    expect(await service.addFamily(invite, subscription("child"))).toBe(false)
  })

  test("an expired phone subscription removes the record", async () => {
    const { service, jobs, enrol } = setup([subscription("parent").endpoint])
    const { id } = await enrol()
    expect(await service.fire(jobs[0]!)).toBe(false)
    expect(await service.ringSoon(id, "https://example.test")).toBe(false)
  })

  test("records expire", async () => {
    const { service, jobs, enrol, wait } = setup()
    await enrol()
    wait(TTL_SECONDS * 1000 + 1)
    expect(await service.fire(jobs[0]!)).toBe(false)
  })
})

describe("input", () => {
  test.each([
    "http://fcm.googleapis.com/fcm/send/a",
    "https://localhost/a",
    "https://fcm.googleapis.com.attacker.test/a",
    "https://attacker.test/a",
  ])("rejects the endpoint %s", (endpoint) => {
    expect(parseSubscription({ ...subscription("a"), endpoint })).toBeNull()
  })

  test("accepts an Apple push endpoint", () => {
    const apple = { ...subscription("a"), endpoint: "https://web.push.apple.com/abc" }
    expect(parseSubscription(apple)).toEqual(apple)
  })

  const enrolment = { ...window, subscription: subscription("a"), lang: "en", slow: false, scripts: ["kyc"] }

  test("accepts a valid enrolment", () => {
    expect(parseEnrolment(enrolment)).toEqual(enrolment)
  })

  test.each([{ calls: 4 }, { endHour: 10 }, { scripts: [] }, { scripts: ["other"] }, { lang: "xx" }])(
    "rejects %o",
    (patch) => {
      expect(parseEnrolment({ ...enrolment, ...patch })).toBeNull()
    },
  )

  test("rejects an unknown result", () => {
    const id = "00000000-0000-0000-0000-000000000001"
    expect(parseOutcome({ id, drill: id, result: "cancelled" })).toBeNull()
  })
})
