import type { Metadata } from "next"

import { Drill } from "@/components/drill/drill"
import { loadPacks } from "@/lib/drill/load"

export const metadata: Metadata = { title: "VoxShield practice call" }

export default async function DrillPage() {
  return <Drill packs={await loadPacks()} engine={process.env.WISPR_API_KEY ? "wispr" : "browser"} />
}
