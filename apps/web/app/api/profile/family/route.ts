import { isId } from "@workspace/db/store"
import { summarise } from "@workspace/drill/profile"
import { send } from "@/lib/server/http"
import { field, profileRoute } from "@/lib/server/profiles"

export const dynamic = "force-dynamic"

export const POST = profileRoute(
  (body) => {
    const invite = field(body, "invite")
    return isId(invite) ? invite : null
  },
  async (store, invite) => {
    const profile = await store.byInvite(invite)
    if (!profile) return send({ history: [], summary: null })
    const history = await store.history(profile.id)
    return send({ history, summary: summarise(history) })
  },
)
