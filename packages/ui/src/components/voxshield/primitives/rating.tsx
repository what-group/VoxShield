"use client"

import { Rating as RatingRoot, RatingItem as RatingItemPart } from "@ui-sdk/react/rating"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/rating"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const css =
  `@property --rating-fill{syntax:"<number>";inherits:true;initial-value:0}` +
  `@keyframes vs-rating-pop{0%{scale:.55}100%{scale:1}}`

function Rating(props: React.ComponentProps<typeof RatingRoot>) {
  return (
    <>
      <style href="vs-rating" precedence="default">
        {css}
      </style>
      <RatingRoot {...props} />
    </>
  )
}

function RatingItem({ className, ...props }: React.ComponentProps<typeof RatingItemPart>) {
  return (
    <RatingItemPart
      className={withClass(
        cn(
          "[transition:--rating-fill_calc(300ms*var(--vs-speed,1))_var(--ease-house)]",
          "data-filled:[transition-delay:calc((min(sibling-index(),10)-1)*calc(45ms*var(--vs-speed,1)*var(--vs-flourish,1)))]",
          "data-partial:[transition-delay:calc((min(sibling-index(),10)-1)*calc(45ms*var(--vs-speed,1)*var(--vs-flourish,1)))]",
          "not-data-readonly:data-checked:animate-[vs-rating-pop_calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_both]",
          "motion-reduce:[transition:none]! motion-reduce:animate-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Rating, RatingItem }
