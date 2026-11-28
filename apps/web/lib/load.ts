import { visible } from "@workspace/drill/pack"
import { PACKS } from "@workspace/drill/packs"
import type { LanguagePack } from "@workspace/drill/types"

export function loadPacks(): LanguagePack[] {
  return visible(PACKS, process.env.NODE_ENV === "production")
}
