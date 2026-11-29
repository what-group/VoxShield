import { closeMic, openMic } from "@/lib/voice/device"
import { encodeWav, toBase64 } from "@/lib/voice/transcribe"

const RATE = 16000
const HEADER_BYTES = 44

export async function captureMic(onChunk: (data: string, mimeType: string) => void): Promise<() => void> {
  const stream = await openMic()
  if (!stream) throw new Error("Microphone unavailable")
  const context = new AudioContext({ sampleRate: RATE })
  const release = () => {
    closeMic(stream)
    void context.close()
  }
  try {
    await context.audioWorklet.addModule("/pcm-worklet.js")
    const node = new AudioWorkletNode(context, "pcm-capture", { numberOfOutputs: 0 })
    node.port.onmessage = ({ data }: MessageEvent<Float32Array>) =>
      onChunk(toBase64(encodeWav(data, context.sampleRate).slice(HEADER_BYTES)), `audio/pcm;rate=${context.sampleRate}`)
    context.createMediaStreamSource(stream).connect(node)
    await context.resume()
  } catch (error) {
    release()
    throw error
  }
  return release
}
