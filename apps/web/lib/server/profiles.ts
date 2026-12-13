import { createStore } from "@workspace/db/client"
import type { ProfileStore } from "@workspace/db/store"
import { clientIp, json, readCapped, reply } from "@/lib/server/http"
import { createLimiter } from "@/lib/server/ratelimit"

const MAX_BYTES = 4096
const cache = (globalThis as { voxshieldProfiles?: { store?: ProfileStore } }).voxshieldProfiles ??= {}
const limiter = createLimiter(process.env, "voxshield:profile")

export const profileStore = (): ProfileStore =>
  (cache.store ??= createStore({
    DATABASE_URL: process.env.DATABASE_URL,
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
  }))

export function profileRoute<T>(parse: (body: unknown) => T | null, handle: (store: ProfileStore, body: T) => Promise<Response>) {
  return async (request: Request): Promise<Response> => {
    const verdict = await limiter(clientIp(request))
    if (verdict === "limited") return reply({ error: "rate_limited" }, 429)
    if (verdict === "unavailable") return reply({ error: "unavailable" }, 503)
    const raw = await readCapped(request, MAX_BYTES)
    if (raw === null) return reply({ error: "too_large" }, 413)
    const body = parse(json(raw))
    if (body === null) return reply({ error: "bad_request" }, 400)
    try {
      return await handle(profileStore(), body)
    } catch (error) {
      console.error(error)
      return reply({ error: "upstream" }, 502)
    }
  }
}

export const field = (body: unknown, key: string): unknown =>
  typeof body === "object" && body !== null && key in body ? (body as Record<string, unknown>)[key] : undefined
