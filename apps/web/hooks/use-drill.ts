"use client"

import * as React from "react"

import { initialState, reducer, type Config, type Cue, type Entry } from "@workspace/drill/machine"
import type { LanguagePack } from "@workspace/drill/types"
import type { Grant } from "@/lib/grant"
import { CAUGHT, CLAIMED, DECLINED, WRONG_CODE } from "@workspace/ml/cues"
import { coachSession } from "@workspace/ml/session"
import { converse, debrief, fetchGrant } from "@/lib/voice/agent"
import { closeMic, createPlayer, keepAwake, openMic, unlockAudio } from "@/lib/voice/device"
import { phoneLine, type PhoneLine } from "@/lib/voice/line"
import { canRecognize, recognize, type Listening } from "@/lib/voice/recognize"
import { parseReports, readNoReports, readReports, saveReport, subscribeReports } from "@/lib/voice/reports"
import { say } from "@/lib/voice/speech"
import { recordDrill } from "@/lib/profile"

type Devices = {
  audio: AudioContext | null
  mic: MediaStream | null
  voice: SpeechSynthesisVoice | undefined
  release: () => void
  listening: Listening | null
  player: HTMLAudioElement | null
  grant: Promise<Grant> | null
  line: PhoneLine | null
  cue: ((text: string) => void) | null
}

export type Speech = { voice: "eleven" | "device"; callerLangs: string[]; coachLangs: string[] }

const none = (): Devices => ({
  audio: null,
  mic: null,
  voice: undefined,
  release: () => {},
  listening: null,
  player: null,
  grant: null,
  line: null,
  cue: null,
})

const CUES: Record<Cue["kind"], string> = {
  wrongCode: WRONG_CODE,
  declined: DECLINED,
  claimed: CLAIMED,
  caught: CAUGHT,
}
const GOODBYE_MS = 12_000

const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] ?? 0

const grantKey = ({ lang, script, slow, profile }: Config) => `${lang} ${script} ${slow} ${profile}`

function callGrant({ lang, script, slow, profile }: Config): Promise<Grant> {
  const grant = fetchGrant({ role: "caller", lang, script, slow, profile })
  grant.catch(() => {})
  return grant
}

export function useDrill(speech: Speech) {
  const [state, dispatch] = React.useReducer(reducer, initialState)
  const raw = React.useSyncExternalStore(subscribeReports, readReports, readNoReports)
  const reports = React.useMemo(() => parseReports(raw), [raw])
  const devices = React.useRef<Devices>(none())
  const saved = React.useRef(0)
  const scenario = React.useRef("script")
  const [talking, setTalking] = React.useState(false)
  const early = React.useRef<{ key: string; grant: Promise<Grant> } | null>(null)

  const prepare = React.useCallback(
    (config: Config) => {
      if (!speech.callerLangs.includes(config.lang) || !navigator.onLine) return
      early.current = { key: grantKey(config), grant: callGrant(config) }
    },
    [speech],
  )

  const teardown = React.useCallback(() => {
    const current = devices.current
    current.listening?.cancel()
    closeMic(current.mic)
    void current.audio?.close()
    current.player?.pause()
    current.line?.stop()
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel()
    current.release()
    devices.current = none()
  }, [])

  const start = React.useCallback(
    async (config: Config, pack: LanguagePack, voice: SpeechSynthesisVoice | undefined, entry: Entry) => {
      const grant = early.current?.key === grantKey(config) ? early.current.grant : null
      early.current = null
      teardown()
      const audio = unlockAudio()
      const release = keepAwake()
      const player = speech.voice === "eleven" ? createPlayer() : null
      const agent = speech.callerLangs.includes(config.lang) && navigator.onLine
      const coach = speech.coachLangs.includes(config.lang) && navigator.onLine
      const mic = entry === "declined" ? null : await openMic()
      devices.current = { ...none(), audio, mic, voice, release, player, grant }
      const heard = mic !== null && (agent || canRecognize())
      dispatch({ type: "start", config, pack, mic: heard, entry, agent, coach, seed: newSeed() })
    },
    [teardown, speech],
  )

  React.useEffect(() => {
    const lost = () => dispatch({ type: "micLost" })
    window.addEventListener("offline", lost)
    return () => window.removeEventListener("offline", lost)
  }, [])

  const { task, seq, config, pack } = state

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
        void grant.then((value) => {
          if (value.provider === "gemini") scenario.current = value.scenario
        }, () => {})
        if (!current.audio || !current.mic) {
          dispatch({ type: "agentFailed", seq })
          break
        }
        const live = () => !signal.aborted
        current.line = phoneLine(current.audio, config.script)
        current.cue = converse(
          grant,
          current.audio,
          current.line.input,
          current.mic,
          {
            saying: (text) => live() && dispatch({ type: "said", seq, from: "caller", text, partial: true }),
            said: (text) => live() && dispatch({ type: "said", seq, from: "caller", text }),
            parentSaid: (text) => live() && dispatch({ type: "parentSaid", seq, text }),
            verdict: (kind) => live() && dispatch({ type: "verdict", seq, kind }),
            sent: () => live() && dispatch({ type: "sent", seq }),
            sound: (kind) => live() && current.line?.sound(kind),
            quiet: () => live() && dispatch({ type: "quiet", seq }),
            talking: (value) => live() && setTalking(value),
            ended: () => live() && dispatch({ type: "callEnded", seq }),
            failed: () => live() && dispatch({ type: "agentFailed", seq }),
          },
          signal,
        ).cue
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
      case "listen":
        current.listening = recognize(config.lang, task.ms, {
          heard: (text) => !signal.aborted && dispatch({ type: "heard", seq, text }),
          silence: () => !signal.aborted && dispatch({ type: "silence", seq }),
          lost: () => !signal.aborted && dispatch({ type: "micLost" }),
        })
        break
    }
    return () => {
      controller.abort()
      current.listening?.cancel()
      current.listening = null
      current.line?.stop()
      current.line = null
      current.cue = null
      setTalking(false)
    }
  }, [seq, task, config, pack])

  const { cue } = state
  React.useEffect(() => {
    if (cue) devices.current.cue?.(CUES[cue.kind])
  }, [cue])

  const sayingBye = state.loss !== null && task.kind === "converse"
  React.useEffect(() => {
    if (!sayingBye) return
    const timer = setTimeout(() => dispatch({ type: "callEnded", seq }), GOODBYE_MS)
    return () => clearTimeout(timer)
  }, [sayingBye, seq])

  React.useEffect(() => {
    if (state.phase.tag !== "done") return
    teardown()
    if (state.outcome && saved.current !== state.drill) {
      saved.current = state.drill
      saveReport(localStorage, { ...state.outcome, date: new Date().toISOString() })
      const { script, result } = state.outcome
      const drill = {
        script,
        scenario: scenario.current,
        lang: state.config?.lang ?? "en",
        result,
        passReason: state.passReason,
        refusals: state.refusals,
        callerTurns: state.callerTurns,
      }
      scenario.current = "script"
      void recordDrill(drill).catch(console.error)
    }
  }, [state.phase.tag, state.outcome, state.drill, state.config, state.passReason, state.refusals, state.callerTurns, teardown])

  React.useEffect(() => teardown, [teardown])

  return { state, reports, prepare, start, send: dispatch, talking }
}
