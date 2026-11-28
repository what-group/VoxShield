import { announce, createChange, definePrimitive, type ChangeDetails } from "@ui-sdk/core"
import type { AgentAction } from "@ui-sdk/core/agent"
import { elementOf } from "@ui-sdk/core/observe"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

type ApprovalStatus = "pending" | "approved" | "denied"
type ApprovalRisk = "low" | "medium" | "high"
type ApprovalReason = "approve-press" | "deny-press" | "imperative"

const risks: ApprovalRisk[] = ["low", "medium", "high"]
const riskOf = (risk: unknown): ApprovalRisk => (risks.includes(risk as ApprovalRisk) ? (risk as ApprovalRisk) : "medium")
const statusOf = (status: unknown): ApprovalStatus => (status === "approved" || status === "denied" ? status : "pending")

type ApprovalOptions = {
  status?: ApprovalStatus
  defaultStatus?: ApprovalStatus
  onStatusChange?: (status: ApprovalStatus, details: ChangeDetails<ApprovalReason>) => void
  risk?: ApprovalRisk
  onApprove?: (details: { always: boolean }) => void
  onDeny?: (reason: string | undefined) => void
  askReason?: boolean
  resolvedAt?: number
}

type ApprovalState = {
  status: ApprovalStatus
  risk: ApprovalRisk
  stage: "ask" | "reason"
  always: boolean
  reason: string
  askReason: boolean
  resolvedAt: number | undefined
  content: string
}

