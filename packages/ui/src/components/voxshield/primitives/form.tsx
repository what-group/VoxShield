"use client"

import { createParts, type PartProps, usePart } from "@ui-sdk/react/primitive"
import type { StateOf } from "@ui-sdk/core"
import * as React from "react"

import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@workspace/ui/components/voxshield/primitives/field"
import { form } from "@workspace/ui/components/voxshield/core/form-core"
import { cn } from "@workspace/ui/lib/utils"

const { Root: FormRoot } = createParts(form, { root: "form" })

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Form({ className, ...props }: React.ComponentProps<typeof FormRoot>) {
  return (
    <FormRoot
      className={withClass(
        cn(
          "[&_[data-slot=field]]:transition-[opacity,filter] [&_[data-slot=field]]:duration-[calc(320ms*var(--vs-speed,1))] [&_[data-slot=field]]:ease-house",
          "data-[status=submitting]:[&_[data-slot=field]]:opacity-55 data-[status=submitting]:[&_[data-slot=field]]:blur-[calc(0.6px*var(--vs-flourish,1))]",
          "motion-reduce:[&_[data-slot=field]]:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

const label = cn(
  "col-start-1 row-start-1 inline-flex items-center justify-center gap-[inherit]",
  "transition-[opacity,translate,filter] duration-[calc(420ms*var(--vs-speed,1))] ease-spring",
  "motion-reduce:transition-none!",
)

const hidden = "pointer-events-none opacity-0 blur-[calc(3px*var(--vs-flourish,1))]"

type FormSubmitProps = Omit<PartProps<"button", StateOf<typeof form, "submit">>, "type"> & {
  pendingLabel?: React.ReactNode
  successLabel?: React.ReactNode
}

function FormSubmit({ className, children, pendingLabel = "Sending", successLabel = "Sent", ...props }: FormSubmitProps) {
  return usePart(
    form,
    "submit",
    {},
    {
      ...props,
      className: withClass(
        cn(
          "group/submit",
          "transition-[scale,background-color,color,box-shadow] duration-[calc(220ms*var(--vs-speed,1))] ease-pop",
          "not-aria-disabled:active:scale-[calc(1-0.04*var(--vs-flourish,1))] not-aria-disabled:active:duration-[calc(90ms*var(--vs-speed,1))] not-aria-disabled:active:ease-house",
          "motion-reduce:transition-none!",
        ),
        className,
      ),
      children: (state: { status: string }) => {
        const content = typeof children === "function" ? (children as (s: typeof state) => React.ReactNode)(state) : children
        const at = state.status === "submitting" ? 1 : state.status === "success" ? 2 : 0
        const place = (index: number) => (index === at ? "" : cn(hidden, index < at ? "-translate-y-[calc(0.75rem*var(--vs-flourish,1))]" : "translate-y-[calc(0.75rem*var(--vs-flourish,1))]"))
        return (
          <span className="grid gap-[inherit]">
            <span data-label="idle" aria-hidden={at !== 0 || undefined} className={cn(label, place(0))}>
              {content}
            </span>
            <span data-label="submitting" aria-hidden={at !== 1 || undefined} className={cn(label, place(1))}>
              <svg viewBox="0 0 16 16" fill="none" className="size-3.5 animate-[spin_calc(800ms*var(--vs-speed,1))_linear_infinite] motion-reduce:animate-none" aria-hidden>
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.75" />
                <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
              {pendingLabel}
            </span>
            <span data-label="success" aria-hidden={at !== 2 || undefined} className={cn(label, place(2))}>
              {}
              <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden>
                <path
                  d="M3.5 8.5 6.5 11.5 12.5 4.5"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  className={cn(
                    "[stroke-dasharray:1] transition-[stroke-dashoffset] duration-[calc(320ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-house",
                    at === 2 ? "[stroke-dashoffset:0] delay-[calc(140ms*var(--vs-speed,1)*var(--vs-flourish,1))]" : "[stroke-dashoffset:1] duration-0",
                    "motion-reduce:transition-none!",
                  )}
                />
              </svg>
              {successLabel}
            </span>
          </span>
        )
      },
    },
    "button",
  )
}

function FormStatus({ className, children, ...props }: PartProps<"p", StateOf<typeof form, "status">>) {
  return usePart(
    form,
    "status",
    {},
    {
      ...props,
      className: withClass(
        cn(
          "overflow-hidden [interpolate-size:allow-keywords]",
          "[transition:height_calc(480ms*var(--vs-speed,1))_var(--ease-house),opacity_calc(380ms*var(--vs-speed,1))_var(--ease-house),translate_calc(700ms*var(--vs-speed,1))_var(--ease-spring),filter_calc(480ms*var(--vs-speed,1))_var(--ease-house)]",
          "starting:h-0 starting:translate-y-[calc(0.75rem*var(--vs-flourish,1))] starting:opacity-0 starting:blur-[calc(4px*var(--vs-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      ),
      children: children ?? ((state) => state.message),
    },
    "p",
  )
}

const FormItem = Field
const FormField = Field
const FormLabel = FieldLabel
const FormControl = FieldControl
const FormDescription = FieldDescription
const FormMessage = FieldError

export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormStatus,
  FormSubmit,
}
export { useFieldControl } from "@workspace/ui/components/voxshield/primitives/field"
