import { definePrimitive } from "@ui-sdk/core"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

type CardOptions = {
  interactive?: boolean
  spotlight?: boolean
}

type CardState = {
  content: string
  interactive: boolean
  spotlight: boolean
  hovered: boolean
  pressed: boolean
  x: number | undefined
  y: number | undefined
}

const card = definePrimitive({
  name: "card",
  options: { interactive: "boolean", spotlight: "boolean" },
  state: (options: CardOptions): CardState => ({
    content: "",
    interactive: options.interactive ?? false,
    spotlight: options.spotlight ?? false,
    hovered: false,
    pressed: false,
    x: undefined,
    y: undefined,
  }),
  sync: (options) => ({ interactive: options.interactive ?? false, spotlight: options.spotlight ?? false }),
  controlled: ["interactive", "content"],
  live: ["x", "y"],
  api: (context) => {
    const { store } = context
    const tracks = () => store.get().interactive || store.get().spotlight
    context.onOptions((options) => {
      if (options.interactive || options.spotlight) return
      if (store.get().hovered || store.get().pressed) store.set({ hovered: false, pressed: false })
    })
    return {
      hover(hovered: boolean) {
        if (!tracks()) return
        if (hovered !== store.get().hovered || (!hovered && store.get().pressed))
          store.set(hovered ? { hovered } : { hovered, pressed: false })
      },
      press(pressed: boolean) {
        if (!store.get().interactive && pressed) return
        if (pressed !== store.get().pressed) store.set({ pressed })
      },
      point(x: number, y: number) {
        if (store.get().spotlight) store.set({ x, y })
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { interactive: boolean; spotlight: boolean; hovered: boolean; pressed: boolean }>({
      state: (state) => ({
        interactive: state.interactive,
        spotlight: state.spotlight,
        hovered: state.hovered,
        pressed: state.pressed,
      }),
      attrs: (state) => ({
        "data-interactive": state.interactive ? "" : undefined,
        "data-spotlight": state.spotlight ? "" : undefined,
        "data-hovered": state.hovered ? "" : undefined,
        "data-pressed": state.pressed ? "" : undefined,
      }),
      on: {
        pointerenter: (_event, { api }) => api.hover(true),
        pointerleave: (_event, { api }) => api.hover(false),
        pointermove: (event, { api, el }) => {
          const pointer = event as PointerEvent
          const box = el?.getBoundingClientRect()
          if (!box) return
          api.point(pointer.clientX - box.left, pointer.clientY - box.top)
        },
        pointerdown: (event, { api }) => {
          if ((event as PointerEvent).button === 0) api.press(true)
        },
        pointerup: (_event, { api }) => api.press(false),
        pointercancel: (_event, { api }) => api.press(false),
        keydown: (event, { api, el }) => {
          const key = (event as KeyboardEvent).key
          if (event.target === el && (key === " " || key === "Enter") && !(event as KeyboardEvent).repeat) api.press(true)
        },
        keyup: (event, { api, el }) => {
          const key = (event as KeyboardEvent).key
          if (event.target === el && (key === " " || key === "Enter")) api.press(false)
        },
        blur: (_event, { api }) => api.press(false),
      },
      bind: (el, part) => {
        let last: { x: number | undefined; y: number | undefined } = { x: undefined, y: undefined }
        const write = () => {
          const { x, y } = part.store.get()
          if (x === last.x && y === last.y) return
          last = { x, y }
          if (x === undefined || y === undefined) {
            el.style.removeProperty("--vs-x")
            el.style.removeProperty("--vs-y")
          } else {
            el.style.setProperty("--vs-x", `${x}px`)
            el.style.setProperty("--vs-y", `${y}px`)
          }
        }
        write()
        const unsubscribe = part.store.subscribe(write)
        const stopContent = bindAgentContent(el, (content) => part.store.set({ content }))
        return () => {
          unsubscribe()
          stopContent()
        }
      },
    }),
    header: slot({}),
    title: slot({}),
    description: slot({}),
    action: slot({}),
    content: slot({}),
    footer: slot({}),
  }),
  agent: { actions: [] },
})

export { card, type CardOptions }
