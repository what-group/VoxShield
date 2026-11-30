import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const renders = join(dirname(fileURLToPath(import.meta.url)), "../film/renders")
const hinglish = join(renders, "voxshield-demo.mp4")
const english = join(renders, "voxshield-demo-en.mp4")
const out = join(renders, "voxshield-demo-dual.mp4")

for (const file of [hinglish, english]) {
  if (!existsSync(file)) throw new Error(`Render ${file} first`)
}

execFileSync("ffmpeg", [
  "-y", "-loglevel", "error",
  "-i", english,
  "-i", hinglish,
  "-map", "0:v", "-map", "0:a", "-map", "1:a",
  "-c", "copy",
  "-metadata:s:a:0", "language=eng", "-metadata:s:a:0", "title=English",
  "-metadata:s:a:1", "language=hin", "-metadata:s:a:1", "title=Hinglish",
  "-disposition:a:0", "default", "-disposition:a:1", "0",
  "-movflags", "+faststart",
  out,
])
console.log(`Wrote ${out} with English and Hinglish audio`)
