import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { createLimiter, memoryLimiter, remoteLimiter } from "@/lib/server/ratelimit"
import { wisprBody } from "@/lib/server/wispr"

describe("memory limiter", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  test("allows ten a minute, then limits", async () => {
    const limit = memoryLimiter()
    for (let i = 0; i < 10; i += 1) expect(await limit("1.1.1.1")).toBe("allowed")
    expect(await limit("1.1.1.1")).toBe("limited")
    expect(await limit("2.2.2.2")).toBe("allowed")
  })

  test("frees up after a minute", async () => {
    const limit = memoryLimiter()
    for (let i = 0; i < 10; i += 1) await limit("1.1.1.1")
    vi.advanceTimersByTime(60_001)
    expect(await limit("1.1.1.1")).toBe("allowed")
  })

  test("caps at 300 a day", async () => {
    const limit = memoryLimiter()
    for (let i = 0; i < 300; i += 1) {
      await limit("1.1.1.1")
      vi.advanceTimersByTime(7_000)
    }
    expect(await limit("1.1.1.1")).toBe("limited")
  })
})

describe("remote limiter fails closed", () => {
  const ok = { success: true, limit: 10, remaining: 9, reset: 0, pending: Promise.resolve() }

  test("allows when both windows allow", async () => {
    expect(await remoteLimiter([{ limit: async () => ok }, { limit: async () => ok }])("ip")).toBe("allowed")
  })

  test("limits when either window is full", async () => {
    const full = { ...ok, success: false }
    expect(await remoteLimiter([{ limit: async () => ok }, { limit: async () => full }])("ip")).toBe("limited")
  })

  test("a timeout is unavailable, not allowed", async () => {
    const timedOut = { ...ok, reason: "timeout" as const }
    expect(await remoteLimiter([{ limit: async () => timedOut }])("ip")).toBe("unavailable")
  })

  test("an error is unavailable", async () => {
    expect(await remoteLimiter([{ limit: async () => Promise.reject(new Error("down")) }])("ip")).toBe("unavailable")
  })

  test("production without Redis settings refuses", async () => {
    expect(await createLimiter({ NODE_ENV: "production" })("ip")).toBe("unavailable")
  })
})

test("Wispr body carries the language and dictionary", () => {
  expect(wisprBody("UklGRg==", "kn")).toEqual({
    audio: "UklGRg==",
    language: ["kn"],
    context: { dictionary_context: ["OTP", "KYC", "PIN", "1930"] },
  })
})