const approval = definePrimitive({
  name: "approval",
  options: {
    status: "string",
    defaultStatus: "string",
    onStatusChange: "callback",
    risk: "string",
    onApprove: "callback",
    onDeny: "callback",
    askReason: "boolean",
    resolvedAt: "number",
  },
  state: (options: ApprovalOptions): ApprovalState => ({
    status: statusOf(options.status ?? options.defaultStatus),
    risk: riskOf(options.risk),
    stage: "ask",
    always: false,
    reason: "",
    askReason: options.askReason ?? false,
    resolvedAt: options.resolvedAt,
    content: "",
  }),
  sync: (options) => ({
    risk: riskOf(options.risk),
    askReason: options.askReason ?? false,
    ...(options.status === undefined ? {} : { status: statusOf(options.status) }),
    ...(options.resolvedAt === undefined ? {} : { resolvedAt: options.resolvedAt }),
  }),
  controlled: ["status", "risk", "content"],
  api: (context) => {
    const change = createChange(context)
    const settle = (status: ApprovalStatus, reason: ApprovalReason, event?: Event) => {
      if (context.store.get().status !== "pending") return false
      if (!change("status", status, { reason, event })) return false
      if (context.options().resolvedAt === undefined) context.store.set({ resolvedAt: Date.now() })
      context.store.set({ stage: "ask" })
      return true
    }
    const deny = (reason?: string, event?: Event) => {
      const given = (reason ?? context.store.get().reason).trim() || undefined
      if (settle("denied", "deny-press", event)) context.options().onDeny?.(given)
    }
    return {
      approve(event?: Event) {
        const { always } = context.store.get()
        if (settle("approved", "approve-press", event)) context.options().onApprove?.({ always })
      },
      deny,
      pressDeny(event?: Event) {
        const { askReason, stage } = context.store.get()
        if (askReason && stage === "ask") context.store.set({ stage: "reason" })
        else deny(undefined, event)
      },
      back() {
        context.store.set({ stage: "ask", reason: "" })
      },
      setAlways(always: boolean) {
        context.store.set({ always })
      },
      setReason(reason: string) {
        context.store.set({ reason })
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { status: ApprovalStatus; risk: ApprovalRisk; stage: "ask" | "reason" }>({
      state: (state) => ({ status: state.status, risk: state.risk, stage: state.stage }),
      attrs: (state, part) => ({
        role: "group",
        "data-status": state.status,
        "data-risk": state.risk,
        "data-stage": state.stage,
        "data-resolved": state.status === "pending" ? undefined : "",
        "aria-labelledby": `${part.id}-title`,
        "aria-describedby": `${part.id}-description`,
      }),
      bind: (el, part) => {
        const stopContent = bindAgentContent(el, (content) => part.store.set({ content }))
        let was = part.store.get().status
        const stop = part.store.subscribe(() => {
          const { status } = part.store.get()
          if (status === was) return
          was = status
          if (status !== "pending") announce(status === "approved" ? "Approved" : "Denied")
        })
        return () => {
          stopContent()
          stop()
        }
      },
    }),
    icon: slot({ attrs: () => ({ "aria-hidden": "true" }) }),
    title: slot({ attrs: (_state, part) => ({ id: `${part.id}-title` }) }),
    description: slot({ attrs: (_state, part) => ({ id: `${part.id}-description` }) }),
    target: slot({}),
    risk: slot<object, { risk: ApprovalRisk }>({
      state: (state) => ({ risk: state.risk }),
      attrs: (state) => ({ "data-risk": state.risk }),
    }),
    details: slot({}),
    body: slot<object, { status: ApprovalStatus }>({
      state: (state) => ({ status: state.status }),
      attrs: (state) => ({
        "data-resolved": state.status === "pending" ? undefined : "",
        inert: state.status === "pending" ? undefined : "",
        "aria-hidden": state.status === "pending" ? undefined : "true",
      }),
    }),
    actions: slot<object, { stage: "ask" | "reason"; risk: ApprovalRisk; always: boolean; reason: string; status: ApprovalStatus }>({
      state: (state) => ({ stage: state.stage, risk: state.risk, always: state.always, reason: state.reason, status: state.status }),
      attrs: (state) => ({ "data-stage": state.stage }),
    }),
    summary: slot<object, { status: ApprovalStatus; resolvedAt: number | undefined }>({
      present: (state) => state.status !== "pending",
      state: (state) => ({ status: state.status, resolvedAt: state.resolvedAt }),
      attrs: (state) => ({ "data-status": state.status }),
    }),
  }),
  agent: { actions: [] },
})

type Allow = (step: AgentAction, context: { signal: AbortSignal }) => boolean | Promise<boolean>

type ApprovalRequest = {
  id: string
  step: AgentAction
  title: string
  description?: string
  target: string
  risk: ApprovalRisk
  status: ApprovalStatus
  reason?: string
  createdAt: number
  resolvedAt?: number
  approve: (options?: { always?: boolean }) => void
  deny: (reason?: string) => void
}

type ApprovalsOptions = {
  needs?: (step: AgentAction) => boolean
  describe?: (step: AgentAction) => Partial<Pick<ApprovalRequest, "title" | "description" | "target" | "risk">>
  keep?: number
}

const quote = (value: unknown) => `“${String(value)}”`

function describeTarget(step: AgentAction): string {
  const name = step.label ?? step.component
  const [first] = step.args
  if (step.action === "press") return `Press ${quote(first ?? name)}`
  if (step.action === "setValue") return first === undefined ? `Clear ${name}` : `Set ${name} to ${quote(Array.isArray(first) ? first.join(", ") : first)}`
  if (step.action === "setOpen") return `${first === false ? "Close" : "Open"} ${name}`
  if (step.action === "setChecked") return `${first === false ? "Uncheck" : "Check"} ${name}`
  const verb = step.action.replace(/([A-Z])/g, " $1").toLowerCase()
  return `${verb.charAt(0).toUpperCase()}${verb.slice(1)} ${name}`
}

function targetsApproval(step: AgentAction) {
  try {
    return !!elementOf(step.ref)?.closest('[data-slot="approval"]')
  } catch {
    return false
  }
}

function createApprovals(options: ApprovalsOptions = {}) {
  const { needs = (step) => step.confirm !== undefined, describe, keep = 20 } = options
  const listeners = new Set<() => void>()
  const always = new Set<string>()
  const answers = new Map<string, (yes: boolean) => void>()
  let all: ApprovalRequest[] = []
  let waiting: ApprovalRequest[] = []
  let next = 1

  const keyOf = (step: AgentAction) => [step.component, step.label ?? step.ref, step.action, step.confirm ?? ""].join("\u0000")

  const emit = () => {
    waiting = all.filter((request) => request.status === "pending")
    listeners.forEach((listener) => listener())
  }

  const resolve = (id: string, status: Exclude<ApprovalStatus, "pending">, extra: { reason?: string; always?: boolean } = {}) => {
    const at = all.findIndex((request) => request.id === id)
    const request = all[at]
    if (!request || request.status !== "pending") return
    if (status === "approved" && extra.always) always.add(keyOf(request.step))
    all = all.slice()
    all[at] = { ...request, status, reason: extra.reason, resolvedAt: Date.now() }
    const answered = all.filter((item) => item.status !== "pending")
    if (answered.length > keep) {
      const drop = new Set(answered.slice(0, answered.length - keep).map((item) => item.id))
      all = all.filter((item) => !drop.has(item.id))
    }
    const answer = answers.get(id)
    answers.delete(id)
    emit()
    answer?.(status === "approved")
  }

  const allow: Allow = (step, { signal }) => {
    if (targetsApproval(step)) return false
    if (!needs(step)) return true
    if (always.has(keyOf(step))) return true
    if (signal.aborted) return false
    const id = `approval-${next++}`
    const own = describe?.(step) ?? {}
    const target = own.target ?? describeTarget(step)
    const request: ApprovalRequest = {
      id,
      step,
      title: own.title ?? step.confirm ?? target,
      description: own.description,
      target,
      risk: own.risk ?? (step.confirm !== undefined ? "high" : step.action === "press" ? "medium" : "low"),
      status: "pending",
      createdAt: Date.now(),
      approve: (answer) => resolve(id, "approved", { always: answer?.always }),
      deny: (reason) => resolve(id, "denied", { reason: reason?.trim() || undefined }),
    }
    return new Promise<boolean>((done) => {
      answers.set(id, done)
      signal.addEventListener("abort", () => resolve(id, "denied", { reason: "Cancelled" }), { once: true })
      all = [...all, request]
      emit()
    })
  }

  return {
    allow,
    pending: () => waiting,
    requests: () => all,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
    approve: (id: string, answer?: { always?: boolean }) => resolve(id, "approved", { always: answer?.always }),
    deny: (id: string, reason?: string) => resolve(id, "denied", { reason: reason?.trim() || undefined }),
    reset() {
      always.clear()
      all = all.filter((request) => request.status === "pending")
      emit()
    },
  }
}

type Approvals = ReturnType<typeof createApprovals>

export {
  approval,
  createApprovals,
  describeTarget,
  type Allow,
  type ApprovalOptions,
  type ApprovalRequest,
  type ApprovalRisk,
  type Approvals,
  type ApprovalsOptions,
  type ApprovalStatus,
}
