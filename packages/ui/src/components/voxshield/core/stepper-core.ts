import { type ChangeDetails, createChange, createRovingFocus, definePrimitive } from "@ui-sdk/core"

type StepperStepState = "complete" | "current" | "upcoming" | "error"

type StepperStep = {
  value: string
  label: string
  description?: string
  error?: boolean
  disabled?: boolean
}

type StepperValueChangeReason = "item-press" | "previous-press" | "next-press" | "imperative"

type StepperOptions = {
  steps?: readonly StepperStep[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: ChangeDetails<StepperValueChangeReason>) => void
  completed?: string[]
  interactive?: boolean
  linear?: boolean
  orientation?: "horizontal" | "vertical"
}

type StepperSummary = { value: string; label: string; state: StepperStepState }

type StepperState = {
  steps: readonly StepperStep[]
  value: string
  reached: number
  completed: string[] | undefined
  interactive: boolean
  linear: boolean
  orientation: "horizontal" | "vertical"
  direction: "forward" | "backward"
  focused: string | null
  progress: StepperSummary[]
}

const indexOf = (state: Pick<StepperState, "steps">, value: string | null | undefined) =>
  state.steps.findIndex((step) => step.value === value)

function stepState(state: StepperState, value: string): StepperStepState {
  const index = indexOf(state, value)
  const step = state.steps[index]
  if (!step) return "upcoming"
  if (step.error) return "error"
  if (value === state.value) return "current"
  if (state.completed) return state.completed.includes(value) ? "complete" : "upcoming"
  return index < state.reached ? "complete" : "upcoming"
}

function reachable(state: StepperState, value: string) {
  const index = indexOf(state, value)
  const step = state.steps[index]
  if (!state.interactive || !step || step.disabled) return false
  if (!state.linear) return true
  return index <= state.reached || (state.completed?.includes(value) ?? false)
}

const progressOf = (state: StepperState): StepperSummary[] =>
  state.steps.map((step) => ({ value: step.value, label: step.label, state: stepState(state, step.value) }))

