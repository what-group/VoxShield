import type { Metadata } from "next"

import { Drill } from "@/components/drill/drill"
import { loadPacks } from "@/lib/load"
import { callerLangs, coachLangs } from "@/lib/server/caller"
import { elevenKey } from "@/lib/server/eleven"
import { pushPublicKey } from "@/lib/server/surprise-service"
import { parseRing } from "@/lib/surprise-link"

export const metadata: Metadata = { title: "VoxShield practice call" }

export default async function DrillPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Drill
      packs={loadPacks()}
      engine={process.env.WISPR_API_KEY ? "wispr" : "browser"}
      speech={{ voice: elevenKey() ? "eleven" : "device", callerLangs: callerLangs(), coachLangs: coachLangs() }}
      pushKey={pushPublicKey()}
      surprise={parseRing(await searchParams)}
    />
  )
}
