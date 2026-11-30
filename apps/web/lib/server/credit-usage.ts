import { Redis } from "@upstash/redis"

import { elevenCharacterCount, totalCharacterLimit } from "@/lib/server/eleven"

const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({ url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN })
  : null

export function productionCharacterLimit(): number {
  return Number(process.env.ELEVENLABS_PRODUCTION_CREDIT_LIMIT) || 4_000
}

function usageKey(): string {
  return "voxshield:elevenlabs:production-characters"
}

const memory = { used: 0, until: 0 }

function memoryUsed(): number {
  if (Date.now() >= memory.until) memory.used = 0
  return memory.used
}

export async function productionCharactersUsed(): Promise<number> {
  if (!redis) return memoryUsed()
  return Number((await redis.get<number>(usageKey())) ?? 0)
}

export async function reserveProductionCharacters(characters: number, resetAtUnix: number): Promise<boolean> {
  const limit = productionCharacterLimit()
  if (!redis) {
    const next = memoryUsed() + characters
    if (next > limit) return false
    memory.used = next
    memory.until = resetAtUnix * 1000
    return true
  }
  const ttl = Math.max(60, resetAtUnix - Math.floor(Date.now() / 1000))
  const result = await redis.eval<[string, string, string], number>(
    "local used = tonumber(redis.call('GET', KEYS[1]) or '0'); local next = used + tonumber(ARGV[1]); if next > tonumber(ARGV[2]) then return -1 end; redis.call('SET', KEYS[1], next, 'EX', ARGV[3]); return next",
    [usageKey()],
    [String(characters), String(limit), String(ttl)],
  )
  return result !== -1
}

export async function releaseProductionCharacters(characters: number): Promise<void> {
  if (!redis) {
    memory.used = Math.max(0, memory.used - characters)
    return
  }
  await redis.decrby(usageKey(), characters)
}

export async function creditUsage() {
  const [total, productionUsed] = await Promise.all([elevenCharacterCount().catch(() => null), productionCharactersUsed()])
  return {
    total: total === null ? null : { used: total, limit: totalCharacterLimit(), remaining: Math.max(0, totalCharacterLimit() - total) },
    production: {
      used: productionUsed,
      limit: productionCharacterLimit(),
      remaining: Math.max(0, productionCharacterLimit() - productionUsed),
    },
  }
}
