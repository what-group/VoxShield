import { reply, send } from "@/lib/server/http"
import { lookUpPlace, parsePoint } from "@/lib/server/place"
import { profileRoute } from "@/lib/server/profiles"

export const dynamic = "force-dynamic"

export const POST = profileRoute(parsePoint, async (_, point) => {
  const place = await lookUpPlace(point)
  return place ? send({ place }) : reply({ error: "not_found" }, 404)
})
