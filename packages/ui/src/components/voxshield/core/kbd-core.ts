import { definePrimitive } from "@ui-sdk/core"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

const isApple = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)

const named: Record<string, { label: string | ((apple: boolean) => string); test?: (event: KeyboardEvent) => boolean }> = {
  mod: { label: (apple) => (apple ? "⌘" : "Ctrl"), test: (event) => (isApple() ? event.metaKey : event.ctrlKey) },
  meta: { label: "⌘", test: (event) => event.metaKey },
  cmd: { label: "⌘", test: (event) => event.metaKey },
  ctrl: { label: (apple) => (apple ? "⌃" : "Ctrl"), test: (event) => event.ctrlKey },
  shift: { label: "⇧", test: (event) => event.shiftKey },
  alt: { label: (apple) => (apple ? "⌥" : "Alt"), test: (event) => event.altKey },
  option: { label: "⌥", test: (event) => event.altKey },
  enter: { label: "↵" },
  escape: { label: "Esc" },
  esc: { label: "Esc" },
  backspace: { label: "⌫" },
  tab: { label: "⇥" },
  space: { label: "Space" },
  up: { label: "↑" },
  down: { label: "↓" },
  left: { label: "←" },
  right: { label: "→" },
}

const eventKey: Record<string, string> = {
  enter: "enter",
  escape: "escape",
  esc: "escape",
  backspace: "backspace",
  tab: "tab",
  space: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
}

function keyLabel(key: string, apple = isApple()) {
  const entry = named[key.toLowerCase()]
  if (!entry) return key.length === 1 ? key.toUpperCase() : key
  return typeof entry.label === "function" ? entry.label(apple) : entry.label
}

type KbdOptions = {
  pressed?: boolean
}

const kbd = definePrimitive({
  name: "kbd",
  options: { pressed: "boolean" },
  state: (options: KbdOptions) => ({ pressed: options.pressed ?? false, content: "" }),
  sync: (options) => ({ pressed: options.pressed ?? false }),
  controlled: ["pressed", "content"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<object, { pressed: boolean }>({
      state: (state) => ({ pressed: state.pressed }),
      attrs: (state) => ({ "data-pressed": state.pressed ? "" : undefined }),
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
  }),
  agent: { actions: [] },
})

type KbdComboOptions = {
  keys?: string[]
  pressed?: boolean
  listen?: boolean
}

type KbdComboState = {
  content: string
  keys: string[]
  pressed: boolean
  held: string[]
  apple: boolean
}

const kbdCombo = definePrimitive({
  name: "kbd-combo",
  options: { keys: "list", pressed: "boolean", listen: "boolean" },
  state: (options: KbdComboOptions): KbdComboState => ({
    content: "",
    keys: options.keys ?? [],
    pressed: options.pressed ?? false,
    held: [],
    apple: false,
  }),
  sync: (options) => ({ keys: options.keys ?? [], pressed: options.pressed ?? false }),
  controlled: ["keys", "pressed", "held", "content"],
  api: (context) => {
    const down = new Set<string>()
    const setHeld = (held: string[]) => {
      const now = context.store.get().held
      if (held.length !== now.length || held.some((name, index) => name !== now[index])) context.store.set({ held })
    }
    const read = (event: KeyboardEvent | null) =>
      setHeld(
        context.store.get().keys.filter((key) => {
          const name = key.toLowerCase()
          const modifier = named[name]?.test
          return event && modifier ? modifier(event) : down.has(eventKey[name] ?? name)
        }),
      )
    return {
      watch() {
        context.store.set({ apple: isApple() })
        const onDown = (event: KeyboardEvent) => {
          if (!context.options().listen) return
          down.add(event.key.toLowerCase())
          read(event)
        }
        const onUp = (event: KeyboardEvent) => {
          if (!context.options().listen) return
          down.delete(event.key.toLowerCase())
          if (event.key === "Meta") down.clear()
          read(event)
        }
        const onBlur = () => {
          down.clear()
          setHeld([])
        }
        window.addEventListener("keydown", onDown)
        window.addEventListener("keyup", onUp)
        window.addEventListener("blur", onBlur)
        return () => {
          window.removeEventListener("keydown", onDown)
          window.removeEventListener("keyup", onUp)
          window.removeEventListener("blur", onBlur)
        }
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { pressed: boolean }>({
      state: (state) => ({ pressed: state.pressed }),
      attrs: (state) => ({
        "data-pressed": state.pressed ? "" : undefined,
        "aria-keyshortcuts": state.keys.length ? state.keys.join("+") : undefined,
      }),
      bind: (el, part) => {
        const stop = part.api.watch()
        const stopContent = bindAgentContent(el, (content) => part.store.set({ content }))
        return () => {
          stopContent()
          stop()
        }
      },
    }),
    key: slot<{ value: string }, { pressed: boolean; label: string }>({
      props: { value: "key" },
      state: (state, part) => ({
        pressed: state.pressed || state.held.includes(part.key),
        label: keyLabel(part.key, state.apple),
      }),
      attrs: (state, part) => ({ "data-pressed": state.pressed || state.held.includes(part.key) ? "" : undefined }),
    }),
  }),
  agent: { actions: [] },
})

export { kbd, kbdCombo, type KbdComboOptions, type KbdOptions, keyLabel }
