import "./styles.css"

import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"

import { Film } from "./film/film"
import { freeze, ready } from "./film/screen"
import { DURATION, MARKS } from "./score/score"

type Hyperframes = Window & {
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

let current = Number(new URLSearchParams(location.search).get("t") ?? "0")
draw(current)

window.addEventListener("hf-seek", (event) => {
  current = (event as CustomEvent<{ time: number }>).detail.time
  draw(current)
})

const built = ready().then(() => {
  draw(current)
  draw(current)
})

host.__hf = host.__hf ?? {}
host.__hf.buildReady = { ...host.__hf.buildReady, film: built }

if (import.meta.env.DEV) {
  Object.assign(window, { draw, DURATION, MARKS })
}
