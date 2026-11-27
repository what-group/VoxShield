"use client"

import { OTPInput as OTPInputRoot, OTPInputSlot as OTPInputSlotPart } from "@ui-sdk/react/otp-input"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/otp-input"

const keyframes =
  "@keyframes vs-otp-wave{0%{translate:0 0;scale:1}35%{translate:0 -5px;scale:1.07}100%{translate:0 0;scale:1}}"

function OTPInput({ className, ...props }: React.ComponentProps<typeof OTPInputRoot>) {
  return (
    <>
      <style href="vs-otp-wave" precedence="default">
        {keyframes}
      </style>
      <OTPInputRoot
        className={withClass(
          cn(
            "group/vs-otp isolate [anchor-scope:--vs-otp]",
            "before:pointer-events-none before:absolute before:z-10 before:[position-anchor:--vs-otp]",
            "before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
            "before:rounded-[10px] before:shadow-[0_0_0_2px_color-mix(in_oklch,currentColor_40%,transparent)]",
            "before:scale-[calc(1-0.25*var(--vs-flourish,1))] before:opacity-0 has-data-active:before:scale-100 has-data-active:before:opacity-100",
            "before:[transition:top_calc(340ms*var(--vs-speed,1))_var(--ease-spring),right_calc(340ms*var(--vs-speed,1))_var(--ease-spring),bottom_calc(340ms*var(--vs-speed,1))_var(--ease-spring),left_calc(340ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(360ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--vs-speed,1))_var(--ease-house)]",
            "motion-reduce:before:[transition:none]!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function OTPInputSlot({
  className,
  children,
  index,
  style,
  ...props
}: React.ComponentProps<typeof OTPInputSlotPart>) {
  const order = { "--vs-i": index } as React.CSSProperties
  return (
    <OTPInputSlotPart
      index={index}
      style={typeof style === "function" ? (state) => ({ ...order, ...style(state) }) : { ...order, ...style }}
      className={withClass(
        cn(
          "data-active:[anchor-name:--vs-otp]",
          "group-data-complete/vs-otp:animate-[vs-otp-wave_calc(560ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_calc(var(--vs-i)*calc(60ms*var(--vs-speed,1))*var(--vs-flourish,1))_both]",
          "motion-reduce:animate-none!",
        ),
        className,
      )}
      {...props}
    >
      {children ??
        ((state) =>
          state.char ? (
            <span
              key={state.char}
              className={cn(
                "inline-block [transition:translate_calc(460ms*var(--vs-speed,1))_var(--ease-pop),scale_calc(460ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(220ms*var(--vs-speed,1))_var(--ease-house),filter_calc(260ms*var(--vs-speed,1))_var(--ease-house)]",
                "starting:translate-y-[calc(0.75rem*var(--vs-flourish,1))] starting:scale-[calc(1-0.5*var(--vs-flourish,1))] starting:opacity-0 starting:blur-[calc(3px*var(--vs-flourish,1))] motion-reduce:[transition:none]!",
              )}
            >
              {state.char}
            </span>
          ) : null)}
    </OTPInputSlotPart>
  )
}

export { OTPInput, OTPInputSlot }
