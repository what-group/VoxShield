import { AGENT_LANGS, ROLES, type Role } from "@workspace/ml/agents"
import { agentId, conversationToken, elevenKey } from "@/lib/server/eleven"
import { clientIp, json, readCapped, reply } from "@/lib/server/http"
import { createLimiter } from "@/lib/server/ratelimit"

export const dynamic = "force-dynamic"

const MAX_BYTES = 256
const limiter = createLimiter(process.env, "voxshield:agent")

function parse(body: unknown): Role | null {
  if (typeof body !== "object" || body === null || !("role" in body) || !("lang" in body)) return null
  const { role, lang } = body
  if (typeof lang !== "string" || !AGENT_LANGS.includes(lang)) return null
  return ROLES.find((item) => item === role) ?? null
}

export async function POST(request: Request): Promise<Response> {
  const verdict = await limiter(clientIp(request))
  if (verdict === "limited") return reply({ error: "rate_limited" }, 429)
  if (verdict === "unavailable" || !elevenKey()) return reply({ error: "unavailable" }, 503)
  const raw = await readCapped(request, MAX_BYTES)
  if (raw === null) return reply({ error: "too_large" }, 413)
  const role = parse(json(raw))
  if (!role) return reply({ error: "bad_request" }, 400)
  if (!agentId(role)) return reply({ error: "unavailable" }, 503)
  try {
    return reply({ token: await conversationToken(role) })
  } catch {
    return reply({ error: "upstream" }, 502)
  }
}
