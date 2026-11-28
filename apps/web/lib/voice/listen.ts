import { RECORD_MAX_MS } from "@workspace/drill/constants"

export type VadControl = { start: () => void; pause: () => void }
export type VadSignal = { kind: "start" } | { kind: "end"; audio: Float32Array } | { kind: "misfire" }
export type Heard = { heard: (audio: Float32Array) => void; silence: () => void }
export type Session = { signal: (event: VadSignal) => void; cancel: () => void }

export function listenSession(vad: VadControl, noSpeechMs: number, on: Heard): Session {
  let timer: ReturnType<typeof setTimeout> | undefined
  let speaking = false
  let open = true

  const close = () => {
    open = false
    clearTimeout(timer)
    vad.pause()
  }
  const waitForSpeech = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      close()
      on.silence()
    }, noSpeechMs)
  }
  const capRecording = () => {
    clearTimeout(timer)
    timer = setTimeout(() => vad.pause(), RECORD_MAX_MS)
  }

  vad.start()
  waitForSpeech()

  return {
    signal: (event) => {
      if (!open) return
      if (event.kind === "end") {
        close()
        on.heard(event.audio)
      } else if (event.kind === "start") {
        speaking = true
        capRecording()
      } else if (speaking) {
        speaking = false
        waitForSpeech()
      }
    },
    cancel: close,
  }
}
