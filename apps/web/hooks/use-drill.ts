"use client"

import * as React from "react"

import { RING_BURST_MS } from "@workspace/drill/constants"
import { initialState, reducer, type Config, type Entry } from "@workspace/drill/machine"
import type { LanguagePack } from "@workspace/drill/types"
import type { Grant } from "@/lib/grant"
import { callerSession, coachSession } from "@workspace/ml/session"
import { converse, debrief, fetchGrant } from "@/lib/voice/agent"
import { closeMic, createPlayer, keepAwake, openMic, unlockAudio } from "@/lib/voice/device"
import { listenSession, type Session, type VadSignal } from "@/lib/voice/listen"
import { canRecognize, recognize, type Engine, type Listening } from "@/lib/voice/recognize"
import { parseReports, readNoReports, readReports, saveReport, subscribeReports } from "@/lib/voice/reports"
import { ring } from "@/lib/voice/ring"
import { say } from "@/lib/voice/speech"
import { transcribeAudio } from "@/lib/voice/transcribe"
import { createVad, type Vad } from "@/lib/voice/vad"

type Devices = {
  audio: AudioContext | null
  mic: MediaStream | null
  vad: Vad | null
  voice: SpeechSynthesisVoice | undefined
  release: () => void
  session: Session | null
  listening: Listening | null
  player: HTMLAudioElement | null
  grant: Promise<Grant> | null
}

export type Speech = { voice: "eleven" | "device"; callerLangs: string[]; coachLangs: string[] }

const none = (): Devices => ({
  audio: null,
  mic: null,
  vad: null,
  voice: undefined,
  release: () => {},
  session: null,
  listening: null,
  player: null,
  grant: null,
})

function after(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener("abort", () => clearTimeout(timer), { once: true })
  })
}

function callGrant({ lang, script, slow }: Config): Promise<Grant> {
  const grant = fetchGrant({ role: "caller", lang, script, slow })
  grant.catch(() => {})
  return grant
}

