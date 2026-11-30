import type { Metadata } from "next"

import { Family } from "@/components/surprise/family"
import { pushPublicKey } from "@/lib/server/surprise/service"

export const metadata: Metadata = { title: "VoxShield family results", robots: { index: false, follow: false } }

export default async function FamilyPage({ searchParams }: { searchParams: Promise<{ id?: string | string[] }> }) {
  const { id } = await searchParams
  return <Family id={typeof id === "string" ? id : ""} pushKey={pushPublicKey()} />
}
