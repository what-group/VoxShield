import type { Metadata } from "next"

import { Drill } from "@/components/drill/drill"
import { loadPacks } from "@/lib/load"
import { callerLangs, coachLangs } from "@/lib/server/caller"
import { elevenKey, isProduction } from "@/lib/server/eleven"
import { pushPublicKey } from "@/lib/server/surprise/service"
import { parseRing } from "@/lib/surprise/link"

export const metadata: Metadata = {
  title: "VoxShield surprise calls",
  description: "Set up surprise scam practice calls on a parent's phone, or take one now.",
  alternates: { canonical: "/drill" },
}

export default async function DrillPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Drill
      packs={loadPacks()}
      speech={{ voice: elevenKey() ? "eleven" : "device", callerLangs: callerLangs(), coachLangs: coachLangs() }}
      pushKey={pushPublicKey()}
      surprise={parseRing(await searchParams)}
      showCredits={isProduction()}
    />
  )
}
