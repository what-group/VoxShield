import { parseFamily } from "@/lib/server/surprise/input"
import { found, surpriseRoute } from "@/lib/server/surprise/route"

export const POST = surpriseRoute(parseFamily, async (service, { id, subscription }) =>
  found(await service.addFamily(id, subscription)),
)
