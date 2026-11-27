"use client"

import { createParts } from "@ui-sdk/react/primitive"
import * as React from "react"

import { type Dir, direction, directionOf, watchDirection } from "@workspace/ui/components/voxshield/core/direction-core"
import { cn } from "@workspace/ui/lib/utils"

const { Root: DirectionRoot, Toggle: DirectionTogglePart } = createParts(direction, { root: "div", toggle: "button" })

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes =
  "@keyframes vs-dir-rtl{from{opacity:0;translate:28px 0;filter:blur(6px)}}" +
  "@keyframes vs-dir-ltr{from{opacity:0;translate:-28px 0;filter:blur(6px)}}"

function Direction({ className, ...props }: React.ComponentProps<typeof DirectionRoot>) {
  return (
    <>
      <style href="vs-direction" precedence="default">
        {keyframes}
      </style>
      <DirectionRoot
        className={withClass(
          cn(
            "data-flipped:data-[dir=rtl]:[&>*]:animate-[vs-dir-rtl_calc(460ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_calc((min(sibling-index(),8)-1)*40ms*var(--vs-speed,1)*var(--vs-flourish,1))_backwards]",
            "data-flipped:data-[dir=ltr]:[&>*]:animate-[vs-dir-ltr_calc(460ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_calc((min(sibling-index(),8)-1)*40ms*var(--vs-speed,1)*var(--vs-flourish,1))_backwards]",
            "motion-reduce:[&>*]:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function DirectionToggle({ className, ...props }: React.ComponentProps<typeof DirectionTogglePart>) {
  return (
    <DirectionTogglePart
      className={withClass(
        cn(
          "transition-[scale] duration-[calc(220ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.04*var(--vs-flourish,1))] active:duration-[calc(90ms*var(--vs-speed,1))] active:ease-house",
          "[&_svg]:transition-[scale] [&_svg]:duration-[calc(520ms*var(--vs-speed,1))] [&_svg]:ease-spring data-[dir=rtl]:[&_svg]:-scale-x-100",
          "motion-reduce:transition-none! motion-reduce:[&_svg]:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function useDirection(ref?: React.RefObject<Element | null>): Dir {
  const [dir, setDir] = React.useState<Dir>("ltr")
  React.useEffect(() => {
    const el = ref?.current ?? document.documentElement
    setDir(directionOf(el))
    return watchDirection(el, setDir)
  }, [ref])
  return dir
}

const DirectionProvider = Direction

export { Direction, DirectionProvider, DirectionToggle, directionOf, useDirection, type Dir }
