import { css, definePrimitive } from "@ui-sdk/core"

type ButtonGroupOptions = {
  orientation?: "horizontal" | "vertical"
}

type Box = { left: number; top: number; width: number; height: number; radius: string }

type ButtonGroupState = {
  orientation: "horizontal" | "vertical"
  box: Box | null
  highlighted: boolean
  gliding: boolean
}

const PRESSABLE = 'button, a[href], [role="button"]'

function itemFrom(root: HTMLElement, target: EventTarget | null): HTMLElement | null {
  let node = target instanceof HTMLElement ? target : null
  while (node && node.parentElement !== root) node = node.parentElement
  if (!node || !node.matches(PRESSABLE)) return null
  if (node.matches(':disabled, [data-disabled], [aria-disabled="true"]')) return null
  return node
}

const boxOf = (el: HTMLElement): Box => ({
  left: el.offsetLeft,
  top: el.offsetTop,
  width: el.offsetWidth,
  height: el.offsetHeight,
  radius: getComputedStyle(el).borderRadius,
})

const buttonGroup = definePrimitive({
  name: "button-group",
  options: { orientation: "string" },
  state: (options: ButtonGroupOptions): ButtonGroupState => ({
    orientation: options.orientation ?? "horizontal",
    box: null,
    highlighted: false,
    gliding: false,
  }),
  sync: (options) => ({ orientation: options.orientation ?? "horizontal" }),
  controlled: ["orientation"],
  api: (context) => {
    const { store } = context
    let pointerInside = false

    const highlight = (item: HTMLElement | null) => {
      const now = store.get()
      if (!item) {
        if (now.highlighted) store.set({ highlighted: false })
        return
      }
      store.set({ box: boxOf(item), gliding: now.highlighted, highlighted: true })
    }

    return {
      pointerOver(event: Event, root: HTMLElement) {
        pointerInside = true
        const item = itemFrom(root, event.target)
        if (item) highlight(item)
      },
      pointerLeave(root: HTMLElement) {
        pointerInside = false
        const focused = root.querySelector(":focus-visible")
        highlight(focused ? itemFrom(root, focused) : null)
      },
      focusIn(event: FocusEvent, root: HTMLElement) {
        const target = event.target as HTMLElement
        if (!pointerInside && target.matches(":focus-visible")) highlight(itemFrom(root, target))
      },
      focusOut(event: FocusEvent, root: HTMLElement) {
        if (!pointerInside && !root.contains(event.relatedTarget as Node | null)) highlight(null)
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { orientation: "horizontal" | "vertical"; highlighted: boolean }>({
      role: "group",
      state: (state) => ({ orientation: state.orientation, highlighted: state.highlighted }),
      attrs: (state) => ({
        "data-orientation": state.orientation,
        "data-highlighted": state.highlighted ? "" : undefined,
        "data-gliding": state.highlighted && state.gliding ? "" : undefined,
        style: state.box
          ? css({
              "--highlight-left": `${state.box.left}px`,
              "--highlight-top": `${state.box.top}px`,
              "--highlight-width": `${state.box.width}px`,
              "--highlight-height": `${state.box.height}px`,
              "--highlight-radius": state.box.radius,
            })
          : undefined,
      }),
      on: {
        pointerover: (event, { el, api }) => el && api.pointerOver(event, el),
        pointerleave: (_event, { el, api }) => el && api.pointerLeave(el),
        focusin: (event, { el, api }) => el && api.focusIn(event as FocusEvent, el),
        focusout: (event, { el, api }) => el && api.focusOut(event as FocusEvent, el),
      },
    }),
    text: slot({}),
  }),
  agent: { actions: [] },
})

export { buttonGroup, type ButtonGroupOptions }
