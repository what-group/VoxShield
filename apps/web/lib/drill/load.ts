import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

import { isLang } from "@/lib/drill/langs"
import { parsePack, visible } from "@/lib/drill/pack"
import type { LanguagePack } from "@/lib/drill/types"

export async function loadPacks(): Promise<LanguagePack[]> {
  const dir = path.join(process.cwd(), "scripts")
  const files = (await readdir(dir)).filter((file) => isLang(path.basename(file, ".json")) && file.endsWith(".json"))
  const packs = await Promise.all(
    files.sort().map(async (file) => parsePack(JSON.parse(await readFile(path.join(dir, file), "utf8")))),
  )
  return visible(packs, process.env.NODE_ENV === "production")
}
