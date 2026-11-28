import { announce, createChange, definePrimitive, type ChangeDetails } from "@ui-sdk/core"

type ToolCallStatus = "pending" | "running" | "approval" | "done" | "error" | "denied"

type ToolCallOpenReason = "trigger-press" | "status-error" | "imperative"

const statuses: ToolCallStatus[] = ["pending", "running", "approval", "done", "error", "denied"]
const statusOf = (status: unknown): ToolCallStatus => (statuses.includes(status as ToolCallStatus) ? (status as ToolCallStatus) : "done")

const statusLabels: Record<ToolCallStatus, string> = {
  pending: "Queued",
  running: "Running",
  approval: "Needs approval",
  done: "Done",
  error: "Failed",
  denied: "Denied",
}

function serialize(value: unknown): string {
  if (value === undefined) return ""
  if (typeof value === "string") return value
  const seen = new WeakSet<object>()
  try {
    return (
      JSON.stringify(
        value,
        (_key, next: unknown) => {
          if (typeof next === "bigint") return `${next}n`
          if (typeof next === "function") return `[function ${next.name || "anonymous"}]`
          if (next instanceof Error) return { name: next.name, message: next.message }
          if (next && typeof next === "object") {
            if (seen.has(next)) return "[circular]"
            seen.add(next)
          }
          return next
        },
        2,
      ) ?? String(value)
    )
  } catch {
    return String(value)
  }
}

function summarize(value: unknown, max = 160): string {
  if (value === undefined || value === null || value === "") return ""
  let line: string
  if (typeof value === "string") line = value
  else {
    try {
      line = JSON.stringify(value, (_k, next: unknown) => (typeof next === "bigint" ? `${next}n` : next)) ?? String(value)
    } catch {
      line = serialize(value)
    }
  }
  line = line.replace(/\s+/g, " ").trim()
  return line.length > max ? `${line.slice(0, max - 1)}…` : line
}

function formatDuration(ms: number | undefined): string {
  if (ms === undefined || !Number.isFinite(ms) || ms < 0) return ""
  if (ms < 1000) return `${Math.round(ms)}ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)}s`
  const minutes = Math.floor(ms / 60_000)
  return `${minutes}m ${Math.round((ms % 60_000) / 1000)}s`
}

type ToolCallOptions = {
  name?: string
  title?: string
  status?: ToolCallStatus
  input?: unknown
  output?: unknown
  error?: string
  duration?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean, details: ChangeDetails<ToolCallOpenReason>) => void
  openOnError?: boolean
}

type ToolCallState = {
  name: string
  title: string
  status: ToolCallStatus
  open: boolean
  input: string
  output: string
  error: string
  duration: string
  openOnError: boolean
}

const fromOptions = (options: ToolCallOptions) => ({
  name: options.name ?? "",
  title: options.title ?? "",
  status: statusOf(options.status),
  input: summarize(options.input),
  output: summarize(options.output),
  error: options.error ?? "",
  duration: formatDuration(options.duration),
  openOnError: options.openOnError !== false,
})

const toolCall = definePrimitive({
  name: "tool-call",
  options: {
    name: "string",
    title: "string",
    status: "string",
    input: "value",
    output: "value",
    error: "string",
    duration: "number",
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
    openOnError: "boolean",
  },
  state: (options: ToolCallOptions): ToolCallState => ({
    ...fromOptions(options),
    open: options.open ?? options.defaultOpen ?? (statusOf(options.status) === "error" && options.openOnError !== false),
  }),
  sync: (options) => ({ ...fromOptions(options), ...(options.open === undefined ? {} : { open: options.open }) }),
  controlled: ["open", "name", "status", "input", "output", "error", "duration"],
  api: (context) => {
    const change = createChange(context)
    return {
      setOpen(open: boolean, event?: Event, reason: ToolCallOpenReason = "imperative") {
        if (context.store.get().open === open) return
        change("open", open, { reason, event })
      },
      toggle(event?: Event) {
        change("open", !context.store.get().open, { reason: "trigger-press", event })
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { status: ToolCallStatus; open: boolean }>({
      state: (state) => ({ status: state.status, open: state.open }),
      attrs: (state, part) => ({
        "data-status": state.status,
        "data-open": state.open ? "" : undefined,
        "aria-labelledby": `${part.id}-title`,
        "aria-busy": state.status === "running" ? "true" : undefined,
      }),
      bind: (_el, part) => {
        let was = part.store.get().status
        return part.store.subscribe(() => {
          const { status, title, name, openOnError } = part.store.get()
          if (status === was) return
          const before = was
          was = status
          if (status === "error" && openOnError) part.api.setOpen(true, undefined, "status-error")
          const ended = (before === "running" || before === "approval") && status !== "running"
          if (ended) announce(`${title || name}: ${statusLabels[status]}`, { priority: status === "error" ? "assertive" : "polite" })
        })
      },
    }),
    icon: slot({ attrs: () => ({ "aria-hidden": "true" }) }),
    title: slot({ attrs: (_state, part) => ({ id: `${part.id}-title` }) }),
    name: slot({ attrs: () => ({ translate: "no" }) }),
    status: slot<object, { status: ToolCallStatus }>({
      state: (state) => ({ status: state.status }),
      attrs: (state) => ({ "data-status": state.status }),
    }),
    duration: slot({}),
    section: slot<{ kind?: string }, { kind: string }>({
      props: { kind: "string" },
      state: (_state, part) => ({ kind: part.props.kind ?? "input" }),
      attrs: (_state, part) => ({ "data-kind": part.props.kind ?? "input" }),
    }),
    caption: slot({}),
  }),
  agent: { actions: [] },
})

export { formatDuration, serialize, statusLabels, summarize, toolCall, type ToolCallOptions, type ToolCallStatus }
