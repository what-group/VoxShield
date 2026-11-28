import { Drill } from "@/components/drill/drill"
import { loadPacks } from "@/lib/drill/load"

export default async function Page() {
  return <Drill packs={await loadPacks()} />
}
