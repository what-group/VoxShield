import { isId } from "@workspace/db/store"
import { nextScript, summarise } from "@workspace/drill/profile"
import { reply, send } from "@/lib/server/http"
import { field, profileRoute } from "@/lib/server/profiles"

export const dynamic = "force-dynamic"

export const POST = profileRoute(
  (body) => {
    const id = field(body, "id")
    return isId(id) ? id : null
  },
  async (store, id) => {
    const profile = await store.get(id)
    if (!profile) return reply({ error: "not_found" }, 404)
    const history = await store.history(id)
    return send({ profile, history, next: nextScript(history, profile.scripts), summary: summarise(history), saved: store.kind })
  },
)
