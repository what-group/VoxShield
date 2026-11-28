import { animateIn, animateOut, createChange, definePrimitive } from "@ui-sdk/core"

type AlertVariant = "default" | "destructive"

type AlertOptions = {
  variant?: AlertVariant
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: import("@ui-sdk/core").ChangeDetails<"close-press">) => void
}

type AlertState = {
  variant: AlertVariant
  open: boolean
  shown: boolean
  hasTitle: boolean
  hasDescription: boolean
}

const alert = definePrimitive({
  name: "alert",
  options: { variant: "string", open: "boolean", defaultOpen: "boolean", onOpenChange: "callback" },
  controlled: ["open"],
  state: (options: AlertOptions): AlertState => ({
    variant: options.variant ?? "default",
    open: options.open ?? options.defaultOpen ?? true,
    shown: options.open ?? options.defaultOpen ?? true,
    hasTitle: false,
    hasDescription: false,
  }),
  sync: (options) => ({
    variant: options.variant ?? "default",
    ...(options.open === undefined ? {} : { open: options.open }),
  }),
  api: (context) => {
    const change = createChange(context)
    return {
      dismiss(event?: MouseEvent | KeyboardEvent) {
        change("open", false, { reason: "close-press", event })
      },
      show() {
        context.store.set({ open: true })
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { variant: AlertVariant; open: boolean }>({
      role: "alert",
      present: (state) => state.open || state.shown,
      state: (state) => ({ variant: state.variant, open: state.open }),
      attrs: (state, part) => ({
        "data-variant": state.variant,
        "aria-labelledby": state.hasTitle ? `${part.id}-title` : undefined,
        "aria-describedby": state.hasDescription ? `${part.id}-description` : undefined,
      }),
      bind: (el, part) => {
        let stop = animateIn(el)
        if (!part.store.get().shown) part.store.set({ shown: true })
        let open = part.store.get().open
        const unsubscribe = part.store.subscribe(() => {
          const next = part.store.get().open
          if (next === open) return
          open = next
          stop()
          if (next) {
            stop = animateIn(el)
            return
          }
          stop = animateOut(el, () => part.store.set({ shown: false }))
        })
        return () => {
          stop()
          unsubscribe()
        }
      },
    }),
    title: slot({
      attrs: (_state, part) => ({ id: `${part.id}-title` }),
      bind: (_el, part) => {
        part.store.set({ hasTitle: true })
        return () => part.store.set({ hasTitle: false })
      },
    }),
    description: slot({
      attrs: (_state, part) => ({ id: `${part.id}-description` }),
      bind: (_el, part) => {
        part.store.set({ hasDescription: true })
        return () => part.store.set({ hasDescription: false })
      },
    }),
    close: slot({
      attrs: () => ({ type: "button" }),
      press: ({ api }, event) => api.dismiss(event as MouseEvent | KeyboardEvent | undefined),
    }),
  }),
  agent: { actions: ["dismiss"], shown: (state) => state.open },
})

export { alert, type AlertOptions, type AlertVariant }
