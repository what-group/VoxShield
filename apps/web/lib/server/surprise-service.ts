import { Client } from "@upstash/qstash"
import { Redis } from "@upstash/redis"
import { generateVAPIDKeys, sendNotification, WebPushError } from "web-push"

import { createSurprise, memoryStore, type Deps, type Surprise } from "@/lib/server/surprise"

type Keys = { publicKey: string; privateKey: string }
type Cache = { keys?: Keys; service?: Surprise }

const cache = ((globalThis as { voxshield?: Cache }).voxshield ??= {})
const RING_TTL = 10 * 60
const GONE = [404, 410]

function vapidKeys(): Keys | null {
  const { VAPID_PUBLIC_KEY: publicKey, VAPID_PRIVATE_KEY: privateKey, NODE_ENV } = process.env
  if (publicKey && privateKey) return { publicKey, privateKey }
  if (NODE_ENV === "production") return null
  return (cache.keys ??= generateVAPIDKeys())
}

export const pushPublicKey = () => vapidKeys()?.publicKey ?? ""

function pusher(keys: Keys): Deps["push"] {
  const vapidDetails = { ...keys, subject: process.env.VAPID_SUBJECT || "mailto:push@example.com" }
  return async (to, payload) => {
    try {
      await sendNotification(to, JSON.stringify(payload), { vapidDetails, TTL: RING_TTL, urgency: "high" })
      return "sent"
    } catch (error) {
      if (error instanceof WebPushError && GONE.includes(error.statusCode)) return "gone"
      throw error
    }
  }
}

function hosted(keys: Keys): Surprise | null {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token, QSTASH_TOKEN, QSTASH_URL } = process.env
  if (!url || !token || !QSTASH_TOKEN) return null
  const redis = new Redis({ url, token })
  const qstash = new Client({ token: QSTASH_TOKEN, baseUrl: QSTASH_URL })
  return createSurprise({
    store: {
      get: <T>(key: string) => redis.get<T>(key),
      set: async (key, value, seconds) => void (await redis.set(key, value, { ex: seconds })),
      del: async (...keys) => void (await redis.del(...keys)),
    },
    push: pusher(keys),
    schedule: async (job, at, origin) =>
      void (await qstash.publishJSON({ url: `${origin}/api/surprise/fire`, body: job, notBefore: Math.ceil(at / 1000) })),
    now: Date.now,
    random: Math.random,
    id: () => crypto.randomUUID(),
  })
}

function local(keys: Keys): Surprise {
  const service: Surprise = createSurprise({
    store: memoryStore(),
    push: pusher(keys),
    schedule: async (job, at) => {
      setTimeout(() => void service.fire(job).catch(console.error), Math.max(0, at - Date.now())).unref()
    },
    now: Date.now,
    random: Math.random,
    id: () => crypto.randomUUID(),
  })
  return service
}

export function surpriseService(): Surprise | null {
  if (cache.service) return cache.service
  const keys = vapidKeys()
  if (!keys) return null
  const service = process.env.NODE_ENV === "production" ? hosted(keys) : local(keys)
  if (service) cache.service = service
  return service
}
