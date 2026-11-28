import "./styles.css"

import gsap from "gsap"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"

import { Film } from "./film/film"
import { freeze, ready } from "./film/screen"
import { DURATION, MARKS } from "./score/score"

type Hyperframes = Window & {
  __timelines?: Record<string, gsap.core.Timeline>
  __hf?: { buildReady?: Record<string, Promise<unknown>> }
}

const host = window as Hyperframes
const mount = document.getElementById("film")
if (!mount) throw new Error("missing #film")

const root = createRoot(mount)

function draw(seconds: number) {
  flushSync(() => root.render(<Film t={seconds} />))
  freeze(seconds)
}

const requested = Number(new URLSearchParams(location.search).get("t") ?? "0")
draw(requested)

const built = ready().then(() => {
  draw(requested)
  draw(requested)
  if (import.meta.env.DEV) return
  const clock = { t: 0 }
  const timeline = gsap.timeline({ paused: true })
  timeline.to(clock, { t: DURATION, duration: DURATION, ease: "none", onUpdate: () => draw(clock.t) }, 0)
  host.__timelines = host.__timelines ?? {}
  host.__timelines.main = timeline
})

host.__hf = host.__hf ?? {}
host.__hf.buildReady = { ...host.__hf.buildReady, film: built }

if (import.meta.env.DEV) {
  Object.assign(window, { draw, DURATION, MARKS })
}