const stepper = definePrimitive({
  name: "stepper",
  options: {
    steps: "value",
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    completed: "list",
    interactive: "boolean",
    linear: "boolean",
    orientation: "string",
  },
  state: (options: StepperOptions): StepperState => {
    const steps = options.steps ?? []
    const value = options.value ?? options.defaultValue ?? steps[0]?.value ?? ""
    const base: StepperState = {
      steps,
      value,
      reached: Math.max(0, steps.findIndex((step) => step.value === value)),
      completed: options.completed,
      interactive: options.interactive ?? true,
      linear: options.linear ?? true,
      orientation: options.orientation ?? "horizontal",
      direction: "forward",
      focused: null,
      progress: [],
    }
    return { ...base, progress: progressOf(base) }
  },
  sync: (options) => ({
    steps: options.steps ?? [],
    completed: options.completed,
    interactive: options.interactive ?? true,
    linear: options.linear ?? true,
    orientation: options.orientation ?? "horizontal",
    ...(options.value === undefined ? {} : { value: options.value }),
  }),
  controlled: ["value", "progress"],
  api: (context) => {
    const { store } = context
    const change = createChange(context)

    let from = { value: store.get().value, steps: store.get().steps, completed: store.get().completed }
    context.onDestroy(
      store.subscribe(() => {
        const state = store.get()
        if (state.value === from.value && state.steps === from.steps && state.completed === from.completed) return
        const before = indexOf({ steps: from.steps }, from.value)
        const now = indexOf(state, state.value)
        from = { value: state.value, steps: state.steps, completed: state.completed }
        const next = { ...state, reached: Math.max(state.reached, now), direction: now < before ? ("backward" as const) : ("forward" as const) }
        store.set({ reached: next.reached, direction: next.direction, progress: progressOf(next) })
      }),
    )

    const roving = createRovingFocus(context, {
      slot: "step",
      key: "focused",
      orientation: () => store.get().orientation,
      preferred: (step) => step.key === store.get().value,
      claims: (state, step) => step.key === state.value,
    })

    const go = (value: string, reason: StepperValueChangeReason, event?: Event) => {
      const state = store.get()
      if (value === state.value || indexOf(state, value) < 0) return false
      return change("value", value, { reason, event })
    }

    return {
      roving,
      goTo(step: string, event?: Event) {
        const state = store.get()
        const lower = step.trim().toLowerCase()
        const value = state.steps.find((entry) => entry.value === step || entry.label.toLowerCase() === lower)?.value ?? step
        if (!reachable(state, value)) return false
        return go(value, "item-press", event)
      },
      next(event?: Event) {
        const state = store.get()
        if (!state.interactive) return false
        const following = state.steps.slice(indexOf(state, state.value) + 1).find((step) => !step.disabled)
        return following ? go(following.value, "next-press", event) : false
      },
      previous(event?: Event) {
        const state = store.get()
        if (!state.interactive) return false
        const before = state.steps.slice(0, Math.max(0, indexOf(state, state.value))).reverse().find((step) => !step.disabled)
        return before ? go(before.value, "previous-press", event) : false
      },
      items() {
        return store.get().steps.map((step) => ({ value: step.value, label: step.label }))
      },
      stateOf: (state: StepperState, value: string) => stepState(state, value),
      reachable: (state: StepperState, value: string) => reachable(state, value),
    }
  },
  slots: (slot) => ({
    root: slot<object, { value: string; orientation: "horizontal" | "vertical"; direction: "forward" | "backward"; interactive: boolean }>({
      role: "group",
      state: (state) => ({ value: state.value, orientation: state.orientation, direction: state.direction, interactive: state.interactive }),
      attrs: (state) => ({
        "data-orientation": state.orientation,
        "data-direction": state.direction,
        "data-interactive": state.interactive ? "" : undefined,
      }),
    }),
    list: slot<object, { orientation: "horizontal" | "vertical"; steps: readonly StepperStep[] }>({
      state: (state) => ({ orientation: state.orientation, steps: state.steps }),
      attrs: (state) => ({ "data-orientation": state.orientation }),
    }),
    item: slot<{ value: string }, { state: StepperStepState; index: number; last: boolean; orientation: "horizontal" | "vertical" }>({
      props: { value: "string" },
      state: (state, part) => ({
        state: part.api.stateOf(state, part.key),
        index: indexOf(state, part.key),
        last: indexOf(state, part.key) === state.steps.length - 1,
        orientation: state.orientation,
      }),
      attrs: (state, part) => ({
        "data-state": part.api.stateOf(state, part.key),
        "data-orientation": state.orientation,
        "data-last": indexOf(state, part.key) === state.steps.length - 1 ? "" : undefined,
        "aria-current": !state.interactive && state.value === part.key ? "step" : undefined,
      }),
    }),
    step: slot<{ value: string }, { state: StepperStepState; index: number; reachable: boolean; interactive: boolean }>({
      props: { value: "string" },
      role: (state) => (state.interactive ? "button" : "none"),
      roles: ["button", "none"],
      focus: (state) => (state.interactive ? "roving" : { none: "A read-only progress strip takes no focus." }),
      keys: (state) => (state.orientation === "vertical" ? ["ArrowUp", "ArrowDown", "Home", "End"] : ["ArrowLeft", "ArrowRight", "Home", "End"]),
      state: (state, part) => ({
        state: part.api.stateOf(state, part.key),
        index: indexOf(state, part.key),
        reachable: part.api.reachable(state, part.key),
        interactive: state.interactive,
      }),
      attrs: (state, part) => ({
        type: state.interactive ? "button" : undefined,
        tabindex: state.interactive ? part.api.roving.tabIndex(state, part) : undefined,
        "aria-current": state.interactive && state.value === part.key ? "step" : undefined,
        "aria-disabled": state.interactive && !part.api.reachable(state, part.key) ? "true" : undefined,
        "data-state": part.api.stateOf(state, part.key),
        "data-reachable": part.api.reachable(state, part.key) ? "" : undefined,
      }),
      press: ({ api, key }, event) => void api.goTo(key, event),
      on: {
        keydown: (event, { el, api, store }) => {
          if (el && store.get().interactive) api.roving.keydown(event as KeyboardEvent, el)
        },
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
    indicator: slot<{ value: string }, { state: StepperStepState; index: number }>({
      props: { value: { kind: "string", from: "item" } },
      state: (state, part) => ({ state: part.api.stateOf(state, part.key), index: indexOf(state, part.key) }),
      attrs: (state, part) => ({ "aria-hidden": "true", "data-state": part.api.stateOf(state, part.key) }),
    }),
    title: slot({}),
    description: slot({}),
    connector: slot<{ value: string }, { filled: boolean }>({
      props: { value: { kind: "string", from: "item" } },
      present: (state, part) => indexOf(state, part.key) < state.steps.length - 1,
      state: (state, part) => {
        const next = state.steps[indexOf(state, part.key) + 1]
        return { filled: !!next && ["complete", "current"].includes(part.api.stateOf(state, next.value)) }
      },
      attrs: (state, part) => {
        const next = state.steps[indexOf(state, part.key) + 1]
        const filled = !!next && ["complete", "current"].includes(part.api.stateOf(state, next.value))
        return { "aria-hidden": "true", "data-filled": filled ? "" : undefined, "data-orientation": state.orientation }
      },
    }),
    panel: slot<{ value: string }, { direction: "forward" | "backward" }>({
      props: { value: "string" },
      present: (state, part) => state.value === part.key,
      state: (state) => ({ direction: state.direction }),
      attrs: (state) => ({ "data-direction": state.direction, "data-orientation": state.orientation }),
    }),
  }),
  agent: { actions: ["goTo", "next", "previous"], closed: true, items: (api) => api.items() },
})

export { stepper, type StepperOptions, type StepperStep, type StepperStepState, type StepperSummary }
