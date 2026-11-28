import { parseId } from "@/lib/server/surprise-input"
import { found, surpriseRoute } from "@/lib/server/surprise-route"

export const POST = surpriseRoute(parseId, async (service, id, origin) => found(await service.ringSoon(id, origin)))
