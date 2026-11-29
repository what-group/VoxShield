import { encodeWav, toBase64 } from "@/lib/voice/transcribe"

export function createPlayer(): HTMLAudioElement {
  const player = new Audio(`data:audio/wav;base64,${toBase64(encodeWav(new Float32Array(800)))}`)
  void player.play().catch(() => {})
  return player
}

export async function openMic(): Promise<MediaStream | null> {
  if (!navigator.mediaDevices?.getUserMedia || !navigator.onLine) return null
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    })
  } catch {
    return null
  }
}

export function closeMic(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop())
}

export function keepAwake(): () => void {
  let lock: WakeLockSentinel | null = null
  let active = true
  const acquire = async () => {
    if (!active || document.visibilityState !== "visible" || !("wakeLock" in navigator)) return
    try {
      lock = await navigator.wakeLock.request("screen")
    } catch {
      lock = null
    }
  }
  const onVisible = () => void acquire()
  document.addEventListener("visibilitychange", onVisible)
  void acquire()
  return () => {
    active = false
    document.removeEventListener("visibilitychange", onVisible)
    void lock?.release()
  }
}

export function unlockAudio(): AudioContext {
  const context = new AudioContext()
  void context.resume()
  if (typeof speechSynthesis !== "undefined") speechSynthesis.speak(new SpeechSynthesisUtterance(""))
  return context
}
