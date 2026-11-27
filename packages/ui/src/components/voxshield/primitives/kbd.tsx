"use client"

import { createParts, type PartProps, usePart } from "@ui-sdk/react/primitive"
import type { StateOf } from "@ui-sdk/core"
import * as React from "react"

import { kbd, kbdCombo, keyLabel } from "@workspace/ui/components/voxshield/core/kbd-core"
import { cn } from "@workspace/ui/lib/utils"

const { Root: KbdRoot } = createParts(kbd, { root: "kbd" })
const { Root: KbdComboRoot } = createParts(kbdCombo, { root: "span", key: "kbd" })

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const kbdMotion = cn(
  "inline-flex origin-bottom",
  "transition-[translate,scale,box-shadow,background-color] duration-[calc(320ms*var(--vs-speed,1))] ease-pop",
  "data-pressed:translate-y-px data-pressed:scale-[calc(1-0.07*var(--vs-flourish,1))] data-pressed:duration-[calc(90ms*var(--vs-speed,1))] data-pressed:ease-house",
  "motion-reduce:transition-none!",
)

function Kbd({ className, ...props }: React.ComponentProps<typeof KbdRoot>) {
  return <KbdRoot className={withClass(kbdMotion, className)} {...props} />
}

function KbdComboKey({
  value,
  className,
  children,
  ...props
}: { value: string } & Omit<PartProps<"kbd", StateOf<typeof kbdCombo, "key">>, "value">) {
  return usePart(
    kbdCombo,
    "key",
    { value },
    { ...props, className: withClass(kbdMotion, className), children: children ?? ((state) => state.label) },
    "kbd",
  )
}

function KbdCombo({
  keys,
  className,
  kbdClassName,
  children,
  ...props
}: Omit<React.ComponentProps<typeof KbdComboRoot>, "keys"> & {
  keys: string[]
  kbdClassName?: string
}) {
  return (
    <KbdComboRoot
      keys={keys}
      className={withClass(
        cn(
          "inline-flex items-center",
          "data-pressed:[&>[data-slot=kbd-combo-key]]:[transition-delay:calc((min(sibling-index(),6)-1)*calc(70ms*var(--vs-speed,1))*var(--vs-flourish,1))]",
        ),
        className,
      )}
      {...props}
    >
      {children ?? keys.map((key) => <KbdComboKey key={key} value={key} className={kbdClassName} />)}
    </KbdComboRoot>
  )
}

export { Kbd, KbdCombo, KbdComboKey, keyLabel }
