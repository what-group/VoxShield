"use client"

import {
  CarouselIndicator as CarouselIndicatorPart,
  CarouselItem as CarouselItemPart,
  CarouselNext as CarouselNextPart,
  CarouselPlayToggle as CarouselPlayTogglePart,
  CarouselPrevious as CarouselPreviousPart,
} from "@ui-sdk/react/carousel"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/carousel"

function CarouselItem({ className, ...props }: React.ComponentProps<typeof CarouselItemPart>) {
  return (
    <CarouselItemPart
      className={withClass(
        cn(
          "transition-opacity duration-[calc(460ms*var(--vs-speed,1))] ease-house",
          "*:transition-[scale,filter] *:duration-[calc(520ms*var(--vs-speed,1))] *:ease-spring",
          "not-data-active:opacity-40 not-data-active:*:scale-[calc(1-0.1*var(--vs-flourish,1))] not-data-active:*:blur-[calc(2px*var(--vs-flourish,1))]",
          "motion-reduce:transition-none! motion-reduce:*:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

const press =
  "[transition:scale_calc(220ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(150ms*var(--vs-speed,1)),background-color_calc(150ms*var(--vs-speed,1)),box-shadow_calc(150ms*var(--vs-speed,1)),color_calc(150ms*var(--vs-speed,1))] not-data-disabled:active:scale-[calc(1-0.1*var(--vs-flourish,1))] motion-reduce:transition-none!"

function CarouselPrevious({ className, ...props }: React.ComponentProps<typeof CarouselPreviousPart>) {
  return <CarouselPreviousPart className={withClass(press, className)} {...props} />
}

function CarouselNext({ className, ...props }: React.ComponentProps<typeof CarouselNextPart>) {
  return <CarouselNextPart className={withClass(press, className)} {...props} />
}

function CarouselPlayToggle({ className, ...props }: React.ComponentProps<typeof CarouselPlayTogglePart>) {
  return <CarouselPlayTogglePart className={withClass(press, className)} {...props} />
}

function CarouselIndicator({ className, ...props }: React.ComponentProps<typeof CarouselIndicatorPart>) {
  return (
    <CarouselIndicatorPart
      className={withClass(
        cn(
          "[transition:width_calc(560ms*var(--vs-speed,1))_var(--ease-spring),height_calc(560ms*var(--vs-speed,1))_var(--ease-spring),background-color_calc(200ms*var(--vs-speed,1)),scale_calc(220ms*var(--vs-speed,1))_var(--ease-pop)] active:scale-[calc(1-0.2*var(--vs-flourish,1))]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { CarouselIndicator, CarouselItem, CarouselNext, CarouselPlayToggle, CarouselPrevious }
