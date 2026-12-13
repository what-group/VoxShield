import type { CallerVoice } from "@/lib/grant"
import type { Player } from "@/lib/voice/playback"

const ENDPOINT = "wss://api.elevenlabs.io/v1/text-to-dialogue/multi-stream-input"
const INACTIVITY_S = 180
const OPEN_MS = 5000
const RENEWALS = 2
const SENTENCE = /[.!?।]["')\]]?\s*$/
const PAUSE = /[,;:]\s*$/
const LONG = 90

export type Voice = {
  say: (text: string) => void
  end: () => void
  cancel: () => void
  close: () => void
}

export type VoiceOptions = {
  renew: () => Promise<CallerVoice | null>
  onLost: (reason: string) => void
  log?: (text: string) => void
  open?: (url: string) => Socket
}

type Socket = Pick<WebSocket, "send" | "close" | "readyState"> & {
  onopen: ((event: Event) => void) | null
  onmessage: ((event: MessageEvent) => void) | null
  onerror: ((event: Event) => void) | null
  onclose: ((event: CloseEvent) => void) | null
}

export function voiceUrl(voice: CallerVoice): string {
  const query = new URLSearchParams({
    model_id: voice.model,
    output_format: "pcm_24000",
    inactivity_timeout: String(INACTIVITY_S),
    single_use_token: voice.token,
  })
  if (voice.lang !== "en") query.set("language_code", voice.lang)
  return `${ENDPOINT}?${query}`
}

export function elevenVoice(first: CallerVoice, player: Player, options: VoiceOptions): Voice {
  const { renew, onLost, log = () => {}, open = (url) => new WebSocket(url) } = options
  let voice = first
  let socket: Socket
  let queue: string[] = []
  let timer: ReturnType<typeof setTimeout> | undefined
  const dropped = new Set<string>()
  const unheard = new Map<string, string>()
  let turn = 0
  let context: string | null = null
  let fresh = false
  let pending = ""
  let renewals = 0
  let closing = false
  let lost = false

  const send = (message: object) => {
    if (lost || closing) return
    const text = JSON.stringify(message)
    if (socket.readyState === 1) socket.send(text)
    else queue.push(text)
  }

  const giveUp = (reason: string) => {
    if (lost || closing) return
    lost = true
    log(`ElevenLabs voice lost: ${reason}`)
    onLost(reason)
  }

  const fail = (reason: string) => {
    if (lost || closing) return
    clearTimeout(timer)
    socket.onclose = null
    socket.onerror = null
    socket.close()
    const replay = [...unheard].filter(([id]) => !dropped.has(id)).map(([, text]) => text)
    for (const id of unheard.keys()) dropped.add(id)
    if (context) dropped.add(context)
    unheard.clear()
    context = null
    queue = []
    if (renewals >= RENEWALS) return giveUp(reason)
    renewals += 1
    log(`ElevenLabs voice dropped (${reason}), reconnecting`)
    renew().then(
      (next) => {
        if (lost || closing) return
        if (!next) return giveUp(`${reason}, and no new token`)
        voice = next
        connect()
        for (const text of replay) {
          push(text.trim())
          closeContext()
        }
      },
      () => giveUp(`${reason}, and the new token failed`),
    )
  }

  const connect = () => {
    socket = open(voiceUrl(voice))
    timer = setTimeout(() => socket.readyState !== 1 && fail("it did not connect"), OPEN_MS)
    socket.onopen = () => {
      clearTimeout(timer)
      log("ElevenLabs voice connected")
      queue.splice(0).forEach((message) => socket.send(message))
    }
    socket.onerror = () => fail("a socket error")
    socket.onclose = (event) => fail(`closed ${event.code} ${event.reason}`.trim())
    socket.onmessage = ({ data }) => {
      let message: Record<string, unknown>
      try {
        message = JSON.parse(String(data)) as Record<string, unknown>
      } catch {
        return
      }
      if (typeof message.error === "string") return fail(String(message.message ?? message.error))
      const id = String(message.contextId ?? message.context_id ?? "")
      if (dropped.has(id)) return
      if (typeof message.audio === "string" && message.audio) {
        renewals = 0
        unheard.delete(id)
        player.play(message.audio)
      }
    }
  }

  const push = (text: string) => {
    if (!text.trim()) return
    if (!context) {
      turn += 1
      context = `turn-${turn}`
      fresh = true
    }
    unheard.set(context, `${unheard.get(context) ?? ""}${text} `)
    const input = { text: `${text} `, voice_id: voice.voiceId }
    send(
      fresh
        ? {
            context_id: context,
            voices: [voice.voiceId],
            voice_settings: { stability: voice.stability, similarity_boost: voice.similarityBoost },
            inputs: [input],
          }
        : { context_id: context, inputs: [input] },
    )
    fresh = false
    send({ context_id: context, flush: true })
  }

  const closeContext = () => {
    if (context) send({ context_id: context, close_context: true })
    context = null
  }

  connect()

  return {
    say(text) {
      if (lost) return
      pending += text
      if (SENTENCE.test(pending) || (pending.length > LONG && PAUSE.test(pending))) {
        push(pending.trim())
        pending = ""
      }
    },
    end() {
      if (lost) return
      push(pending.trim())
      pending = ""
      closeContext()
    },
    cancel() {
      pending = ""
      if (!context) return
      dropped.add(context)
      unheard.delete(context)
      closeContext()
    },
    close() {
      closing = true
      clearTimeout(timer)
      if (socket.readyState === 1) socket.send(JSON.stringify({ close_socket: true }))
      socket.onclose = null
      socket.close()
    },
  }
}
