import { announce, type ChangeDetails, createChange, definePrimitive } from "@ui-sdk/core"

type FormStatus = "idle" | "submitting" | "success" | "error"

type FormResult = { errors?: Record<string, string>; message?: string } | void | undefined

type FormStatusReason = "submit" | "resolve" | "reject" | "edit" | "reset"

type FormOptions = {
  submit?: (data: FormData, details: { event?: Event }) => FormResult | Promise<FormResult>
  onStatusChange?: (status: FormStatus, details: ChangeDetails<FormStatusReason>) => void
  resetOnSuccess?: boolean
}

type FormState = {
  status: FormStatus
  message: string
}

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

const isControl = (el: unknown): el is Control =>
  el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement

const form = definePrimitive({
  name: "form",
  options: { submit: "action", onStatusChange: "callback", resetOnSuccess: "boolean" },
  state: (_options: FormOptions): FormState => ({ status: "idle", message: "" }),
  controlled: ["status", "message"],
  api: (context) => {
    const change = createChange(context)
    let root: HTMLFormElement | null = null
    let resetting = false
    let run = 0

    const controls = () => (root ? [...root.elements].filter(isControl) : [])
    const clearErrors = () => controls().forEach((control) => control.validity.customError && control.setCustomValidity(""))
    const setStatus = (status: FormStatus, reason: FormStatusReason, message: string, event?: Event) => {
      context.store.set({ message })
      change("status", status, { reason, event })
    }

    return {
      attach(el: HTMLFormElement) {
        root = el
        const edit = (event: Event) => {
          const target = event.target
          if (isControl(target) && target.validity.customError) target.setCustomValidity("")
          const { status } = context.store.get()
          if (status === "success" || status === "error") setStatus("idle", "edit", "", event)
        }
        el.addEventListener("input", edit, true)
        el.addEventListener("change", edit, true)
        return () => {
          el.removeEventListener("input", edit, true)
          el.removeEventListener("change", edit, true)
          root = null
        }
      },
      submit() {
        root?.requestSubmit()
      },
      reset() {
        root?.reset()
      },
      async handle(event: SubmitEvent) {
        const { submit, resetOnSuccess } = context.options()
        if (!submit || !root) return
        event.preventDefault()
        if (context.store.get().status === "submitting") return
        const el = root
        const mine = ++run
        clearErrors()
        setStatus("submitting", "submit", "", event)
        let result: FormResult
        try {
          result = await submit(new FormData(el, event.submitter), { event })
        } catch (error) {
          if (mine !== run) return
          const message = error instanceof Error ? error.message : String(error ?? "")
          setStatus("error", "reject", message)
          if (message) announce(message, { priority: "assertive" })
          return
        }
        if (mine !== run) return
        const errors = Object.entries(result?.errors ?? {}).filter(([, text]) => text)
        if (errors.length) {
          for (const [name, text] of errors) {
            const named = el.elements.namedItem(name)
            const target = named instanceof RadioNodeList ? named[0] : named
            if (isControl(target)) target.setCustomValidity(text)
          }
          setStatus("error", "reject", result?.message ?? "")
          el.reportValidity()
          return
        }
        setStatus("success", "resolve", result?.message ?? "")
        if (result?.message) announce(result.message)
        if (resetOnSuccess) {
          resetting = true
          el.reset()
          resetting = false
        }
      },
      onReset(event: Event) {
        clearErrors()
        run++
        if (resetting) return
        if (context.store.get().status !== "idle") setStatus("idle", "reset", "", event)
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { status: FormStatus }>({
      state: (state) => ({ status: state.status }),
      attrs: (state) => ({
        "data-status": state.status,
        "aria-busy": state.status === "submitting" ? "true" : undefined,
      }),
      on: {
        submit: (event, { api }) => void api.handle(event as SubmitEvent),
        reset: (event, { api }) => api.onReset(event),
      },
      bind: (el, part) => (el instanceof HTMLFormElement ? part.api.attach(el) : undefined),
    }),
    submit: slot<object, { status: FormStatus }>({
      role: "button",
      focus: "native",
      press: { none: "A submit button submits its form natively; the form's submit handler does the work." },
      state: (state) => ({ status: state.status }),
      attrs: (state) => ({
        type: "submit",
        "data-status": state.status,
        "aria-disabled": state.status === "submitting" ? "true" : undefined,
      }),
      on: {
        click: (event, { store }) => {
          if (store.get().status === "submitting") event.preventDefault()
        },
      },
    }),
    status: slot<object, { status: FormStatus; message: string }>({
      role: (state) => (state.status === "error" ? "alert" : "status"),
      roles: ["alert", "status"],
      present: (state) => state.message !== "",
      state: (state) => ({ status: state.status, message: state.message }),
      attrs: (state) => ({ "data-status": state.status }),
    }),
  }),
  agent: { actions: ["submit", "reset"] },
})

export { form, type FormOptions, type FormResult, type FormStatus }
