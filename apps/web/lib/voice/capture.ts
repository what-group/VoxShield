import { encodeWav, toBase64 } from "@/lib/voice/wav"

const RATE = 16000
const HEADER_BYTES = 44

export async function captureMic(stream: MediaStream, onChunk: (data: string, mimeType: string) => void): Promise<() => void> {
  const context = new AudioContext({ sampleRate: RATE })
  const release = () => void context.close()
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
