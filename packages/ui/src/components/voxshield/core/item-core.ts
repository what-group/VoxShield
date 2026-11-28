import { definePrimitive } from "@ui-sdk/core"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

type ItemVariant = "default" | "outline" | "muted"
type ItemSize = "default" | "sm"
type ItemMediaVariant = "default" | "icon" | "image"

type ItemOptions = {
  variant?: ItemVariant
  size?: ItemSize
}

type ItemState = {
  content: string
  variant: ItemVariant
  size: ItemSize
  hovered: boolean
  listed: boolean
}

const item = definePrimitive({
  name: "item",
  options: { variant: "string", size: "string" },
  state: (options: ItemOptions): ItemState => ({
    content: "",
    variant: options.variant ?? "default",
    size: options.size ?? "default",
    hovered: false,
    listed: false,
  }),
  sync: (options) => ({ variant: options.variant ?? "default", size: options.size ?? "default" }),
  controlled: ["content"],
  api: (context) => ({
    hover(hovered: boolean) {
      if (context.store.get().hovered !== hovered) context.store.set({ hovered })
    },
  }),
  slots: (slot) => ({
    root: slot<object, { variant: ItemVariant; size: ItemSize; hovered: boolean }>({
      role: (state) => (state.listed ? "listitem" : undefined),
      roles: ["listitem"],
      state: (state) => ({ variant: state.variant, size: state.size, hovered: state.hovered }),
      attrs: (state) => ({
        "data-variant": state.variant,
        "data-size": state.size,
        "data-hovered": state.hovered ? "" : undefined,
      }),
      on: {
        pointerenter: (_event, { api }) => api.hover(true),
        pointerleave: (_event, { api }) => api.hover(false),
      },
      bind: (el, part) => {
        const interactive = el.matches("a[href], button, [role=button], [role=link]")
        const listed = !interactive && !!el.parentElement?.closest('[data-slot="item-group"]')
        if (part.store.get().listed !== listed) part.store.set({ listed })
        return bindAgentContent(el, (content) => part.store.set({ content }))
      },
    }),
    media: slot<{ variant?: ItemMediaVariant }, { variant: ItemMediaVariant }>({
      props: { variant: "string" },
      state: (_state, part) => ({ variant: part.props.variant ?? "default" }),
      attrs: (_state, part) => ({ "data-variant": part.props.variant ?? "default" }),
    }),
    content: slot({}),
    title: slot({}),
    description: slot({}),
    actions: slot({}),
    header: slot({}),
    footer: slot({}),
  }),
  agent: { actions: [] },
})

const itemGroup = definePrimitive({
  name: "item-group",
  state: () => ({}),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot({ role: "list" }),
  }),
  agent: { actions: [] },
})

export { item, itemGroup, type ItemMediaVariant, type ItemOptions, type ItemSize, type ItemVariant }
