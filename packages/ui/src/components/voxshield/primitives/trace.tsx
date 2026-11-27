"use client"

import { createParts } from "@ui-sdk/react/primitive"
import * as React from "react"

import {
  Collapsible as CollapsibleRoot,
  CollapsiblePanel as CollapsiblePanelPart,
  CollapsibleTrigger as CollapsibleTriggerPart,
} from "@workspace/ui/components/voxshield/primitives/collapsible"
import { trace } from "@workspace/ui/components/voxshield/core/trace-core"
import { cn } from "@workspace/ui/lib/utils"

const parts = createParts(trace, { root: "div", line: "span", icon: "span", title: "span", description: "span" })

type ClassName<S> = string | ((state: S) => string | undefined) | undefined
function withClass<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = [
  "@keyframes vs-trace-row{from{opacity:0;translate:0 8px;filter:blur(4px)}}",
  "@keyframes vs-trace-shimmer{from{background-position:100% 0}to{background-position:0% 0}}",
  "@keyframes vs-trace-tick{from{stroke-dashoffset:1}}",
  "@keyframes vs-trace-pop{from{scale:0.4;opacity:0}}",
].join("")

function Trace({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return (
    <>
      <style href="vs-trace" precedence="default">
        {keyframes}
      </style>
      <parts.Root
        className={withClass(
          cn(
            "*:animate-[vs-trace-row_calc(460ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
            "*:[animation-delay:calc((min(sibling-index(),10)-1)*calc(55ms*var(--vs-speed,1))*var(--vs-flourish,1))]",
            "motion-reduce:*:animate-none!",
          ),
          className,
        )}
        {...props}
      />
    </>
  )
}

function TraceLine({ className, ...props }: React.ComponentProps<typeof parts.Line>) {
  return <parts.Line className={withClass("group/trace-line", className)} {...props} />
}

function TraceTitle({ className, ...props }: React.ComponentProps<typeof parts.Title>) {
  return (
    <parts.Title
      className={withClass(
        cn(
          "group-data-[status=running]/trace-line:bg-[linear-gradient(90deg,currentColor_0%,currentColor_38%,color-mix(in_oklch,currentColor_25%,transparent)_50%,currentColor_62%,currentColor_100%)]",
          "group-data-[status=running]/trace-line:bg-[length:250%_100%] group-data-[status=running]/trace-line:bg-clip-text group-data-[status=running]/trace-line:[-webkit-text-fill-color:transparent]",
          "group-data-[status=running]/trace-line:animate-[vs-trace-shimmer_calc(1800ms*var(--vs-speed,1))_var(--ease-house)_infinite]",
          "motion-reduce:animate-none! motion-reduce:bg-none! motion-reduce:[-webkit-text-fill-color:currentColor]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

const TraceDescription = parts.Description

const pop = "animate-[vs-trace-pop_calc(380ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none"

function StatusMarks() {
  return (
    <>
      <svg data-mark="running" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="hidden animate-spin [animation-duration:calc(800ms*var(--vs-speed,1))] group-data-[status=running]/trace-line:block motion-reduce:[animation-duration:calc(2400ms*var(--vs-speed,1))]">
        <circle cx="8" cy="8" r="5.75" opacity="0.25" />
        <path d="M8 2.25A5.75 5.75 0 0 1 13.75 8" />
      </svg>
      <svg data-mark="pending" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2.2" className="hidden group-data-[status=pending]/trace-line:block">
        <circle cx="8" cy="8" r="5.25" />
      </svg>
      <svg data-mark="error" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className={cn("hidden group-data-[status=error]/trace-line:block", pop)}>
        <circle cx="8" cy="8" r="5.75" />
        <path d="M8 5v3.25M8 10.75v.01" />
      </svg>
      <svg data-mark="done" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={cn("hidden group-data-done/trace-line:block", pop)}>
        <circle cx="8" cy="8" r="5.75" />
        <path
          d="M5.5 8.25 7.25 10l3.25-3.75"
          pathLength={1}
          className="[stroke-dasharray:1] animate-[vs-trace-tick_calc(320ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_calc(120ms*var(--vs-speed,1)*var(--vs-flourish,1))_backwards] motion-reduce:animate-none"
        />
      </svg>
    </>
  )
}

function TraceIcon({ children, ...props }: React.ComponentProps<typeof parts.Icon>) {
  return <parts.Icon {...props}>{children ?? <StatusMarks />}</parts.Icon>
}

const TraceCollapsible = CollapsibleRoot

function TraceCollapsibleTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsibleTriggerPart>) {
  return (
    <CollapsibleTriggerPart
      className={withClass("group/trace-trigger transition-[scale] duration-[calc(220ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.02*var(--vs-flourish,1))] motion-reduce:transition-none!", className)}
      {...props}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <span
            data-slot="trace-chevron"
            aria-hidden
            className="inline-grid shrink-0 place-items-center transition-[rotate] duration-[calc(460ms*var(--vs-speed,1))] ease-spring group-data-open/trace-trigger:rotate-90 rtl:-scale-x-100 motion-reduce:transition-none!"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
              <path d="m6 4 4 4-4 4" />
            </svg>
          </span>
        </>
      )}
    </CollapsibleTriggerPart>
  )
}

const TraceCollapsibleContent = CollapsiblePanelPart

export {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
}
export type { TraceStatus } from "@workspace/ui/components/voxshield/core/trace-core"
