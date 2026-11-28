import { MAX_BODY_BYTES, TRANSCRIBE_TIMEOUT_MS } from "@workspace/drill/constants"
import { isLang } from "@workspace/drill/langs"
import { createLimiter } from "@/lib/server/ratelimit"
import { transcribe } from "@/lib/server/wispr"

export const dynamic = "force-dynamic"

const limiter = createLimiter(process.env)
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/

function reply(body: Record<string, string>, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } })
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  return forwarded || request.headers.get("x-real-ip") || "unknown"
}

async function readCapped(request: Request): Promise<string | null> {
  const reader = request.body?.getReader()
  if (!reader) return ""
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > MAX_BODY_BYTES) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  return new TextDecoder().decode(Buffer.concat(chunks))
}

function parse(raw: string): { audio: string; lang: string } | null {
  try {
    const body: unknown = JSON.parse(raw)
    if (typeof body !== "object" || body === null || !("audio" in body) || !("lang" in body)) return null
    const { audio, lang } = body
    return typeof audio === "string" && BASE64.test(audio) && isLang(lang) ? { audio, lang } : null
  } catch {
    return null
  }
}

export async function POST(request: Request): Promise<Response> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return reply({ error: "too_large" }, 413)
  const verdict = await limiter(clientIp(request))
  if (verdict === "limited") return reply({ error: "rate_limited" }, 429)
  if (verdict === "unavailable") return reply({ error: "unavailable" }, 503)
  const raw = await readCapped(request)
  if (raw === null) return reply({ error: "too_large" }, 413)
  const body = parse(raw)
  if (!body) return reply({ error: "bad_request" }, 400)
  try {
    const text = await transcribe(body.audio, body.lang, AbortSignal.timeout(TRANSCRIBE_TIMEOUT_MS))
    return reply({ text })
  } catch {
    return reply({ error: "upstream" }, 502)
  }
}
