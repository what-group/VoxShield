import { isId } from "@workspace/db/store"
import { parseDrillInput } from "@workspace/drill/profile"
import { found } from "@/lib/server/surprise/route"
import { field, profileRoute } from "@/lib/server/profiles"

export const dynamic = "force-dynamic"

export const POST = profileRoute(
  (body) => {
    const id = field(body, "id")
    const drill = parseDrillInput(field(body, "drill"))
    return isId(id) && drill ? { id, drill } : null
  },
  async (store, { id, drill }) => found(await store.addDrill(id, drill)),
)
