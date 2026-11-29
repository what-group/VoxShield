import { isLang } from "@workspace/drill/langs"
import { SCRIPT_IDS, type PassReason, type ScriptId } from "@workspace/drill/types"
import type { Enrolment, Job, Outcome, Subscription } from "@/lib/surprise/types"

type Json = Record<string, unknown>

const ID = /^[0-9a-f-]{36}$/
const KEY = /^[A-Za-z0-9_-]{8,200}={0,2}$/
const PUSH_HOSTS = ["fcm.googleapis.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"]
const RESULTS: Outcome["result"][] = ["pass", "stop", "partial", "incomplete"]
const REASONS: PassReason[] = ["hungUp", "refused", "family", "declined"]
const MAX_OFFSET = 14 * 60

function object(value: unknown): Json | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Json) : null
}

function whole(value: unknown, min: number, max: number): value is number {
  return Number.isInteger(value) && (value as number) >= min && (value as number) <= max
}

function matching(value: unknown, pattern: RegExp): value is string {
  return typeof value === "string" && pattern.test(value)
}

function isPushEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 1000) return false
  try {
    const { protocol, hostname } = new URL(value)
    return protocol === "https:" && PUSH_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`))
  } catch {
    return false
  }
}

export function parseSubscription(value: unknown): Subscription | null {
  const source = object(value)
  const keys = object(source?.keys)
  if (!source || !keys || !isPushEndpoint(source.endpoint)) return null
  const { p256dh, auth } = keys
  return matching(p256dh, KEY) && matching(auth, KEY) ? { endpoint: source.endpoint, keys: { p256dh, auth } } : null
}

export function parseId(value: unknown): string | null {
  const id = object(value)?.id
  return matching(id, ID) ? id : null
}

export function parseFamily(value: unknown): { id: string; subscription: Subscription } | null {
  const id = parseId(value)
  const subscription = parseSubscription(object(value)?.subscription)
  return id && subscription ? { id, subscription } : null
}

export function parseJob(value: unknown): Job | null {
  const id = parseId(value)
  const drill = object(value)?.drill
  return id && matching(drill, ID) ? { id, drill } : null
}

export function parseOutcome(value: unknown): Outcome | null {
  const job = parseJob(value)
  const source = object(value)
  if (!job || !source) return null
  const result = RESULTS.find((item) => item === source.result)
  const passReason = REASONS.find((item) => item === source.passReason) ?? null
  return result ? { ...job, result, passReason } : null
}

export function parseEnrolment(value: unknown): Enrolment | null {
  const source = object(value)
  const subscription = parseSubscription(source?.subscription)
  if (!source || !subscription) return null
  const { lang, slow, scripts, calls, startHour, endHour, offset } = source
  if (!isLang(lang) || typeof slow !== "boolean" || !Array.isArray(scripts)) return null
  const picked: ScriptId[] = SCRIPT_IDS.filter((id) => scripts.includes(id))
  if (picked.length === 0 || !whole(calls, 1, 3) || !whole(offset, -MAX_OFFSET, MAX_OFFSET)) return null
  if (!whole(startHour, 0, 23) || !whole(endHour, startHour + 1, 24)) return null
  return { subscription, lang, slow, scripts: picked, calls, startHour, endHour, offset }
}
