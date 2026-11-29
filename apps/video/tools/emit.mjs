import { writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { createServer } from "vite"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const server = await createServer({ root, configFile: join(root, "vite.config.ts"), server: { middlewareMode: true }, appType: "custom", logLevel: "error" })
const { CUES, DURATION } = await server.ssrLoadModule("/src/score/score.ts")
await server.close()

const TRACK = { music: 4, call: 1, reply: 2, sfx: 3, ambience: 5, voice: 6, "voice-en": 6 }
const NARRATION = process.env.NARRATION === "en" ? "voice-en" : "voice"
const SKIP = NARRATION === "voice" ? "voice-en" : "voice"
const seconds = (value) => String(Math.round(value * 1000) / 1000)

const lanes = new Map()
const OVERFLOW = 7
const GAP = 0.05
const free = (lane, start) => !lanes.has(lane) || lanes.get(lane) <= start - GAP
function laneFor(cue) {
  const end = cue.start + cue.duration
  const preferred = TRACK[cue.kind]
  if (free(preferred, cue.start)) {
    lanes.set(preferred, end)
    return preferred
  }
  let lane = OVERFLOW
  while (!free(lane, cue.start)) lane += 1
  lanes.set(lane, end)
  return lane
}

const placed = CUES.filter((cue) => cue.kind !== SKIP)
const order = [...placed].sort((a, b) => a.start - b.start)
const lane = new Map(order.map((cue) => [cue, laneFor(cue)]))

const audio = placed.map((cue, index) => {
  const attributes = [
    `id="${cue.kind}-${String(index).padStart(2, "0")}-${cue.id}"`,
    `class="clip"`,
    `src="${cue.src}"`,
    `data-start="${seconds(cue.start)}"`,
    `data-duration="${seconds(cue.duration)}"`,
    cue.trim ? `data-media-start="${seconds(cue.trim)}"` : "",
    `data-volume="${cue.volume}"`,
    cue.fadeIn ? `data-fade-in="${cue.fadeIn}"` : "",
    cue.fadeOut ? `data-fade-out="${cue.fadeOut}"` : "",
    `data-track-index="${lane.get(cue)}"`,
  ].filter(Boolean)
  return `      <audio ${attributes.join(" ")}></audio>`
}).join("\n")

const html = `<!doctype html>
<html lang="en" class="dark font-sans antialiased" data-film-shell>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>VoxShield demo</title>
    <link rel="stylesheet" href="app/film.css" />
    <style data-shell>
      html[data-film-shell],
      html[data-film-shell] body {
        margin: 0;
        width: 1920px;
        height: 1080px;
        overflow: hidden;
        background: oklch(0.145 0 0);
      }
      html[data-film-shell] #film {
        position: absolute;
        inset: 0;
      }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-no-timeline data-start="0" data-duration="${seconds(DURATION)}" data-width="1920" data-height="1080" data-fps="30">
      <div id="film" data-layout-allow-overflow data-layout-allow-overlap></div>
${audio}
    </div>
    <script type="module" src="app/film.js"></script>
  </body>
</html>
`

writeFileSync(join(root, "film/index.html"), html)
console.log(`film/index.html: ${CUES.filter((cue) => cue.kind !== SKIP).length} audio clips, ${DURATION}s, ${NARRATION === "voice" ? "Hinglish" : "English"} narration`)
