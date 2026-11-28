import { clientIp, readCapped, reply } from "@/lib/server/http"
import { createLimiter } from "@/lib/server/ratelimit"
import type { Surprise } from "@/lib/server/surprise"
import { surpriseService } from "@/lib/server/surprise-service"

const MAX_BYTES = 4096
const limiter = createLimiter(process.env, "voxshield:surprise")

export function json(raw: string): unknown {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function surpriseRoute<T>(
  parse: (body: unknown) => T | null,
  handle: (service: Surprise, body: T, origin: string) => Promise<Response>,
) {
  return async (request: Request): Promise<Response> => {
    const verdict = await limiter(clientIp(request))
    if (verdict === "limited") return reply({ error: "rate_limited" }, 429)
    const service = surpriseService()
    if (verdict === "unavailable" || !service) return reply({ error: "unavailable" }, 503)
    const raw = await readCapped(request, MAX_BYTES)
    if (raw === null) return reply({ error: "too_large" }, 413)
    const body = parse(json(raw))
    if (body === null) return reply({ error: "bad_request" }, 400)
    try {
      return await handle(service, body, new URL(request.url).origin)
    } catch {
      return reply({ error: "upstream" }, 502)
    }
  }
}

export const found = (ok: boolean) => (ok ? reply({ status: "ok" }) : reply({ error: "not_found" }, 404))
