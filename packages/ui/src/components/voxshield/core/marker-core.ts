import { definePrimitive } from "@ui-sdk/core"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

type MarkerVariant = "default" | "separator" | "border"

type MarkerOptions = {
  variant?: MarkerVariant
  live?: boolean
  pending?: boolean
}

type MarkerState = { variant: MarkerVariant; live: boolean; pending: boolean; content: string }

const marker = definePrimitive({
  name: "marker",
  options: { variant: "string", live: "boolean", pending: "boolean" },
  state: (options: MarkerOptions): MarkerState => ({
    variant: options.variant ?? "default",
    live: options.live ?? false,
    pending: options.pending ?? false,
    content: "",
  }),
  sync: (options) => ({
    variant: options.variant ?? "default",
    live: options.live ?? false,
    pending: options.pending ?? false,
  }),
  controlled: ["pending", "live", "content"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<object, { variant: MarkerVariant; pending: boolean }>({
      role: (state) => (state.live ? "status" : undefined),
      roles: ["status"],
      state: (state) => ({ variant: state.variant, pending: state.pending }),
      attrs: (state) => ({
        "data-variant": state.variant,
        "data-pending": state.pending ? "" : undefined,
        "aria-busy": state.live && state.pending ? "true" : undefined,
      }),
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
    icon: slot<object, { pending: boolean }>({
      state: (state) => ({ pending: state.pending }),
      attrs: (state) => ({ "aria-hidden": "true", "data-pending": state.pending ? "" : undefined }),
    }),
    content: slot<object, { pending: boolean }>({
      state: (state) => ({ pending: state.pending }),
      attrs: (state) => ({ "data-pending": state.pending ? "" : undefined }),
    }),
  }),
  agent: { actions: [] },
})

export { marker, type MarkerOptions, type MarkerVariant }
