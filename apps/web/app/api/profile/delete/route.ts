import { isId } from "@workspace/db/store"
import { found } from "@/lib/server/surprise/route"
import { field, profileRoute } from "@/lib/server/profiles"

export const dynamic = "force-dynamic"

export const POST = profileRoute(
  (body) => {
    const id = field(body, "id")
    return isId(id) ? id : null
  },
  async (store, id) => found(await store.remove(id)),
)
