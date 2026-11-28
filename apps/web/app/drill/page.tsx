import type { Metadata } from "next"

import { Drill } from "@/components/drill/drill"
import { loadPacks } from "@/lib/load"

export const metadata: Metadata = { title: "VoxShield practice call" }

export default function DrillPage() {
  return <Drill packs={loadPacks()} engine={process.env.WISPR_API_KEY ? "wispr" : "browser"} />
}
