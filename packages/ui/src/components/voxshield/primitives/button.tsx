"use client"

import { Button as ButtonPart } from "@ui-sdk/react/button"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/button"

const swap =
  "transition-[opacity,translate,filter] duration-[calc(460ms*var(--vs-speed,1))] ease-spring motion-reduce:transition-none!"

function Spinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className="size-4 animate-spin [animation-duration:calc(700ms*var(--vs-speed,1))] [animation-play-state:paused] group-data-pending/vs-button:[animation-play-state:running] motion-reduce:[animation-duration:calc(1600ms*var(--vs-speed,1))]"
    >
      <circle cx="8" cy="8" r="5.75" opacity="0.28" />
      <path d="M8 2.25A5.75 5.75 0 0 1 13.75 8" />
    </svg>
  )
}

function Button({
  className,
  children,
  pendingIndicator,
  ...props
}: React.ComponentProps<typeof ButtonPart> & {
  pendingIndicator?: React.ReactNode
}) {
  return (
    <ButtonPart
      className={withClass(
        cn(
          "group/vs-button relative",
          "[transition:color_calc(150ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(150ms*var(--vs-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--vs-speed,1))_var(--ease-house),opacity_calc(150ms*var(--vs-speed,1))_var(--ease-house),scale_calc(260ms*var(--vs-speed,1))_var(--ease-pop)]",
          "not-data-disabled:not-data-pending:active:scale-[calc(1-0.04*var(--vs-flourish,1))] not-data-disabled:not-data-pending:active:[transition-duration:calc(150ms*var(--vs-speed,1)),calc(150ms*var(--vs-speed,1)),calc(150ms*var(--vs-speed,1)),calc(150ms*var(--vs-speed,1)),calc(90ms*var(--vs-speed,1))]",
          "not-data-disabled:hover:[--vs-nudge:1] not-data-disabled:data-hovered:[--vs-nudge:1] focus-visible:[--vs-nudge:1]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          <span
            data-slot="button-label"
            className={cn(
              "inline-flex flex-1 items-center [justify-content:inherit] [gap:inherit]",
              swap,
              "group-data-pending/vs-button:-translate-y-[calc(0.5rem+0.5rem*var(--vs-flourish,1))] group-data-pending/vs-button:opacity-0 group-data-pending/vs-button:blur-[calc(3px*var(--vs-flourish,1))]",
              "group-data-pending/vs-button:duration-[calc(240ms*var(--vs-speed,1))] group-data-pending/vs-button:ease-house",
            )}
          >
            {typeof children === "function" ? children(state) : children}
          </span>
          {pendingIndicator !== null && (
            <span aria-hidden data-slot="button-pending" className="pointer-events-none absolute inset-0 overflow-clip">
              <span
                className={cn(
                  "grid size-full place-items-center",
                  swap,
                  "translate-y-[calc(0.5rem+0.5rem*var(--vs-flourish,1))] opacity-0 blur-[calc(3px*var(--vs-flourish,1))] duration-[calc(200ms*var(--vs-speed,1))] ease-house",
                  "group-data-pending/vs-button:translate-y-0 group-data-pending/vs-button:opacity-100 group-data-pending/vs-button:blur-none",
                  "group-data-pending/vs-button:duration-[calc(460ms*var(--vs-speed,1))] group-data-pending/vs-button:ease-spring",
                )}
              >
                {pendingIndicator ?? <Spinner />}
              </span>
            </span>
          )}
        </>
      )}
    </ButtonPart>
  )
}

function ButtonArrow({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="button-arrow"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("overflow-visible", className)}
      {...props}
    >
      <path
        d="M3.5 8h8"
        pathLength={1}
        className="[stroke-dasharray:1] [stroke-dashoffset:calc(1-var(--vs-nudge,0)*var(--vs-flourish,1))] opacity-[calc(var(--vs-nudge,0)*var(--vs-flourish,1))] [transition:stroke-dashoffset_calc(320ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(120ms*var(--vs-speed,1))_var(--ease-house)] motion-reduce:[transition:none]!"
      />
      <path
        d="M8 4.5 11.5 8 8 11.5"
        className="[translate:calc(var(--vs-nudge,0)*var(--vs-flourish,1)*3px-2.5px)_0] [transition:translate_calc(320ms*var(--vs-speed,1))_var(--ease-spring)] motion-reduce:[transition:none]!"
      />
    </svg>
  )
}

export { Button, ButtonArrow }
