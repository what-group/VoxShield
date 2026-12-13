import { callerVoice, genderOfVoice } from "@/lib/server/caller"
import { clientIp, json, readCapped, reply, send } from "@/lib/server/http"
import { createLimiter } from "@/lib/server/ratelimit"

export const dynamic = "force-dynamic"

const MAX_BYTES = 256
const limiter = createLimiter(process.env, "voxshield:voice")

function parse(body: unknown): { lang: string; voiceId: string } | null {
  if (typeof body !== "object" || body === null) return null
  const { lang, voiceId } = body as Record<string, unknown>
  return typeof lang === "string" && typeof voiceId === "string" ? { lang, voiceId } : null
}

export async function POST(request: Request): Promise<Response> {
  const verdict = await limiter(clientIp(request))
  if (verdict === "limited") return reply({ error: "rate_limited" }, 429)
  if (verdict === "unavailable") return reply({ error: "unavailable" }, 503)
  const raw = await readCapped(request, MAX_BYTES)
  if (raw === null) return reply({ error: "too_large" }, 413)
  const ask = parse(json(raw))
  const gender = ask ? genderOfVoice(ask.voiceId) : null
  if (!ask || !gender) return reply({ error: "bad_request" }, 400)
  const voice = await callerVoice(ask.lang, gender)
  return voice ? send({ voice }) : reply({ error: "unavailable" }, 503)
}
