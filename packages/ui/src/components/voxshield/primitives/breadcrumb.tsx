"use client"

import { createParts } from "@ui-sdk/react/primitive"
import * as React from "react"

import { breadcrumb } from "@workspace/ui/components/voxshield/core/breadcrumb-core"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const {
  Root: BreadcrumbRoot,
  List: BreadcrumbListPart,
  Item: BreadcrumbItemPart,
  Link: BreadcrumbLinkPart,
  Page: BreadcrumbPagePart,
  Separator: BreadcrumbSeparatorPart,
  Ellipsis: BreadcrumbEllipsisPart,
} = createParts(breadcrumb, {
  root: "nav",
  list: "ol",
  item: "li",
  link: "a",
  page: "span",
  separator: "li",
  ellipsis: "span",
})

function Breadcrumb({ "aria-label": label = "Breadcrumb", ...props }: React.ComponentProps<typeof BreadcrumbRoot>) {
  return <BreadcrumbRoot aria-label={label} {...props} />
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<typeof BreadcrumbListPart>) {
  const ref = React.useRef<HTMLOListElement>(null)
  const [settled, setSettled] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    const style = el ? getComputedStyle(el) : null
    const speed = (style && parseFloat(style.getPropertyValue("--vs-speed"))) || 1
    const f = style ? parseFloat(style.getPropertyValue("--vs-flourish")) : NaN
    const flourish = Number.isFinite(f) ? f : 1
    const timer = setTimeout(() => setSettled(true), 700 * speed * flourish)
    return () => clearTimeout(timer)
  }, [])
  return (
    <BreadcrumbListPart
      ref={ref}
      data-settled={settled || undefined}
      className={withClass("group/breadcrumb", className)}
      {...props}
    />
  )
}

const arrive = cn(
  "transition-[opacity,translate,filter] duration-[calc(460ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring",
  "starting:opacity-0 starting:translate-x-4 starting:blur-[4px] rtl:starting:-translate-x-4",
  "[transition-delay:calc((min(sibling-index(),12)-1)*calc(36ms*var(--vs-speed,1))*var(--vs-flourish,1))] group-data-settled/breadcrumb:[transition-delay:0ms]",
  "motion-reduce:transition-none!",
)

function BreadcrumbItem({ className, ...props }: React.ComponentProps<typeof BreadcrumbItemPart>) {
  return <BreadcrumbItemPart className={withClass(arrive, className)} {...props} />
}

function BreadcrumbLink({ className, ...props }: React.ComponentProps<typeof BreadcrumbLinkPart>) {
  return (
    <BreadcrumbLinkPart
      className={withClass(
        cn(
          "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat rtl:bg-right-bottom",
          "[transition:color_calc(150ms*var(--vs-speed,1))_var(--ease-house),background-size_calc(320ms*var(--vs-speed,1))_var(--ease-spring)]",
          "hover:bg-[length:100%_1px] focus-visible:bg-[length:100%_1px] data-hovered:bg-[length:100%_1px]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<typeof BreadcrumbPagePart>) {
  return (
    <BreadcrumbPagePart
      className={withClass("[transition:color_calc(200ms*var(--vs-speed,1))_var(--ease-house)] motion-reduce:[transition:none]!", className)}
      {...props}
    />
  )
}

function Chevron() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100">
      <path
        d="m6.5 3.5 4.5 4.5-4.5 4.5"
        pathLength={1}
        className="[stroke-dasharray:1] [stroke-dashoffset:0] starting:[stroke-dashoffset:1] [transition:stroke-dashoffset_calc(300ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_calc(80ms*var(--vs-speed,1)*var(--vs-flourish,1))] motion-reduce:[transition:none]!"
      />
    </svg>
  )
}

function BreadcrumbSeparator({ className, children, ...props }: React.ComponentProps<typeof BreadcrumbSeparatorPart>) {
  return (
    <BreadcrumbSeparatorPart className={withClass(arrive, className)} {...props}>
      {children ?? <Chevron />}
    </BreadcrumbSeparatorPart>
  )
}

function BreadcrumbEllipsis({ className, children, ...props }: React.ComponentProps<typeof BreadcrumbEllipsisPart>) {
  return (
    <BreadcrumbEllipsisPart className={className} {...props}>
      {children ?? (
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <circle cx="3.5" cy="8" r="1.15" />
          <circle cx="8" cy="8" r="1.15" />
          <circle cx="12.5" cy="8" r="1.15" />
        </svg>
      )}
    </BreadcrumbEllipsisPart>
  )
}

export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
}
