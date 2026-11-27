"use client"

import { createParts } from "@ui-sdk/react/primitive"
import * as React from "react"

import { alert } from "@workspace/ui/components/voxshield/core/alert-core"
import { cn } from "@workspace/ui/lib/utils"

function withClass<C>(className: C, ...base: string[]): C {
  return (typeof className === "function"
    ? (state: unknown) => cn(...base, (className as (state: unknown) => string | undefined)(state))
    : cn(...base, className as string | undefined)) as C
}

const {
  Root: AlertRoot,
  Title: AlertTitlePart,
  Description: AlertDescriptionPart,
  Close: AlertClosePart,
} = createParts(alert, { root: "div", title: "div", description: "div", close: "button" })

const keyframes =
  "@keyframes vs-alert-rise{from{opacity:0;translate:0 6px;filter:blur(4px)}}" +
  "@keyframes vs-alert-pop{from{opacity:0;scale:0.4}}" +
  "@keyframes vs-alert-draw{from{stroke-dasharray:80;stroke-dashoffset:80}to{stroke-dasharray:80;stroke-dashoffset:0}}" +
  "@media (prefers-reduced-motion:reduce){@keyframes vs-alert-rise{from{opacity:0}}@keyframes vs-alert-pop{from{opacity:0}}@keyframes vs-alert-draw{from{opacity:1}}}"

function Alert({ className, children, ...props }: React.ComponentProps<typeof AlertRoot>) {
  return (
    <>
      <style href="vs-alert" precedence="default">
        {keyframes}
      </style>
      <AlertRoot
        className={withClass(className, "group/alert [interpolate-size:allow-keywords]",
          "transition-[opacity,translate,scale,filter,height,padding-block,margin-block] duration-[calc(520ms*var(--vs-speed,1))] ease-spring",
          "data-starting-style:-translate-y-[calc(0.5rem+0.25rem*var(--vs-flourish,1))] data-starting-style:scale-[0.96] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--vs-flourish,1))]",
          "data-ending-style:h-0 data-ending-style:overflow-hidden data-ending-style:py-0 data-ending-style:my-0",
          "data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:blur-[calc(4px*var(--vs-flourish,1))]",
          "data-ending-style:duration-[calc(260ms*var(--vs-speed,1))] data-ending-style:ease-house",
          "[&>svg]:origin-center [&>svg]:animate-[vs-alert-pop_calc(460ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_backwards] [&>svg]:[animation-delay:calc(70ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
          "[&>svg_*]:animate-[vs-alert-draw_calc(620ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_backwards] [&>svg_*]:[animation-delay:calc(170ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
          "motion-reduce:transition-none! motion-reduce:[&>svg]:animate-none motion-reduce:[&>svg_*]:animate-none")}
        {...props}
      >
        {children}
      </AlertRoot>
    </>
  )
}

const rise = "animate-[vs-alert-rise_calc(480ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards] motion-reduce:animate-none"

function AlertTitle({ className, ...props }: React.ComponentProps<typeof AlertTitlePart>) {
  return <AlertTitlePart className={withClass(className, rise, "[animation-delay:calc(110ms*var(--vs-speed,1)*var(--vs-flourish,1))]")} {...props} />
}

function AlertDescription({ className, ...props }: React.ComponentProps<typeof AlertDescriptionPart>) {
  return <AlertDescriptionPart className={withClass(className, rise, "[animation-delay:calc(170ms*var(--vs-speed,1)*var(--vs-flourish,1))]")} {...props} />
}

function AlertClose({ className, ...props }: React.ComponentProps<typeof AlertClosePart>) {
  return (
    <AlertClosePart
      className={withClass(className, rise,
        "[animation-delay:calc(200ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
        "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.12*var(--vs-flourish,1))] motion-reduce:transition-none")}
      {...props}
    />
  )
}

export { Alert, AlertClose, AlertDescription, AlertTitle }
