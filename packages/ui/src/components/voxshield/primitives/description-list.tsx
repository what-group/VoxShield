"use client"

import type { StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"
import * as React from "react"

import { descriptionList, descriptionListCopy, type DescriptionListCopyOptions } from "@workspace/ui/components/voxshield/core/description-list-core"
import { withClass } from "@workspace/ui/lib/class-name"
import { CopyStateIcon } from "@workspace/ui/lib/icons"
import { cn } from "@workspace/ui/lib/utils"

const {
  Root: DescriptionListRoot,
  Item: DescriptionListItemPart,
  Term: DescriptionListTerm,
  Details: DescriptionListDetails,
  Value: DescriptionListValue,
  Actions: DescriptionListActions,
} = createParts(descriptionList, { root: "dl", item: "div", term: "dt", details: "dd", value: "span", actions: "span" })

const keyframes =
  "@keyframes vs-dl-in{from{opacity:0;translate:0 6px;filter:blur(4px)}}" +
  Array.from({ length: 12 }, (_, i) => `[data-slot=description-list]>[data-slot=description-list-item]:nth-of-type(${i + 1}){--vs-dl:${i}}`).join("") +
  "[data-slot=description-list]>[data-slot=description-list-item]:nth-of-type(n+13){--vs-dl:12}"

function DescriptionList({ className, ...props }: React.ComponentProps<typeof DescriptionListRoot>) {
  return (
    <>
      <style href="vs-description-list" precedence="default">
        {keyframes}
      </style>
      <DescriptionListRoot className={className} {...props} />
    </>
  )
}

function DescriptionListItem({ className, ...props }: React.ComponentProps<typeof DescriptionListItemPart>) {
  return (
    <DescriptionListItemPart
      className={withClass(
        "animate-[vs-dl-in_calc(460ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards] [animation-delay:calc((var(--vs-dl,0)*40ms+40ms)*var(--vs-speed,1)*var(--vs-flourish,1))] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

function DescriptionListCopy({
  value,
  label,
  onCopy,
  className,
  children,
  ...props
}: DescriptionListCopyOptions & PartProps<"button", StateOf<typeof descriptionListCopy, "root">>) {
  const handle = usePrimitive(descriptionListCopy, { value, label, onCopy })
  return usePart(
    handle,
    "root",
    {},
    {
      ...props,
      className: withClass(
        "relative transition-[scale] duration-[calc(260ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.1*var(--vs-flourish,1))] active:duration-[calc(90ms*var(--vs-speed,1))] motion-reduce:transition-none!",
        className,
      ),
      children:
        children ??
        ((state) => (
          <CopyStateIcon copied={state.copied} className="size-3.5" />
        )),
    },
    "button",
  )
}

export {
  DescriptionList,
  DescriptionListActions,
  DescriptionListCopy,
  DescriptionListDetails,
  DescriptionListItem,
  DescriptionListTerm,
  DescriptionListValue,
}
