import { parseOutcome } from "@/lib/server/surprise-input"
import { found, surpriseRoute } from "@/lib/server/surprise-route"

export const POST = surpriseRoute(parseOutcome, async (service, outcome) => found(await service.report(outcome)))
