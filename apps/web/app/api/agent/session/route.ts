import { SCRIPT_IDS, type ScriptId } from "@workspace/drill/types"
import { ROLES, type Role } from "@workspace/ml/agents"
import type { Grant } from "@/lib/grant"
import { loadPacks } from "@/lib/load"
import { callerLangs, coachLangs, geminiGrant } from "@/lib/server/caller"
import { coachToken, hasCharacterBudget } from "@/lib/server/eleven"
import { clientIp, json, readCapped, reply } from "@/lib/server/http"
import { createLimiter } from "@/lib/server/ratelimit"

export const dynamic = "force-dynamic"

const MAX_BYTES = 256
const limiter = createLimiter(process.env, "voxshield:agent")

type Ask = { role: Role; lang: string; script: ScriptId | undefined; slow: boolean }

function parse(body: unknown): Ask | null {
  if (typeof body !== "object" || body === null || !("role" in body) || !("lang" in body)) return null
  const { lang } = body
  const role = ROLES.find((item) => item === body.role)
  if (!role || typeof lang !== "string") return null
  const script = "script" in body ? SCRIPT_IDS.find((item) => item === body.script) : undefined
  return { role, lang, script, slow: "slow" in body && body.slow === true }
}

export async function POST(request: Request): Promise<Response> {
  const verdict = await limiter(clientIp(request))
  if (verdict === "limited") return reply({ error: "rate_limited" }, 429)
  if (verdict === "unavailable") return reply({ error: "unavailable" }, 503)
  const raw = await readCapped(request, MAX_BYTES)
  if (raw === null) return reply({ error: "too_large" }, 413)
  const ask = parse(json(raw))
  if (!ask) return reply({ error: "bad_request" }, 400)
  const { role, lang, script, slow } = ask
  const langs = role === "caller" ? callerLangs() : coachLangs()
  if (langs.length === 0) return reply({ error: "unavailable" }, 503)
  if (!langs.includes(lang)) return reply({ error: "bad_request" }, 400)
  if (role === "coach") {
    try {
      if (!(await hasCharacterBudget(0))) return reply({ error: "usage_limit" }, 429)
    } catch {
      return reply({ error: "upstream" }, 502)
    }
    return issue(async () => ({ provider: "elevenlabs", token: await coachToken() }))
  }
  const pack = loadPacks().find((item) => item.lang === lang)
  if (!script || !pack) return reply({ error: "bad_request" }, 400)
  return issue(() => geminiGrant({ script, slow }, pack))
}

async function issue(make: () => Promise<Grant>): Promise<Response> {
  try {
    return reply(await make())
  } catch {
    return reply({ error: "upstream" }, 502)
  }
}
