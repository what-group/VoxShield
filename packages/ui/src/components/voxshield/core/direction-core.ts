import { type ChangeDetails, createChange, definePrimitive, isRTL } from "@ui-sdk/core"

type Dir = "ltr" | "rtl"

type DirChangeReason = "toggle-press" | "imperative"

type DirectionOptions = {
  dir?: Dir
  defaultDir?: Dir
  onDirChange?: (dir: Dir, details: ChangeDetails<DirChangeReason>) => void
  lang?: string
}

type DirectionState = {
  dir: Dir
  lang: string | undefined
  flips: number
}

function directionOf(el: Element | null | undefined): Dir {
  return isRTL(el) ? "rtl" : "ltr"
}

function watchDirection(el: Element, onChange: (dir: Dir) => void) {
  let current = directionOf(el)
  const observer = new MutationObserver(() => {
    const next = directionOf(el)
    if (next === current) return
    current = next
    onChange(next)
  })
  observer.observe(el.ownerDocument.documentElement, { attributes: true, attributeFilter: ["dir"], subtree: true })
  return () => observer.disconnect()
}

const labels: Record<Dir, string> = { ltr: "Left to right", rtl: "Right to left" }

const direction = definePrimitive({
  name: "direction",
  options: { dir: "string", defaultDir: "string", onDirChange: "callback", lang: "string" },
  controlled: ["dir"],
  state: (options: DirectionOptions): DirectionState => ({
    dir: options.dir ?? options.defaultDir ?? "ltr",
    lang: options.lang,
    flips: 0,
  }),
  sync: (options) => ({ ...(options.dir === undefined ? {} : { dir: options.dir }), lang: options.lang }),
  api: (context) => {
    const change = createChange(context)
    let last = context.store.get().dir
    context.onDestroy(
      context.store.subscribe(() => {
        const { dir, flips } = context.store.get()
        if (dir === last) return
        last = dir
        context.store.set({ flips: flips + 1 })
      }),
    )
    return {
      setDir: (dir: Dir, event?: Event) => change("dir", dir, { reason: "imperative", event }),
      toggle: (event?: Event) =>
        change("dir", context.store.get().dir === "rtl" ? "ltr" : "rtl", { reason: "toggle-press", event }),
    }
  },
  slots: (slot) => ({
    root: slot<object, { dir: Dir; flipped: boolean }>({
      state: (state) => ({ dir: state.dir, flipped: state.flips > 0 }),
      attrs: (state) => ({
        dir: state.dir,
        lang: state.lang,
        "data-dir": state.dir,
        "data-flipped": state.flips > 0 ? "" : undefined,
      }),
    }),
    toggle: slot<object, { dir: Dir }>({
      role: "button",
      focus: "native",
      press: ({ api }, event) => api.toggle(event),
      state: (state) => ({ dir: state.dir }),
      attrs: (state) => ({
        type: "button",
        "aria-pressed": String(state.dir === "rtl"),
        "data-dir": state.dir,
      }),
    }),
  }),
  agent: {
    actions: ["setDir", "toggle"],
    closed: true,
    items: () => (["ltr", "rtl"] as const).map((value) => ({ value, label: labels[value] })),
  },
})

export { type Dir, direction, directionOf, type DirectionOptions, watchDirection }
