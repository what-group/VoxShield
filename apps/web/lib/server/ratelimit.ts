import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"

export type Verdict = "allowed" | "limited" | "unavailable"
export type Limiter = (ip: string) => Promise<Verdict>
type Limit = Pick<Ratelimit, "limit">

const MINUTE = 60_000
const DAY = 86_400_000
const WINDOWS = [
  { max: 10, ms: MINUTE },
  { max: 300, ms: DAY },
]

export function memoryLimiter(now: () => number = Date.now): Limiter {
  const hits = new Map<string, number[]>()
  return async (ip) => {
    const time = now()
    const recent = (hits.get(ip) ?? []).filter((at) => time - at < DAY)
    if (WINDOWS.some(({ max, ms }) => recent.filter((at) => time - at < ms).length >= max)) return "limited"
    hits.set(ip, [...recent, time])
    return "allowed"
  }
}

export function remoteLimiter(limits: Limit[]): Limiter {
  return async (ip) => {
    try {
      const results = await Promise.all(limits.map((limit) => limit.limit(ip)))
      if (results.some((result) => result.reason === "timeout")) return "unavailable"
      return results.every((result) => result.success) ? "allowed" : "limited"
    } catch {
      return "unavailable"
    }
  }
}

function upstash(url: string, token: string, name: string): Limiter {
  const redis = new Redis({ url, token })
  const options = { redis, timeout: 2000, ephemeralCache: new Map<string, number>() }
  return remoteLimiter([
    new Ratelimit({ ...options, limiter: Ratelimit.slidingWindow(10, "1 m"), prefix: `${name}:minute` }),
    new Ratelimit({ ...options, limiter: Ratelimit.fixedWindow(300, "1 d"), prefix: `${name}:day` }),
  ])
}

const closed: Limiter = async () => "unavailable"

export function createLimiter(env: Record<string, string | undefined>, name = "voxshield"): Limiter {
  if (env.NODE_ENV !== "production") return memoryLimiter()
  const url = env.UPSTASH_REDIS_REST_URL
  const token = env.UPSTASH_REDIS_REST_TOKEN
  return url && token ? upstash(url, token, name) : closed
}
