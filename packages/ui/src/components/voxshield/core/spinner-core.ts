import { definePrimitive } from "@ui-sdk/core"

type SpinnerVariant = "ring" | "spokes"

type SpinnerOptions = {
  label?: string
  variant?: SpinnerVariant
}

const spinner = definePrimitive({
  name: "spinner",
  options: { label: "string", variant: "string" },
  state: (options: SpinnerOptions) => ({ label: options.label ?? "Loading", variant: options.variant ?? "ring" }),
  sync: (options) => ({ label: options.label ?? "Loading", variant: options.variant ?? "ring" }),
  controlled: ["label"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<object, { label: string; variant: SpinnerVariant }>({
      role: "status",
      state: (state) => ({ label: state.label, variant: state.variant }),
      attrs: (state) => ({ "aria-label": state.label, "data-variant": state.variant }),
    }),
  }),
  agent: { actions: [] },
})

export { spinner, type SpinnerOptions, type SpinnerVariant }
