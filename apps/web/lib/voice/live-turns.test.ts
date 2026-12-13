import type { LiveServerMessage } from "@google/genai"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"

import { SILENCE } from "@workspace/ml/cues"
import type { CallHandlers } from "@/lib/voice/agent"
import { liveTurns, NUDGE_MS, QUIET_MS } from "@/lib/voice/live-turns"
import { decodePcm } from "@/lib/voice/playback"

function setup(withVoice = false) {
  const log: string[] = []
  const handlers: CallHandlers = {
    saying: (text) => log.push(`saying ${text}`),
    said: (text) => log.push(`said ${text}`),
    parentSaid: (text) => log.push(`parent ${text}`),
    verdict: (kind) => log.push(`verdict ${kind}`),
    sent: () => log.push("sent"),
    sound: (kind) => log.push(`sound ${kind}`),
    quiet: () => log.push("quiet"),
    talking: () => {},
    ended: () => log.push("ended"),
    failed: () => log.push("failed"),
  }
  const wire = { cue: vi.fn(), answer: vi.fn() }
  const player = { play: vi.fn(), flush: vi.fn() }
  const voice = { say: vi.fn(), end: vi.fn(), cancel: vi.fn(), close: vi.fn() }
  const turns = liveTurns(handlers, wire, player, withVoice ? voice : null)
  const send = (message: object) => turns.message(message as LiveServerMessage)
  const heard = (text: string) => send({ serverContent: { inputTranscription: { text } } })
  const spoke = (text: string) => send({ serverContent: { outputTranscription: { text } } })
  return { log, wire, player, voice, turns, send, heard, spoke }
}

describe("live turns", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  test("shows the caller's line as it grows and reports it once", () => {
    const { log, send, spoke } = setup()
    spoke("Bank KYC ")
    spoke("department here.")
    send({ serverContent: { turnComplete: true } })
    expect(log).toEqual(["saying Bank KYC", "saying Bank KYC department here.", "said Bank KYC department here."])
  })

  test("joins the parent's words and reports them after a pause", () => {
    const { log, heard } = setup()
    heard("the code is ")
    heard("four eight two one")
    expect(log).toEqual([])
    vi.advanceTimersByTime(QUIET_MS)
    expect(log).toEqual(["parent the code is four eight two one"])
  })

  test("reports the parent's words before the verdict and answers the tool", () => {
    const { log, wire, heard, send } = setup()
    heard("no, I will call my son")
    send({ toolCall: { functionCalls: [{ id: "1", name: "verdict", args: { kind: "refused" } }] } })
    expect(log).toEqual(["parent no, I will call my son", "verdict refused"])
    expect(wire.answer).toHaveBeenCalledWith("1", "verdict", "noted")
  })

  test("puts the message on the phone when the caller sends it", () => {
    const { log, wire, heard, send } = setup()
    heard("I didn't get any OTP")
    send({ toolCall: { functionCalls: [{ id: "2", name: "send_message", args: {} }] } })
    expect(log).toEqual(["parent I didn't get any OTP", "sent"])
    expect(wire.answer).toHaveBeenCalledWith("2", "send_message", "The message is on their phone now")
  })

  test("ignores a verdict it does not know", () => {
    const { log, send } = setup()
    send({ toolCall: { functionCalls: [{ id: "1", name: "verdict", args: { kind: "maybe" } }] } })
    expect(log).toEqual([])
  })

  test("stops the audio when the parent talks over the caller", () => {
    const { log, player, spoke, send } = setup()
    spoke("Hurry, tell")
    send({ serverContent: { interrupted: true } })
    expect(player.flush).toHaveBeenCalled()
    expect(log.at(-1)).toBe("said Hurry, tell")
  })

  test("plays the audio it receives", () => {
    const { player, send } = setup()
    send({ serverContent: { modelTurn: { parts: [{ inlineData: { data: "AAA=" } }] } } })
    expect(player.play).toHaveBeenCalledWith("AAA=")
  })

  test("nudges a silent parent twice and then ends the call", () => {
    const { log, wire, turns } = setup()
    for (let quiet = 0; quiet < 3; quiet += 1) {
      turns.drained()
      vi.advanceTimersByTime(NUDGE_MS)
    }
    expect(wire.cue.mock.calls).toEqual([[SILENCE], [SILENCE]])
    expect(log).toEqual(["ended"])
  })

  test("does not nudge once the parent speaks", () => {
    const { wire, turns, heard } = setup()
    turns.drained()
    heard("hello")
    vi.advanceTimersByTime(NUDGE_MS * 2)
    expect(wire.cue).not.toHaveBeenCalled()
  })

  test("plays a known sound without cutting the parent short", () => {
    const { log, wire, heard, send } = setup()
    heard("hmm, wait ")
    send({ toolCall: { functionCalls: [{ id: "2", name: "sound", args: { kind: "typing" } }] } })
    send({ toolCall: { functionCalls: [{ id: "3", name: "sound", args: { kind: "explosion" } }] } })
    expect(log).toEqual(["sound typing"])
    expect(wire.answer).toHaveBeenCalledWith("2", "sound", "noted")
    vi.advanceTimersByTime(QUIET_MS)
    expect(log).toEqual(["sound typing", "parent hmm, wait"])
  })

  test("with the ElevenLabs voice, Gemini's audio is muted and its words are spoken instead", () => {
    const { voice, player, send, spoke } = setup(true)
    send({ serverContent: { modelTurn: { parts: [{ inlineData: { data: "AAA=" } }] } } })
    spoke("Haan ji, listen.")
    send({ serverContent: { turnComplete: true } })
    expect(player.play).not.toHaveBeenCalled()
    expect(voice.say).toHaveBeenCalledWith("Haan ji, listen.")
    expect(voice.end).toHaveBeenCalled()
    send({ serverContent: { interrupted: true } })
    expect(voice.cancel).toHaveBeenCalled()
  })

  test("Gemini's own audio never plays while the ElevenLabs voice is on, even when it has dropped", () => {
    const { voice, player, send, turns } = setup(true)
    send({ serverContent: { modelTurn: { parts: [{ inlineData: { data: "AAA=" } }] } } })
    expect(player.play).not.toHaveBeenCalled()
    turns.stop()
    expect(voice.close).toHaveBeenCalled()
  })
})

test("decodes 16 bit audio", () => {
  const bytes = Buffer.from(new Int16Array([0, 16384, -32768]).buffer).toString("base64")
  expect([...decodePcm(bytes)]).toEqual([0, 0.5, -1])
})
