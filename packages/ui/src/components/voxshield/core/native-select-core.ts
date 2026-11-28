import { type ChangeDetails, createChange, definePrimitive, elements } from "@ui-sdk/core"

type NativeSelectValueChangeReason = "input-change" | "imperative"

type NativeSelectOptions = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: ChangeDetails<NativeSelectValueChangeReason>) => void
  size?: "sm" | "default"
  disabled?: boolean
  invalid?: boolean
}

type NativeSelectState = {
  value: string | null
  label: string
  previous: string
  changes: number
  size: "sm" | "default"
  disabled: boolean
  invalid: boolean
}

const optionLabel = (select: HTMLSelectElement) => select.selectedOptions[0]?.text.trim() ?? ""

const nativeSelect = definePrimitive({
  name: "native-select",
  options: {
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    size: "string",
    disabled: "boolean",
    invalid: "boolean",
  },
  controlled: ["value"],
  state: (options: NativeSelectOptions): NativeSelectState => ({
    value: options.value ?? options.defaultValue ?? null,
    label: "",
    previous: "",
    changes: 0,
    size: options.size ?? "default",
    disabled: options.disabled ?? false,
    invalid: options.invalid ?? false,
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    size: options.size ?? "default",
    disabled: options.disabled ?? false,
    invalid: options.invalid ?? false,
  }),
  api: (context) => {
    const change = createChange(context)
    const { store } = context
    const control = () => context.element("control") as HTMLSelectElement | null

    const show = () => {
      const select = control()
      if (!select) return
      const { value, label } = store.get()
      if (value === null) {
        store.set({ value: select.value, label: optionLabel(select) })
        return
      }
      if (select.value !== value) select.value = value
      const next = optionLabel(select)
      if (next !== label) store.set(label ? { label: next, previous: label, changes: store.get().changes + 1 } : { label: next })
    }

    return {
      show,
      setValue(value: string) {
        return change("value", value, { reason: "imperative" })
      },
      pick(event: Event) {
        const select = event.target as HTMLSelectElement
        change("value", select.value, { reason: "input-change", event })
        show()
      },
      focus() {
        control()?.focus()
      },
      items() {
        return elements<{ value: string }>(context, "option").map((option) => ({
          value: option.key,
          label: option.el.textContent?.trim() || option.key,
        }))
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { disabled: boolean; invalid: boolean }>({
      state: (state) => ({ disabled: state.disabled, invalid: state.invalid }),
      attrs: (state) => ({
        "data-size": state.size,
        "data-disabled": state.disabled ? "" : undefined,
        "data-invalid": state.invalid ? "" : undefined,
      }),
    }),
    control: slot<object, { value: string | null; disabled: boolean; invalid: boolean }>({
      state: (state) => ({ value: state.value, disabled: state.disabled, invalid: state.invalid }),
      attrs: (state) => ({
        "data-size": state.size,
        disabled: state.disabled ? "" : undefined,
        "aria-invalid": state.invalid ? "true" : undefined,
        "data-placeholder": state.value === "" ? "" : undefined,
      }),
      on: { change: (event, { api }) => api.pick(event) },
      bind: (_el, part) => {
        part.api.show()
        return part.store.subscribe(() => part.api.show())
      },
    }),
    value: slot<object, { label: string; previous: string; changes: number; placeholder: boolean }>({
      state: (state) => ({
        label: state.label,
        previous: state.previous,
        changes: state.changes,
        placeholder: state.value === "",
      }),
      attrs: (state) => ({
        "aria-hidden": "true",
        "data-placeholder": state.value === "" ? "" : undefined,
        "data-changed": state.changes ? "" : undefined,
      }),
    }),
    icon: slot<object, { changes: number }>({
      state: (state) => ({ changes: state.changes }),
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    option: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (_state, part) => ({ value: part.key }),
    }),
    optgroup: slot({}),
  }),
  agent: { actions: ["setValue"], closed: true, items: (api) => api.items() },
})

export { nativeSelect, type NativeSelectOptions, type NativeSelectValueChangeReason }
