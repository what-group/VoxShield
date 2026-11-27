"use client"

import { createParts, type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"
import type { StateOf } from "@ui-sdk/core"
import * as React from "react"

import { badge, roll } from "@workspace/ui/components/voxshield/core/badge-core"
import { cn } from "@workspace/ui/lib/utils"

type BadgeRootState = StateOf<typeof badge, "root">

const keyframes =
  "@keyframes vs-badge-in{from{opacity:0;scale:.6}}" +
  "@keyframes vs-badge-in-b{from{opacity:0;scale:.6}}" +
  "@keyframes vs-badge-ping{from{opacity:.55;scale:1}to{opacity:0;scale:3.4}}" +
  "@keyframes vs-badge-ping-b{from{opacity:.55;scale:1}to{opacity:0;scale:3.4}}"

function withClass<S>(ours: string, theirs: string | ((state: S) => string | undefined) | undefined) {
  return typeof theirs === "function" ? (state: S) => cn(ours, theirs(state)) : cn(ours, theirs)
}

const { Root: RollRoot, Digit: RollDigit } = createParts(roll, { root: "span", digit: "span" })

function Roll({ text, className }: { text: string; className?: string }) {
  return (
    <RollRoot
      text={text}
      className={cn(
        "inline-flex h-[1lh] overflow-hidden whitespace-pre tabular-nums [mask-image:linear-gradient(transparent,black_18%,black_82%,transparent)]",
        className,
      )}
    >
      {(state) =>
        state.places.map((place) => (
          <RollDigit
            key={place}
            value={place}
            className={(digit) =>
              digit.digit === undefined
                ? undefined
                : "flex flex-col transition-[translate] duration-[calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1lh)] starting:[translate:0_1lh] motion-reduce:transition-none!"
            }
          >
            {(digit) =>
              digit.digit === undefined
                ? digit.char
                : Array.from({ length: 10 }, (_, d) => (
                    <span key={d} className="h-[1lh]">
                      {d}
                    </span>
                  ))
            }
          </RollDigit>
        ))
      }
    </RollRoot>
  )
}

function BadgeDot({ className, ...props }: PartProps<"span", StateOf<typeof badge, "dot">>) {
  return usePart(
    badge,
    "dot",
    {},
    {
      ...props,
      className: withClass(
        cn(
          "relative inline-block size-1.5 shrink-0",
          "before:absolute before:inset-0 before:rounded-full before:bg-current",
          "after:absolute after:inset-0 after:rounded-full after:bg-current after:opacity-0",
          "data-[pulse=odd]:before:animate-[vs-badge-in_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_backwards]",
          "data-[pulse=even]:before:animate-[vs-badge-in-b_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_backwards]",
          "data-[pulse=odd]:after:animate-[vs-badge-ping_calc(800ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)]",
          "data-[pulse=even]:after:animate-[vs-badge-ping-b_calc(800ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)]",
          "motion-reduce:before:animate-none! motion-reduce:after:animate-none!",
        ),
        className,
      ),
    },
    "span",
  )
}

function textOf(node: unknown): string {
  return typeof node === "string" || typeof node === "number" ? String(node) : ""
}

function Badge({
  className,
  count,
  max,
  dot,
  children,
  ...props
}: Omit<PartProps<"span", BadgeRootState>, "children"> & {
  count?: number
  max?: number
  dot?: boolean
  children?: React.ReactNode | ((state: BadgeRootState) => React.ReactNode)
}) {
  const handle = usePrimitive(badge, { count, max, dot, text: textOf(children) })
  return (
    <>
      <style href="vs-badge" precedence="default">
        {keyframes}
      </style>
      {usePart(
        handle,
        "root",
        {},
        {
          ...props,
          className: withClass(
            "animate-[vs-badge-in_calc(380ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none!",
            className,
          ),
          children: (state: BadgeRootState) => (
            <>
              {state.dot && <BadgeDot />}
              {state.count !== undefined && (
                <>
                  <Roll text={state.countText} />
                  <span className="sr-only">{state.countText}</span>
                </>
              )}
              {typeof children === "function" ? children(state) : children}
            </>
          ),
        },
        "span",
      )}
    </>
  )
}

export { Badge, BadgeDot, Roll }
