import { animateIn, announce, definePrimitive, elements, prepareAnnouncements } from "@ui-sdk/core"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

type EmptyOptions = {
  announce?: boolean
}

type EmptyMediaVariant = "default" | "icon"

const empty = definePrimitive({
  name: "empty",
  options: { announce: "boolean" },
  state: (_options: EmptyOptions) => ({ content: "" }),
  controlled: ["content"],
  api: (context) => ({
    arrive(el: HTMLElement) {
      const stop = animateIn(el)
      if (!context.options().announce) return stop
      prepareAnnouncements(el.ownerDocument)
      const timer = setTimeout(() => {
        const text = [...elements(context, "title"), ...elements(context, "description")]
          .map((part) => part.el.textContent?.trim())
          .filter(Boolean)
          .join(". ")
        if (text) announce(text, { doc: el.ownerDocument })
      }, 150)
      return () => {
        stop()
        clearTimeout(timer)
      }
    },
  }),
  slots: (slot) => ({
    root: slot({
      state: () => ({}),
      bind: (el, part) => {
        const stopEntrance = part.api.arrive(el)
        const stopContent = bindAgentContent(el, (content) => part.store.set({ content }))
        return () => {
          stopEntrance()
          stopContent()
        }
      },
    }),
    header: slot({}),
    media: slot<{ variant?: EmptyMediaVariant }, { variant: EmptyMediaVariant }>({
      props: { variant: "string" },
      state: (_state, part) => ({ variant: part.props.variant ?? "default" }),
      attrs: (_state, part) => ({ "data-variant": part.props.variant ?? "default", "aria-hidden": "true" }),
    }),
    title: slot({}),
    description: slot({}),
    content: slot({}),
  }),
  agent: { actions: [] },
})

export { empty, type EmptyMediaVariant, type EmptyOptions }
