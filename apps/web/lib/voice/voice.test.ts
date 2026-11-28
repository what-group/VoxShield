import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { REPORTS_KEY } from "@workspace/drill/constants"
import type { Report } from "@workspace/drill/types"
import { listenSession } from "@/lib/voice/listen"
import { parseReports, withReport } from "@/lib/voice/reports"
import { captionMs } from "@/lib/voice/speech"
import { encodeWav, toBase64, transcribeAudio } from "@/lib/voice/transcribe"

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function setup(ms = 10000) {
  const vad = { start: vi.fn(), pause: vi.fn() }
  const on = { heard: vi.fn(), silence: vi.fn() }
  return { vad, on, session: listenSession(vad, ms, on) }
}

describe("listening", () => {
  test("starts the VAD", () => {
    expect(setup().vad.start).toHaveBeenCalledOnce()
  })

  test("no speech in 10 s is silence", () => {
    const { on, vad } = setup()
    vi.advanceTimersByTime(9999)
    expect(on.silence).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(on.silence).toHaveBeenCalledOnce()
    expect(vad.pause).toHaveBeenCalled()
  })

  test("speech holds past the deadline until it ends", () => {
    const { on, session } = setup(4000)
    vi.advanceTimersByTime(3000)
    session.signal({ kind: "start" })
    vi.advanceTimersByTime(5000)
    expect(on.silence).not.toHaveBeenCalled()
    const audio = new Float32Array(4)
    session.signal({ kind: "end", audio })
    expect(on.heard).toHaveBeenCalledWith(audio)
  })

  test("noise alone still ends in silence", () => {
    const { on, session } = setup()
    vi.advanceTimersByTime(5000)
    session.signal({ kind: "misfire" })
    vi.advanceTimersByTime(5000)
    expect(on.silence).toHaveBeenCalledOnce()
  })

  test("a false start restarts the wait", () => {
    const { on, session } = setup()
    session.signal({ kind: "start" })
    session.signal({ kind: "misfire" })
    vi.advanceTimersByTime(9999)
    expect(on.silence).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(on.silence).toHaveBeenCalledOnce()
  })

  test("recording stops after 30 s", () => {
    const { vad, session } = setup()
    session.signal({ kind: "start" })
    vi.advanceTimersByTime(30000)
    expect(vad.pause).toHaveBeenCalled()
  })

  test("cancel ignores later events", () => {
    const { on, session } = setup()
    session.cancel()
    session.signal({ kind: "end", audio: new Float32Array(1) })
    vi.advanceTimersByTime(20000)
    expect(on.heard).not.toHaveBeenCalled()
    expect(on.silence).not.toHaveBeenCalled()
  })
})

describe("transcription", () => {
  test("times out after 8 s", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_: string, init: RequestInit) =>
          new Promise((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(new Error("aborted")))),
      ),
    )
    const pending = transcribeAudio(new Float32Array(8), "en", new AbortController().signal)
    const assertion = expect(pending).rejects.toThrow("aborted")
    await vi.advanceTimersByTimeAsync(8000)
    await assertion
  })

  test("ending the drill aborts the request", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_: string, init: RequestInit) =>
          new Promise((_resolve, reject) => init.signal?.addEventListener("abort", () => reject(new Error("aborted")))),
      ),
    )
    const end = new AbortController()
    const pending = transcribeAudio(new Float32Array(8), "en", end.signal)
    end.abort()
    await expect(pending).rejects.toThrow("aborted")
  })

  test("sends base64 WAV and the language", async () => {
    const fetch = vi.fn(async () => Response.json({ text: "hello" }))
    vi.stubGlobal("fetch", fetch)
    await expect(transcribeAudio(new Float32Array(8), "kn", new AbortController().signal)).resolves.toBe("hello")
    const body = JSON.parse(String((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].body))
    expect(body.lang).toBe("kn")
    expect(atob(body.audio).slice(0, 4)).toBe("RIFF")
  })

  test("a server error fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "upstream" }, { status: 502 })))
    await expect(transcribeAudio(new Float32Array(8), "en", new AbortController().signal)).rejects.toThrow()
  })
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

  test("30 s of audio fits under the 1.5 MB limit", () => {
    expect(toBase64(encodeWav(new Float32Array(16000 * 30))).length).toBeLessThan(1.5 * 1024 * 1024)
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
