import { endSilenceMs } from "@workspace/drill/constants"
import type { VadSignal } from "@/lib/voice/listen"

export type Vad = { start: () => void; pause: () => void; destroy: () => void }

export async function createVad(
  stream: MediaStream,
  audioContext: AudioContext,
  slow: boolean,
  emit: (signal: VadSignal) => void,
): Promise<Vad | null> {
  try {
    const { MicVAD } = await import("@ricky0123/vad-web")
    const vad = await MicVAD.new({
      model: "v5",
      baseAssetPath: "/vad/",
      onnxWASMBasePath: "/vad/",
      audioContext,
      startOnLoad: false,
      getStream: async () => stream,
      pauseStream: async () => {},
      resumeStream: async () => stream,
      redemptionMs: endSilenceMs(slow),
      submitUserSpeechOnPause: true,
      onSpeechRealStart: () => emit({ kind: "start" }),
      onSpeechEnd: (audio) => emit({ kind: "end", audio }),
      onVADMisfire: () => emit({ kind: "misfire" }),
    })
    return { start: () => void vad.start(), pause: () => void vad.pause(), destroy: () => void vad.destroy() }
  } catch {
    return null
  }
}
