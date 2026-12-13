import { neon } from "@neondatabase/serverless"
import { upstashCache } from "drizzle-orm/cache/upstash"
import { drizzle } from "drizzle-orm/neon-http"

import { memoryStore, postgresStore, type ProfileStore } from "./store"

export type DbEnv = {
  DATABASE_URL?: string
  UPSTASH_REDIS_REST_URL?: string
  UPSTASH_REDIS_REST_TOKEN?: string
}

export function createStore(env: DbEnv): ProfileStore {
  const { DATABASE_URL: url, UPSTASH_REDIS_REST_URL: cacheUrl, UPSTASH_REDIS_REST_TOKEN: cacheToken } = env
  if (!url) return memoryStore()
  const cached = Boolean(cacheUrl && cacheToken)
  const cache = cached ? upstashCache({ url: cacheUrl ?? "", token: cacheToken ?? "", global: false }) : undefined
  return postgresStore(drizzle({ client: neon(url), cache }), cached)
}
