import { announce, definePrimitive } from "@ui-sdk/core"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

type ReasoningOptions = {
  streaming?: boolean
  duration?: number
}

type ReasoningState = {
  streaming: boolean
  duration: number | undefined
  measured: number | undefined
  content: string
}

const now = () => (typeof performance === "undefined" ? Date.now() : performance.now())

const secondsOf = (state: Pick<ReasoningState, "duration" | "measured">) => {
  const seconds = state.duration ?? state.measured
  return seconds === undefined ? undefined : Math.max(1, Math.round(seconds))
}

const reasoning = definePrimitive({
  name: "reasoning",
  options: { streaming: "boolean", duration: "number" },
  state: (options: ReasoningOptions): ReasoningState => ({
    streaming: options.streaming ?? false,
    duration: options.duration,
    measured: undefined,
    content: "",
  }),
  sync: (options) => ({ streaming: options.streaming ?? false, duration: options.duration }),
  controlled: ["content"],
  api: (context) => {
    let started = context.options().streaming ? now() : undefined
    let streaming = Boolean(context.options().streaming)
    context.onOptions((options) => {
      const next = Boolean(options.streaming)
      if (next === streaming) return
      streaming = next
      if (next) {
        started = now()
        context.store.set({ measured: undefined })
        return
      }
      const measured = started === undefined ? undefined : (now() - started) / 1000
      started = undefined
      context.store.set({ measured })
      const seconds = secondsOf({ duration: options.duration, measured })
      announce(seconds === undefined ? "Finished thinking" : `Thought for ${seconds} second${seconds === 1 ? "" : "s"}`)
    })
    return {
      seconds: (state: ReasoningState) => secondsOf(state),
    }
  },
  slots: (slot) => ({
    root: slot<object, { streaming: boolean; seconds: number | undefined }>({
      state: (state, part) => ({ streaming: state.streaming, seconds: part.api.seconds(state) }),
      attrs: (state) => ({ "data-streaming": state.streaming ? "" : undefined }),
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
    label: slot<object, { streaming: boolean; seconds: number | undefined }>({
      state: (state, part) => ({ streaming: state.streaming, seconds: part.api.seconds(state) }),
      attrs: (state) => ({ "data-streaming": state.streaming ? "" : undefined }),
    }),
  }),
  agent: { actions: [] },
})

export { reasoning, type ReasoningOptions, type ReasoningState }
