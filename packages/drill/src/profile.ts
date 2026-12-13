import { cleanName } from "./names"
import { isLang } from "./langs"
import { PASS_REASONS, SCRIPT_IDS, type PassReason, type Result, type ScriptId } from "./types"

export const GENDERS = ["man", "woman"] as const
export type Gender = (typeof GENDERS)[number]

export const MAX_PEOPLE = 4
export const MIN_AGE = 18
export const MAX_AGE = 110
const PLACE_MAX = 40

export type Person = { name: string; age: number | null; gender: Gender | null }

export type Place = { area: string; city: string }

export type ProfileInput = {
  people: Person[]
  langs: string[]
  slow: boolean
  place: Place | null
  scripts: ScriptId[]
  invite: string | null
}

export type Profile = ProfileInput & { id: string }

export type DrillInput = {
  script: ScriptId
  scenario: string
  lang: string
  result: Result
  passReason: PassReason | null
  refusals: number
  callerTurns: number
}

export type DrillRecord = DrillInput & { at: string }

const RESULTS: readonly Result[] = ["pass", "stop", "partial", "incomplete"]
const SCENARIO = /^[a-z0-9-]{1,40}$/
const INVITE = /^[0-9a-f-]{36}$/

type Json = Record<string, unknown>

const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value)

export function cleanPlace(value: unknown): string {
  if (typeof value !== "string") return ""
  return value
    .normalize("NFKC")
    .replace(/[^\p{L}\p{M}\p{N}\s.,'-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, PLACE_MAX)
    .trim()
}

function person(value: unknown): Person | null {
  if (!isObject(value)) return null
  const name = cleanName(value.name)
  const age =
    typeof value.age === "number" && Number.isInteger(value.age) && value.age >= MIN_AGE && value.age <= MAX_AGE
      ? value.age
      : null
  const gender = GENDERS.find((item) => item === value.gender) ?? null
  return name || age !== null || gender ? { name, age, gender } : null
}

function place(value: unknown): Place | null {
  if (!isObject(value)) return null
  const area = cleanPlace(value.area)
  const city = cleanPlace(value.city)
  return city ? { area: area === city ? "" : area, city } : null
}

export function parseProfileInput(value: unknown): ProfileInput | null {
  if (!isObject(value)) return null
  const people = (Array.isArray(value.people) ? value.people : []).map(person).filter((item) => item !== null)
  const langs = (Array.isArray(value.langs) ? value.langs : []).filter(isLang).slice(0, 3)
  const scripts = (Array.isArray(value.scripts) ? value.scripts : []).filter((item): item is ScriptId =>
    (SCRIPT_IDS as readonly unknown[]).includes(item),
  )
  if (people.length === 0 || people.length > MAX_PEOPLE || langs.length === 0) return null
  return {
    people,
    langs: [...new Set(langs)],
    slow: value.slow === true,
    place: place(value.place),
    scripts: scripts.length > 0 ? [...new Set(scripts)] : [...SCRIPT_IDS],
    invite: typeof value.invite === "string" && INVITE.test(value.invite) ? value.invite : null,
  }
}

const count = (value: unknown) => (typeof value === "number" && Number.isInteger(value) && value >= 0 && value < 1000 ? value : null)

export function parseDrillInput(value: unknown): DrillInput | null {
  if (!isObject(value)) return null
  const script = SCRIPT_IDS.find((item) => item === value.script)
  const result = RESULTS.find((item) => item === value.result)
  const passReason = PASS_REASONS.find((item) => item === value.passReason) ?? null
  const refusals = count(value.refusals)
  const callerTurns = count(value.callerTurns)
  const scenario = typeof value.scenario === "string" && SCENARIO.test(value.scenario) ? value.scenario : "script"
  if (!script || !result || !isLang(value.lang) || refusals === null || callerTurns === null) return null
  return { script, scenario, lang: value.lang, result, passReason: result === "pass" ? passReason : null, refusals, callerTurns }
}

export function nextScript(history: DrillRecord[], allowed: readonly ScriptId[], random: () => number = Math.random): ScriptId {
  const pool = allowed.length > 0 ? allowed : SCRIPT_IDS
  const failed = history.find((drill) => drill.result === "stop" && pool.includes(drill.script))
  const last = history[0]?.script
  if (failed && failed.script !== last) return failed.script
  const fresh = pool.filter((script) => script !== last)
  const choices = fresh.length > 0 ? fresh : pool
  return choices[Math.floor(random() * choices.length)] ?? pool[0] ?? "kyc"
}

export function recentScenarios(history: DrillRecord[], script: ScriptId): string[] {
  return history.filter((drill) => drill.script === script).slice(0, 2).map((drill) => drill.scenario)
}

export function summarise(history: DrillRecord[]): string | null {
  if (history.length === 0) return null
  let streak = 0
  for (const drill of history) {
    if (drill.result !== "pass") break
    streak += 1
  }
  if (streak >= 2) return `${streak} passes in a row`
  const stops = history.filter((drill) => drill.result === "stop")
  if (stops.length >= 2) {
    const byScript = new Map<ScriptId, number>()
    for (const drill of stops) byScript.set(drill.script, (byScript.get(drill.script) ?? 0) + 1)
    const [script, times] = [...byScript].sort((a, b) => b[1] - a[1])[0] ?? []
    if (script && times && times >= 2) return `Stopped ${times} times by the ${STORY_NAMES[script]} story`
  }
  const passes = history.filter((drill) => drill.result === "pass").length
  return `${passes} of the last ${history.length} calls passed`
}

const STORY_NAMES: Record<ScriptId, string> = {
  kyc: "bank code",
  power: "bill payment",
  arrest: "police",
  family: "family emergency",
}
