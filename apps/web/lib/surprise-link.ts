import { isLang } from "@workspace/drill/langs"
import { SCRIPT_IDS } from "@workspace/drill/types"
import type { Ring } from "@/lib/surprise-types"

type Params = Record<string, string | string[] | undefined>

export function parseRing(params: Params): Ring | null {
  const { surprise: id, call: drill, lang, slow } = params
  const script = SCRIPT_IDS.find((item) => item === params.script)
  if (typeof id !== "string" || typeof drill !== "string" || !script || !isLang(lang)) return null
  return { kind: "drill", id, drill, script, lang, slow: slow === "1" }
}

export const familyLink = (origin: string, id: string) => `${origin}/family?id=${encodeURIComponent(id)}`
