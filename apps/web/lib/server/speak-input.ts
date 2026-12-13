import type { LanguagePack, Speaker } from "@workspace/drill/types"

export type Spoken = { text: string; lang: string; voice: Speaker }

export function linesOf({ lines }: LanguagePack): string[] {
  const { scripts, tips, thanks, pass, ...single } = lines
  return [
    ...Object.values(single),
    ...Object.values(scripts).flat(),
    ...Object.values(tips),
    ...Object.values(thanks),
    ...Object.values(pass),
  ]
}

export function parseSpoken(params: URLSearchParams, packs: LanguagePack[]): Spoken | null {
  const text = params.get("text")
  const lang = params.get("lang")
  const voice = params.get("voice")
  const pack = packs.find((item) => item.lang === lang)
  if (!pack || text === null || (voice !== "app" && voice !== "caller")) return null
  return linesOf(pack).includes(text) ? { text, lang: pack.lang, voice } : null
}
