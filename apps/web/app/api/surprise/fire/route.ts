import { Receiver } from "@upstash/qstash"

import { readCapped, reply } from "@/lib/server/http"
import { parseJob } from "@/lib/server/surprise-input"
import { json } from "@/lib/server/surprise-route"
import { surpriseService } from "@/lib/server/surprise-service"

const MAX_BYTES = 1024

async function signed(receiver: Receiver, signature: string, body: string): Promise<boolean> {
  try {
    return await receiver.verify({ signature, body })
  } catch {
    return false
  }
}

export async function POST(request: Request): Promise<Response> {
  const { QSTASH_CURRENT_SIGNING_KEY: currentSigningKey, QSTASH_NEXT_SIGNING_KEY: nextSigningKey } = process.env
  const service = surpriseService()
  if (!currentSigningKey || !nextSigningKey || !service) return reply({ error: "unavailable" }, 503)
  const raw = await readCapped(request, MAX_BYTES)
  if (raw === null) return reply({ error: "too_large" }, 413)
  const receiver = new Receiver({ currentSigningKey, nextSigningKey })
  const signature = request.headers.get("upstash-signature") ?? ""
  if (!(await signed(receiver, signature, raw))) return reply({ error: "unauthorized" }, 401)
  const job = parseJob(json(raw))
  if (!job) return reply({ error: "bad_request" }, 400)
  try {
    return reply({ status: (await service.fire(job)) ? "sent" : "skipped" })
  } catch {
    return reply({ error: "upstream" }, 502)
  }
}
