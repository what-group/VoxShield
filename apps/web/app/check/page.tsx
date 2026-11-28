import { notFound } from "next/navigation"

import { Check } from "@/components/check/check"
import { loadPacks } from "@/lib/load"

export default function CheckPage() {
  if (process.env.NODE_ENV === "production") notFound()
  return <Check packs={loadPacks()} />
}
