import { afterEach, beforeEach, expect, test, vi } from "vitest"

import type { CallerVoice } from "@/lib/grant"
import { elevenVoice, voiceUrl } from "@/lib/voice/tts"

const voice: CallerVoice = {
  token: "sut_1",
  voiceId: "caller-voice",
  model: "eleven_v4_turbo",
  lang: "kn",
  stability: 0.5,
  similarityBoost: 0.8,
  chars: 2500,
}

function fakeSocket(url: string) {
  const sent: Record<string, unknown>[] = []
  const socket = {
    url,
    readyState: 0,
    send: vi.fn((text: string) => void sent.push(JSON.parse(text) as Record<string, unknown>)),
    close: vi.fn(),
    onopen: null as ((event: Event) => void) | null,
    onmessage: null as ((event: MessageEvent) => void) | null,
    onerror: null as ((event: Event) => void) | null,
    onclose: null as ((event: CloseEvent) => void) | null,
  }
  const open = () => {
    socket.readyState = 1
    socket.onopen?.(new Event("open"))
  }
  const receive = (message: object) => socket.onmessage?.({ data: JSON.stringify(message) } as MessageEvent)
  const drop = (code = 1008, reason = "gone") => {
    socket.readyState = 3
    socket.onclose?.({ code, reason } as CloseEvent)
  }
  return { socket, sent, open, receive, drop }
}

function setup(renewed: CallerVoice | null = { ...voice, token: "sut_2" }) {
  const sockets: ReturnType<typeof fakeSocket>[] = []
  const player = { play: vi.fn(), flush: vi.fn() }
  const onLost = vi.fn()
  const renew = vi.fn(async () => renewed)
  const tts = elevenVoice(voice, player, {
    renew,
    onLost,
    open: (url) => {
      const fake = fakeSocket(url)
      sockets.push(fake)
      return fake.socket
    },
  })
  const current = () => sockets[sockets.length - 1]!
  return { sockets, current, player, onLost, renew, tts }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test("the socket asks the dialogue endpoint for phone-ready audio in the call's language", () => {
  const url = new URL(voiceUrl(voice))
  expect(url.pathname).toBe("/v1/text-to-dialogue/multi-stream-input")
  expect(url.searchParams.get("model_id")).toBe("eleven_v4_turbo")
  expect(url.searchParams.get("output_format")).toBe("pcm_24000")
  expect(url.searchParams.get("language_code")).toBe("kn")
  expect(url.searchParams.get("single_use_token")).toBe("sut_1")
})

test("each turn speaks whole sentences in its own context and closes it at the end", () => {
  const { current, tts } = setup()
  tts.say("Haan ji, ")
  tts.say("your KYC")
  tts.say(" is pending.")
  tts.say(" Listen")
  tts.end()
  current().open()
  expect(current().sent).toEqual([
    {
      context_id: "turn-1",
      voices: ["caller-voice"],
      voice_settings: { stability: 0.5, similarity_boost: 0.8 },
      inputs: [{ text: "Haan ji, your KYC is pending. ", voice_id: "caller-voice" }],
    },
    { context_id: "turn-1", flush: true },
    { context_id: "turn-1", inputs: [{ text: "Listen ", voice_id: "caller-voice" }] },
    { context_id: "turn-1", flush: true },
    { context_id: "turn-1", close_context: true },
  ])
})

test("ten turns never leave more than one context open", () => {
  const { current, tts } = setup()
  current().open()
  for (let index = 0; index < 10; index += 1) {
    tts.say("Sir, listen.")
    tts.end()
  }
  const opened = current().sent.filter((message) => "voices" in message).length
  const closed = current().sent.filter((message) => message.close_context).length
  expect(opened).toBe(10)
  expect(closed).toBe(10)
})

test("audio plays, but not from a turn the parent talked over", () => {
  const { current, player, tts } = setup()
  current().open()
  tts.say("Sir, listen.")
  current().receive({ audio: "AAA=", context_id: "turn-1" })
  tts.cancel()
  current().receive({ audio: "BBB=", context_id: "turn-1" })
  tts.say("Okay, okay.")
  tts.end()
  current().receive({ audio: "CCC=", contextId: "turn-2" })
  expect(player.play.mock.calls.map(([data]) => data)).toEqual(["AAA=", "CCC="])
})

test("a dropped socket reconnects with a fresh token in the same voice", async () => {
  const { sockets, current, onLost, renew, tts, player } = setup()
  current().open()
  tts.say("Sir, listen.")
  current().drop(1008, "Maximum simultaneous contexts")
  await vi.advanceTimersByTimeAsync(0)
  expect(renew).toHaveBeenCalledTimes(1)
  expect(sockets).toHaveLength(2)
  expect(new URL(current().socket.url).searchParams.get("single_use_token")).toBe("sut_2")
  tts.say("One minute.")
  tts.end()
  current().open()
  current().receive({ audio: "DDD=", context_id: "turn-2" })
  expect(player.play).toHaveBeenCalledWith("DDD=")
  expect(onLost).not.toHaveBeenCalled()
})

test("when the voice cannot come back, the call is told so instead of switching voices", async () => {
  const { current, onLost } = setup(null)
  current().open()
  current().receive({ error: "quota_exceeded", message: "Out of credits" })
  await vi.advanceTimersByTimeAsync(0)
  expect(onLost).toHaveBeenCalledTimes(1)
})

test("a socket that never opens counts as a drop", async () => {
  const { renew } = setup()
  await vi.advanceTimersByTimeAsync(6000)
  expect(renew).toHaveBeenCalled()
})

test("closing on purpose is not a drop", () => {
  const { current, onLost, renew, tts } = setup()
  current().open()
  tts.close()
  current().drop()
  expect(onLost).not.toHaveBeenCalled()
  expect(renew).not.toHaveBeenCalled()
})

test("a line that had not played yet is spoken again after a reconnect, but a heard one is not", async () => {
  const { current, tts } = setup()
  current().open()
  tts.say("Sir, listen.")
  tts.end()
  current().receive({ audio: "AAA=", context_id: "turn-1" })
  tts.say("Read me the code.")
  tts.end()
  current().drop()
  await vi.advanceTimersByTimeAsync(0)
  current().open()
  const spoken = current().sent.flatMap((message) => (Array.isArray(message.inputs) ? message.inputs : []))
  expect(spoken).toEqual([{ text: "Read me the code. ", voice_id: "caller-voice" }])
})
