import { animateOut, css, definePrimitive, dispatch } from "@ui-sdk/core"

import { enter } from "@workspace/ui/components/voxshield/core/message-scroller-core"

type AttachmentStatus = "idle" | "uploading" | "processing" | "error" | "done"

type AttachmentRemoveReason = "remove-press" | "imperative"

type AttachmentOptions = {
  status?: AttachmentStatus
  progress?: number
  size?: "default" | "sm" | "xs"
  orientation?: "horizontal" | "vertical"
  value?: string
  onRemove?: (value: string | undefined, details: { reason: AttachmentRemoveReason; event?: Event; cancel(): void }) => void
}

type AttachmentState = {
  status: AttachmentStatus
  progress: number
  size: "default" | "sm" | "xs"
  orientation: "horizontal" | "vertical"
  removing: boolean
}

const focusable = "button:not([disabled]), a[href], input, [tabindex]:not([tabindex='-1'])"

const attachment = definePrimitive({
  name: "attachment",
  options: {
    status: "string",
    progress: "number",
    size: "string",
    orientation: "string",
    value: "string",
    onRemove: "callback",
  },
  state: (options: AttachmentOptions): AttachmentState => ({
    status: options.status ?? "done",
    progress: options.progress ?? 0,
    size: options.size ?? "default",
    orientation: options.orientation ?? "horizontal",
    removing: false,
  }),
  sync: (options) => ({
    status: options.status ?? "done",
    progress: options.progress ?? 0,
    size: options.size ?? "default",
    orientation: options.orientation ?? "horizontal",
  }),
  controlled: ["status", "progress", "removing"],
  api: (context) => {
    let stop: (() => void) | undefined
    context.onDestroy(() => stop?.())

    const recoverFocus = (el: HTMLElement) => {
      if (!el.contains(document.activeElement)) return
      const group = el.closest("[data-slot='attachment-group']")
      const all = group ? Array.from(group.querySelectorAll<HTMLElement>("[data-slot='attachment']:not([data-removing])")) : []
      const at = all.indexOf(el)
      const next = all.slice(at + 1).find((other) => other !== el) ?? all.slice(0, Math.max(at, 0)).reverse()[0]
      const target = next?.querySelector<HTMLElement>(focusable)
      if (target) target.focus()
      else (document.activeElement as HTMLElement | null)?.blur()
    }

    return {
      remove(event?: Event) {
        if (context.store.get().removing) return
        const finish = () => {
          const canceled = dispatch(context, "onRemove", context.options().value, {
            reason: event ? "remove-press" : "imperative",
            event,
          })
          if (canceled) context.store.set({ removing: false })
        }
        const el = context.element("root")
        context.store.set({ removing: true })
        if (!el) return finish()
        recoverFocus(el)
        stop?.()
        stop = animateOut(el, finish)
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, AttachmentState>({
      role: "group",
      state: (state) => ({ ...state }),
      attrs: (state, part) => ({
        "aria-labelledby": `${part.id}-title`,
        "aria-describedby": `${part.id}-description`,
        "aria-busy": state.status === "uploading" || state.status === "processing" ? "true" : undefined,
        "data-status": state.status,
        "data-size": state.size,
        "data-orientation": state.orientation,
        "data-removing": state.removing ? "" : undefined,
        style: css({ "--attachment-progress": String(Math.min(100, Math.max(0, state.progress)) / 100) }),
      }),
      bind: (el) => {
        enter(el)
        const measure = () => {
          el.style.setProperty("--attachment-width", `${el.offsetWidth}px`)
          el.style.setProperty("--attachment-height", `${el.offsetHeight}px`)
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(el)
        return () => {
          observer.disconnect()
        }
      },
    }),
    media: slot<{ variant?: "icon" | "image" }>({
      props: { variant: "string" },
      attrs: (_state, part) => ({ "data-variant": part.props.variant ?? "icon" }),
    }),
    content: slot({}),
    title: slot({
      attrs: (_state, part) => ({ id: `${part.id}-title` }),
    }),
    description: slot({
      attrs: (_state, part) => ({ id: `${part.id}-description` }),
    }),
    progress: slot({
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    actions: slot({
      on: {
        click: (event, { api }) => {
          if ((event.target as HTMLElement | null)?.closest("[data-action='remove']")) api.remove(event)
        },
      },
    }),
    trigger: slot({
      attrs: () => ({ type: "button" }),
    }),
  }),
  agent: { actions: ["remove"] },
})

const attachmentGroup = definePrimitive({
  name: "attachment-group",
  state: () => ({}),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot({}),
  }),
  agent: { actions: [] },
})

export { attachment, attachmentGroup, type AttachmentOptions, type AttachmentStatus }
