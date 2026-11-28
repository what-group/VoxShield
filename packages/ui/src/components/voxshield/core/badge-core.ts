import { css, definePrimitive } from "@ui-sdk/core"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

function countText(count: number, max?: number) {
  return max !== undefined && count > max ? `${max}+` : String(count)
}

type BadgeOptions = {
  count?: number
  max?: number
  dot?: boolean
  text?: string
}

type BadgeState = {
  value: string
  count: number | undefined
  max: number | undefined
  dot: boolean
  countText: string
  changes: number
}

const said = (options: BadgeOptions) =>
  options.count === undefined ? (options.text ?? "") : countText(options.count, options.max)

const fromOptions = (options: BadgeOptions) => ({
  value: said(options),
  count: options.count,
  max: options.max,
  dot: options.dot ?? false,
  countText: options.count === undefined ? "" : countText(options.count, options.max),
})

const badge = definePrimitive({
  name: "badge",
  options: { count: "number", max: "number", dot: "boolean", text: "string" },
  state: (options: BadgeOptions): BadgeState => ({ ...fromOptions(options), changes: 0 }),
  sync: (options) => {
    const next = fromOptions(options)
    return { count: next.count, max: next.max, dot: next.dot, countText: next.countText }
  },
  controlled: ["value", "count", "max"],
  api: (context) => {
    let last = said(context.options())
    context.onOptions((options) => {
      const now = said(options)
      if (now === last) return
      last = now
      context.store.set({ changes: context.store.get().changes + 1 })
    })
    return {}
  },
  slots: (slot) => ({
    root: slot<object, { count: number | undefined; countText: string; dot: boolean; changes: number }>({
      state: (state) => ({ count: state.count, countText: state.countText, dot: state.dot, changes: state.changes }),
      attrs: (state) => ({
        "data-dot": state.dot ? "" : undefined,
        "data-count": state.count === undefined ? undefined : String(state.count),
        "data-overflow": state.count !== undefined && state.max !== undefined && state.count > state.max ? "" : undefined,
      }),
      bind: (el, part) => bindAgentContent(el, (value) => part.store.set({ value })),
    }),
    dot: slot<object, { changes: number }>({
      present: (state) => state.dot,
      state: (state) => ({ changes: state.changes }),
      attrs: (state) => ({
        "aria-hidden": "true",
        "data-pulse": state.changes === 0 ? undefined : state.changes % 2 ? "odd" : "even",
      }),
    }),
  }),
  agent: { actions: [] },
})

type RollOptions = {
  text?: string
}

const placesOf = (text: string) => text.split("").map((_, index, all) => String(all.length - index))

const roll = definePrimitive({
  name: "roll",
  options: { text: "string" },
  state: (options: RollOptions) => ({ text: options.text ?? "" }),
  sync: (options) => ({ text: options.text ?? "" }),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<object, { text: string; places: string[] }>({
      state: (state) => ({ text: state.text, places: placesOf(state.text) }),
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    digit: slot<{ value: string }, { char: string; digit: number | undefined }>({
      props: { value: "string" },
      state: (state, part) => {
        const char = state.text.charAt(state.text.length - Number(part.key)) || ""
        return { char, digit: /\d/.test(char) ? Number(char) : undefined }
      },
      attrs: (state, part) => {
        const char = state.text.charAt(state.text.length - Number(part.key)) || ""
        const digit = /\d/.test(char)
        return {
          "data-digit": digit ? "" : undefined,
          style: digit ? css({ "--d": Number(char) }) : undefined,
        }
      },
    }),
  }),
  agent: { actions: [] },
})

export { badge, countText, roll, type BadgeOptions, type RollOptions }
