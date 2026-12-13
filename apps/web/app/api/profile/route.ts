import { isId } from "@workspace/db/store"
import { parseProfileInput } from "@workspace/drill/profile"
import { send } from "@/lib/server/http"
import { field, profileRoute } from "@/lib/server/profiles"

export const dynamic = "force-dynamic"

export const POST = profileRoute(
  (body) => {
    const input = parseProfileInput(field(body, "profile"))
    const id = field(body, "id")
    return input ? { id: isId(id) ? id : null, input } : null
  },
  async (store, { id, input }) => send({ profile: await store.save(id, input) }),
)
