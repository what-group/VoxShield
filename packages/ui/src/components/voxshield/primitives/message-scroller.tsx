"use client"

import { usePart, usePrimitive, type PartProps } from "@ui-sdk/react/primitive"
import type { StateOf } from "@ui-sdk/core"
import * as React from "react"

import { type MessageScrollerOptions, messageScroller } from "@workspace/ui/components/voxshield/core/message-scroller-core"
import {
  createScrollAreaController,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollToEnd,
  ScrollAreaViewport,
} from "@workspace/ui/components/voxshield/primitives/scroll-area"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

type ScrollAreaController = ReturnType<typeof createScrollAreaController>

type MessageScrollerRootProps = Omit<MessageScrollerOptions, "scroller"> &
  Omit<PartProps<"div", StateOf<typeof messageScroller, "root">>, "defaultValue"> & {
    controller?: ScrollAreaController
    stickToEnd?: boolean
  }

function useMessageScrollerRoot(
  { controller, unread, defaultUnread, onUnreadChange, ...props }: Omit<MessageScrollerRootProps, "stickToEnd">,
  renderArea: (controller: ScrollAreaController, children: React.ReactNode) => React.ReactNode,
) {
  const [own] = React.useState(createScrollAreaController)
  const scroller = controller ?? own
  const handle = usePrimitive(messageScroller, { scroller, unread, defaultUnread, onUnreadChange })
  const { children, ...rest } = props
  return usePart(
    handle,
    "root",
    {},
    { ...rest, children: (state) => renderArea(scroller, typeof children === "function" ? children(state) : children) },
    "div",
  )
}

function MessageScroller({ stickToEnd = true, className, ...props }: MessageScrollerRootProps) {
  return useMessageScrollerRoot({ ...props, className: withClass("relative flex min-h-0 flex-col", className) }, (controller, children) => (
    <ScrollArea controller={controller} stickToEnd={stickToEnd} className="min-h-0 flex-1">
      {children}
    </ScrollArea>
  ))
}

function MessageScrollerViewport({ role = "log", ...props }: React.ComponentProps<typeof ScrollAreaViewport>) {
  return <ScrollAreaViewport role={role} {...props} />
}

function MessageScrollerContent(props: React.ComponentProps<typeof ScrollAreaContent>) {
  return <ScrollAreaContent {...props} />
}

const itemMotion = cn(
  "transition-[translate,opacity] duration-[calc(520ms*var(--vs-speed,1))] ease-spring",
  "data-starting-style:translate-y-[calc(0.5rem+0.5rem*var(--vs-flourish,1))] data-starting-style:opacity-0 data-starting-style:transition-none",
  "motion-reduce:transition-none!",
)

function MessageScrollerItem({
  value,
  follow,
  className,
  ...props
}: { value: string; follow?: boolean } & Omit<PartProps<"div", StateOf<typeof messageScroller, "item">>, "value">) {
  return usePart(messageScroller, "item", { value, follow }, { ...props, className: withClass(itemMotion, className) }, "div")
}

function Roll({ value }: { value: number }) {
  const text = value > 99 ? "99" : String(value)
  return (
    <span aria-hidden className="inline-flex h-[1em] overflow-hidden leading-none tabular-nums">
      {text.split("").map((digit, index) => (
        <span
          key={text.length - index}
          style={{ "--d": Number(digit) } as React.CSSProperties}
          className="flex flex-col transition-[translate] duration-[calc(500ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1em)] motion-reduce:transition-none"
        >
          {Array.from({ length: 10 }, (_, d) => (
            <span key={d} className="h-[1em]">
              {d}
            </span>
          ))}
        </span>
      ))}
      {value > 99 ? "+" : null}
    </span>
  )
}

function MessageScrollerLabel({ children, ...props }: PartProps<"span", StateOf<typeof messageScroller, "label">>) {
  return usePart(
    messageScroller,
    "label",
    {},
    {
      ...props,
      children:
        children ??
        (({ unread }: { unread: number }) =>
          unread ? (
            <>
              <span className="sr-only">{unread}</span>
              <Roll value={unread} /> new {unread === 1 ? "message" : "messages"}
            </>
          ) : (
            "Jump to latest"
          )),
    },
    "span",
  )
}

function ArrowDown() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 3v10M3.75 8.75 8 13l4.25-4.25" />
    </svg>
  )
}

function MessageScrollerButton({ className, children, ...props }: React.ComponentProps<typeof ScrollAreaScrollToEnd>) {
  return (
    <ScrollAreaScrollToEnd
      className={withClass(
        cn(
          "origin-bottom [transition:translate_calc(460ms*var(--vs-speed,1))_var(--ease-pop),scale_calc(460ms*var(--vs-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--vs-speed,1))_var(--ease-house),filter_calc(260ms*var(--vs-speed,1))_var(--ease-house)]",
          "not-data-visible:pointer-events-none not-data-visible:translate-y-[calc(0.5rem+0.25rem*var(--vs-flourish,1))] not-data-visible:scale-[calc(0.95-0.15*var(--vs-flourish,1))] not-data-visible:opacity-0 not-data-visible:blur-[calc(4px*var(--vs-flourish,1))]",
          "not-data-visible:[transition:translate_calc(180ms*var(--vs-speed,1))_var(--ease-house),scale_calc(180ms*var(--vs-speed,1))_var(--ease-house),opacity_calc(150ms*var(--vs-speed,1))_var(--ease-house),filter_calc(150ms*var(--vs-speed,1))_var(--ease-house)]",
          "active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <ArrowDown />
          <MessageScrollerLabel />
        </>
      )}
    </ScrollAreaScrollToEnd>
  )
}

export {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerLabel,
  MessageScrollerViewport,
  useMessageScrollerRoot,
  type MessageScrollerRootProps,
}
export { createScrollAreaController } from "@workspace/ui/components/voxshield/primitives/scroll-area"
