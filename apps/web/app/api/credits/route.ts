import { creditUsage } from "@/lib/server/credit-usage"
import { isProduction } from "@/lib/server/eleven"
import { reply } from "@/lib/server/http"

export const dynamic = "force-dynamic"

export async function GET(): Promise<Response> {
  if (!isProduction()) return reply({ error: "not_found" }, 404)
  try {
    return Response.json(await creditUsage(), { headers: { "Cache-Control": "no-store" } })
  } catch {
    return reply({ error: "unavailable" }, 503)
  }
}
