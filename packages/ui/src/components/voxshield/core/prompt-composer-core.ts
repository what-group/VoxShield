import { announce, definePrimitive, isComposing } from "@ui-sdk/core"

type PromptComposerStatus = "ready" | "submitted" | "streaming" | "error"

type PromptComposerSubmitOn = "enter" | "mod+enter"

type PromptComposerOptions = {
  status?: PromptComposerStatus
  submitOn?: PromptComposerSubmitOn
  empty?: boolean
  disabled?: boolean
  onSubmit?: (details: { event?: Event }) => void
  onStop?: (details: { event?: Event }) => void
}

type PromptComposerState = {
  status: PromptComposerStatus
  empty: boolean
  disabled: boolean
}

const statusOf = (status: string | undefined): PromptComposerStatus =>
  status === "submitted" || status === "streaming" || status === "error" ? status : "ready"

const menuKeys = new WeakSet<Event>()
const listOpen = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.hasAttribute("data-open") || target.getAttribute("aria-expanded") === "true")

const busy = (status: PromptComposerStatus) => status === "submitted" || status === "streaming"

const isApple = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)

const promptComposer = definePrimitive({
  name: "prompt-composer",
  options: {
    status: "string",
    submitOn: "string",
    empty: "boolean",
    disabled: "boolean",
    onSubmit: "callback",
    onStop: "callback",
  },
  state: (options: PromptComposerOptions): PromptComposerState => ({
    status: statusOf(options.status),
    empty: options.empty ?? true,
    disabled: options.disabled ?? false,
  }),
  sync: (options) => ({
    status: statusOf(options.status),
    empty: options.empty ?? true,
    disabled: options.disabled ?? false,
  }),
  controlled: ["status", "empty"],
  api: (context) => {
    const canSubmit = () => {
      const { status, empty, disabled } = context.store.get()
      return !disabled && !empty && !busy(status)
    }
    return {
      submit(event?: Event) {
        if (!canSubmit()) return false
        context.options().onSubmit?.({ event })
        return true
      },
      stop(event?: Event) {
        const { status, disabled } = context.store.get()
        if (disabled || !busy(status)) return false
        context.options().onStop?.({ event })
        return true
      },
      internal: {
        keydown(event: KeyboardEvent, submit: (event?: Event) => boolean) {
          if (event.key !== "Enter" || event.defaultPrevented || menuKeys.has(event)) return
          if (isComposing(event) || event.keyCode === 229) return
          if (!(event.target instanceof HTMLTextAreaElement)) return
          const mod = isApple() ? event.metaKey : event.ctrlKey
          const submitOn = context.options().submitOn === "mod+enter" ? "mod+enter" : "enter"
          const sends = mod ? !event.shiftKey : submitOn === "enter" && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey
          if (!sends) return
          event.preventDefault()
          submit(event)
        },
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, PromptComposerState>({
      role: "group",
      state: (state) => ({ ...state }),
      attrs: (state) => ({
        "data-status": state.status,
        "data-empty": state.empty ? "" : undefined,
        "data-disabled": state.disabled ? "" : undefined,
        "aria-busy": busy(state.status) ? "true" : undefined,
      }),
      on: { keydown: (event, { api }) => api.internal.keydown(event as KeyboardEvent, api.submit) },
      bind: (el) => {
        const noteMenuKey = (event: KeyboardEvent) => {
          if (event.key === "Enter" && listOpen(event.target)) menuKeys.add(event)
        }
        el.addEventListener("keydown", noteMenuKey, true)
        let was = el.getAttribute("data-status")
        const observer = new MutationObserver(() => {
          const now = el.getAttribute("data-status")
          if (now === was) return
          const before = was
          was = now
          if (now === "streaming" && before !== "streaming") announce(el.getAttribute("data-announce-streaming") ?? "Replying", { priority: "polite" })
          if (now === "error") announce(el.getAttribute("data-announce-error") ?? "The reply failed", { priority: "assertive" })
        })
        observer.observe(el, { attributes: true, attributeFilter: ["data-status"] })
        return () => {
          observer.disconnect()
          el.removeEventListener("keydown", noteMenuKey, true)
        }
      },
    }),
    attachments: slot({}),
    toolbar: slot({}),
    drop: slot({
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    count: slot<{ near?: boolean; over?: boolean }>({
      props: { near: "boolean", over: "boolean" },
      attrs: (_state, part) => ({
        "data-near": part.props.near ? "" : undefined,
        "data-over": part.props.over ? "" : undefined,
        "aria-live": part.props.near || part.props.over ? "polite" : undefined,
      }),
    }),
  }),
  agent: { actions: ["submit", "stop"] },
})

export { promptComposer, type PromptComposerOptions, type PromptComposerStatus, type PromptComposerSubmitOn }
