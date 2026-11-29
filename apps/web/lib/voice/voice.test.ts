import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { REPORTS_KEY } from "@workspace/drill/constants"
import type { Report } from "@workspace/drill/types"
import { parseReports, withReport } from "@/lib/voice/reports"
import { captionMs } from "@/lib/voice/speech"
import { encodeWav, toBase64 } from "@/lib/voice/wav"

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe("WAV encoding", () => {
  test("writes a 16 kHz mono PCM16 header", () => {
    const view = new DataView(encodeWav(new Float32Array([0, 1, -1])))
    expect(view.getUint32(24, true)).toBe(16000)
    expect(view.getUint16(22, true)).toBe(1)
    expect(view.getUint16(34, true)).toBe(16)
    expect(view.getInt16(46, true)).toBe(32767)
    expect(view.getInt16(48, true)).toBe(-32768)
  })

  test("base64 keeps the RIFF header", () => {
    expect(atob(toBase64(encodeWav(new Float32Array(8)))).slice(0, 4)).toBe("RIFF")
  })
})

describe("reports", () => {
  const report = (index: number): Report => ({ date: `d${index}`, script: "kyc", result: "pass", lastLine: "x" })

  test("keeps the last 50, newest first", () => {
    const reports = Array.from({ length: 60 }, (_, i) => i).reduce<Report[]>((acc, i) => withReport(acc, report(i)), [])
    expect(reports).toHaveLength(50)
    expect(reports[0]?.date).toBe("d59")
  })

  test("drops malformed entries", () => {
    expect(parseReports(JSON.stringify([report(1), { date: 1 }]))).toEqual([report(1)])
    expect(parseReports("not json")).toEqual([])
  })

  test("uses the voxshield.reports key", () => {
    expect(REPORTS_KEY).toBe("voxshield.reports")
  })
})

test("captions-only timing scales with slow speech", () => {
  expect(captionMs("x".repeat(100), 0.8)).toBeGreaterThan(captionMs("x".repeat(100), 1))
})