export function useDrill(engine: Engine, speech: Speech) {
  const [state, dispatch] = React.useReducer(reducer, initialState)
  const raw = React.useSyncExternalStore(subscribeReports, readReports, readNoReports)
  const reports = React.useMemo(() => parseReports(raw), [raw])
  const devices = React.useRef<Devices>(none())
  const saved = React.useRef(0)
  const spoken = React.useRef("")
  const [talking, setTalking] = React.useState(false)

  const teardown = React.useCallback(() => {
    const current = devices.current
    current.session?.cancel()
    current.listening?.cancel()
    current.vad?.destroy()
    closeMic(current.mic)
    void current.audio?.close()
    current.player?.pause()
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel()
    current.release()
    devices.current = none()
  }, [])

  const start = React.useCallback(
    async (config: Config, pack: LanguagePack, voice: SpeechSynthesisVoice | undefined, entry: Entry = "consent") => {
      teardown()
      const audio = unlockAudio()
      const release = keepAwake()
      const player = speech.voice === "eleven" ? createPlayer() : null
      const agent = speech.callerLangs.includes(config.lang) && navigator.onLine
      const coach = speech.coachLangs.includes(config.lang) && navigator.onLine
      if (engine === "browser") {
        devices.current = { ...none(), audio, voice, release, player }
        dispatch({ type: "start", config, pack, mic: canRecognize() && navigator.onLine, entry, agent, coach })
        return
      }
      const mic = entry === "declined" ? null : await openMic()
      const emit = (signal: VadSignal) => devices.current.session?.signal(signal)
      const vad = mic ? await createVad(mic, audio, config.slow, emit) : null
      devices.current = { ...none(), audio, mic, vad, voice, release, player }
      dispatch({ type: "start", config, pack, mic: vad !== null, entry, agent, coach })
    },
    [teardown, engine, speech],
  )

  React.useEffect(() => {
    const lost = () => dispatch({ type: "micLost" })
    window.addEventListener("offline", lost)
    return () => window.removeEventListener("offline", lost)
  }, [])

  const { task, seq, config, pack } = state
  const ringing = state.phase.tag === "ringing" && state.brain === "agent"

  React.useEffect(() => {
    if (ringing && config) devices.current.grant ??= callGrant(config)
  }, [ringing, config])

  React.useEffect(() => {
    if (!config || !pack) return
    const controller = new AbortController()
    const { signal } = controller
    const finished = () => !signal.aborted && dispatch({ type: "finished", seq })
    const current = devices.current
    switch (task.kind) {
      case "speak": {
        const remote = current.player ? { player: current.player, lang: config.lang, voice: task.voice } : undefined
        void say(task.texts, current.voice, task.rate, signal, remote).then(finished)
        break
      }
      case "converse": {
        const grant = (current.grant ?? callGrant(config)).catch(() => callGrant(config))
        current.grant = null
        if (!current.audio) {
          dispatch({ type: "agentFailed", seq })
          break
        }
        const live = () => !signal.aborted
        converse(
          callerSession(config, pack, Math.floor(Math.random() * 2 ** 32)),
          grant,
          current.audio,
          {
            saying: (text) => live() && dispatch({ type: "said", seq, from: "caller", text, partial: true }),
            said: (text) => live() && dispatch({ type: "said", seq, from: "caller", text }),
            parentSaid: (text) => live() && dispatch({ type: "parentSaid", seq, text }),
            verdict: (kind) => live() && dispatch({ type: "verdict", seq, kind }),
            talking: (value) => live() && setTalking(value),
            ended: () => live() && dispatch({ type: "callEnded", seq }),
            failed: () => live() && dispatch({ type: "agentFailed", seq }),
          },
          signal,
        )
        break
      }
      case "coach":
        debrief(
          coachSession(task.debrief, config.slow, pack),
          fetchGrant({ role: "coach", lang: config.lang }),
          {
            said: (text) => !signal.aborted && dispatch({ type: "said", seq, from: "app", text }),
            finished,
            failed: () => !signal.aborted && dispatch({ type: "agentFailed", seq }),
          },
          signal,
        )
        break
      case "ring":
        if (current.audio) void ring(current.audio, RING_BURST_MS, signal).then(finished)
        else void after(RING_BURST_MS, signal).then(finished)
        break
      case "wait":
        void after(task.ms, signal).then(finished)
        break
      case "listen":
        if (engine === "browser") {
          current.listening = recognize(config.lang, task.ms, {
            heard: (text) => {
              if (signal.aborted) return
              spoken.current = text
              dispatch({ type: "heard", seq, audio: new Float32Array(0) })
            },
            silence: () => !signal.aborted && dispatch({ type: "silence", seq }),
            lost: () => !signal.aborted && dispatch({ type: "micLost" }),
          })
          break
        }
        if (!current.vad) {
          dispatch({ type: "micLost" })
          break
        }
        current.session = listenSession(current.vad, task.ms, {
          heard: (audio) => !signal.aborted && dispatch({ type: "heard", seq, audio }),
          silence: () => !signal.aborted && dispatch({ type: "silence", seq }),
        })
        break
      case "transcribe":
        if (engine === "browser") {
          void Promise.resolve(spoken.current).then((text) => !signal.aborted && dispatch({ type: "transcribed", seq, text }))
          break
        }
        transcribeAudio(task.audio, config.lang, signal).then(
          (text) => !signal.aborted && dispatch({ type: "transcribed", seq, text }),
          () => !signal.aborted && dispatch({ type: "failed", seq }),
        )
        break
    }
    return () => {
      controller.abort()
      current.session?.cancel()
      current.session = null
      current.listening?.cancel()
      current.listening = null
      setTalking(false)
    }
  }, [seq, task, config, pack, engine])

  React.useEffect(() => {
    if (state.phase.tag !== "done" && state.phase.tag !== "agreed") return
    teardown()
    if (state.outcome && saved.current !== state.drill) {
      saved.current = state.drill
      saveReport(localStorage, { ...state.outcome, date: new Date().toISOString() })
    }
  }, [state.phase.tag, state.outcome, state.drill, teardown])

  React.useEffect(() => teardown, [teardown])

  return { state, reports, start, send: dispatch, talking }
}
