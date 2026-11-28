import { reply } from "@/lib/server/http"
import { parseEnrolment, parseId } from "@/lib/server/surprise-input"
import { surpriseRoute } from "@/lib/server/surprise-route"

export const POST = surpriseRoute(parseEnrolment, async (service, enrolment, origin) =>
  reply({ id: await service.enrol(enrolment, origin) }),
)

export const DELETE = surpriseRoute(parseId, async (service, id) => {
  await service.cancel(id)
  return reply({ status: "ok" })
})
