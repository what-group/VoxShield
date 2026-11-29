import { loadPacks } from "@/lib/load"
import { elevenKey, synthesise } from "@/lib/server/eleven"
import { clientIp, reply } from "@/lib/server/http"
import { createLimiter } from "@/lib/server/ratelimit"
import { parseSpoken } from "@/lib/server/speak-input"

export const dynamic = "force-dynamic"

const limiter = createLimiter(process.env, "voxshield:speak", { perMinute: 40, perDay: 300 })
const spoken = new Map<string, ArrayBuffer>()

export async function GET(request: Request): Promise<Response> {
  if (!elevenKey()) return reply({ error: "unavailable" }, 503)
  const line = parseSpoken(new URL(request.url).searchParams, loadPacks())
  if (!line) return reply({ error: "bad_request" }, 400)
  const id = JSON.stringify(line)
  let audio = spoken.get(id)
  if (!audio) {
    const verdict = await limiter(clientIp(request))
    if (verdict === "limited") return reply({ error: "rate_limited" }, 429)
    if (verdict === "unavailable") return reply({ error: "unavailable" }, 503)
    try {
      audio = await synthesise(line.text, line.lang, line.voice)
    } catch {
      return reply({ error: "upstream" }, 502)
    }
    spoken.set(id, audio)
  }
  return new Response(audio, {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=604800" },
  })
}
