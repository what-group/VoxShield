"use client"

export * from "@workspace/ui/components/voxshield/primitives/accordion"

import * as React from "react"

import {
  Accordion as AccordionRoot,
  AccordionHeader as AccordionHeaderPart,
  AccordionItem as AccordionItemPart,
  AccordionPanel as AccordionPanelPart,
  AccordionTrigger as AccordionTriggerPart,
} from "@workspace/ui/components/voxshield/primitives/accordion"
import { mapChildren, Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Accordion({ speed, className, ...props }: React.ComponentProps<typeof AccordionRoot> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <AccordionRoot className={withClass("flex w-full flex-col", className)} {...props} />
    </Speed>
  )
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionItemPart>) {
  return (
    <AccordionItemPart
      className={withClass("border-b border-[color:var(--accordion-border,var(--border))] last:border-b-0", className)}
      {...props}
    />
  )
}

function AccordionHeader({
  className,
  ...props
}: React.ComponentProps<typeof AccordionHeaderPart>) {
  return <AccordionHeaderPart className={withClass("m-0 flex", className)} {...props} />
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionTriggerPart>) {
  return (
    <AccordionTriggerPart
      className={withClass(
        cn(
          "group/accordion-trigger flex w-full cursor-pointer items-center gap-4 rounded-[var(--accordion-radius,8px)] py-[var(--accordion-padding,0.875rem)] text-left text-[14px] leading-5 font-medium text-[color:var(--accordion-ink,var(--foreground))] outline-none select-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "aria-disabled:cursor-default data-disabled:cursor-not-allowed data-disabled:opacity-40",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          <span className="min-w-0 flex-1">
            {typeof children === "function" ? children(state) : children}
          </span>
          {}
          <span
            aria-hidden
            className={cn(
              "grid size-6 shrink-0 place-items-center rounded-full text-[color:var(--accordion-muted,var(--muted-foreground))]",
              "[transition:background-color_calc(150ms*var(--vs-speed,1)),color_calc(150ms*var(--vs-speed,1)),scale_calc(220ms*var(--vs-speed,1))_var(--ease-pop)]",
              "group-hover/accordion-trigger:bg-foreground/[0.06] group-hover/accordion-trigger:text-[color:var(--accordion-ink,var(--foreground))]",
              "group-active/accordion-trigger:scale-[calc(1-0.1*var(--vs-flourish,1))] group-active/accordion-trigger:bg-foreground/[0.1]",
              "group-data-open/accordion-trigger:text-[color:var(--accordion-ink,var(--foreground))]",
              "group-data-disabled/accordion-trigger:bg-transparent group-data-disabled/accordion-trigger:scale-100 group-data-disabled/accordion-trigger:text-[color:var(--accordion-muted,var(--muted-foreground))]",
              "motion-reduce:transition-none!",
            )}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4 transition-[rotate] duration-[calc(480ms*var(--vs-speed,1))] ease-spring group-data-open/accordion-trigger:rotate-180 motion-reduce:transition-none!"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </span>
        </>
      )}
    </AccordionTriggerPart>
  )
}

function asParagraphs(content: React.ReactNode) {
  const out: React.ReactNode[] = []
  let run: string[] = []
  const flush = () => {
    if (run.length) out.push(<p key={`text-${out.length}`}>{run.join("")}</p>)
    run = []
  }
  for (const child of React.Children.toArray(content)) {
    if (typeof child === "string" || typeof child === "number") run.push(String(child))
    else {
      flush()
      out.push(child)
    }
  }
  flush()
  return out
}

function AccordionPanel({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPanelPart>) {
  return (
    <AccordionPanelPart
      className={withClass("text-[13px] leading-[1.55] text-[color:var(--accordion-muted,var(--muted-foreground))] *:pr-10 [&>:last-child]:pb-4", className)}
      {...props}
    >
      {mapChildren(children, asParagraphs)}
    </AccordionPanelPart>
  )
}

export { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger }

export { createAccordionController } from "@workspace/ui/components/voxshield/primitives/accordion"
