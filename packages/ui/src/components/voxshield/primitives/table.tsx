"use client"

import type { StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"
import * as React from "react"

import { type SortDirection, table, tableHead, type TableHeadOptions } from "@workspace/ui/components/voxshield/core/table-core"
import { cn } from "@workspace/ui/lib/utils"

const {
  Header: TableHeader,
  Body: TableBodyPart,
  Footer: TableFooter,
  Row: TableRowPart,
  Cell: TableCell,
  Caption: TableCaption,
} = createParts(table, { header: "thead", body: "tbody", footer: "tfoot", row: "tr", cell: "td", caption: "caption" })

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes =
  "@keyframes vs-table-row{from{opacity:0;translate:0 6px;filter:blur(3px)}}" +
  Array.from({ length: 12 }, (_, i) => `[data-slot=table-body]>tr:nth-child(${i + 1}){--vs-row:${i}}`).join("") +
  "[data-slot=table-body]>tr:nth-child(n+13){--vs-row:12}"

const containerMotion = cn(
  "relative w-full overflow-x-auto overscroll-x-contain",
  "data-scroll-end:[mask-image:linear-gradient(to_right,#000_calc(100%-28px),transparent)]",
  "data-scroll-start:[mask-image:linear-gradient(to_right,transparent,#000_28px)]",
  "data-scroll-start:data-scroll-end:[mask-image:linear-gradient(to_right,transparent,#000_28px,#000_calc(100%-28px),transparent)]",
)

function Table({ className, ...props }: PartProps<"table", StateOf<typeof table, "root">>) {
  const handle = usePrimitive(table, {})
  const inner = usePart(handle, "root", {}, { ...props, className: withClass("w-full caption-bottom", className) }, "table")
  const container = usePart(handle, "container", {}, { className: containerMotion, children: inner }, "div")
  return (
    <>
      <style href="vs-table" precedence="default">
        {keyframes}
      </style>
      {container}
    </>
  )
}

function TableBody({ className, ...props }: React.ComponentProps<typeof TableBodyPart>) {
  return (
    <TableBodyPart
      className={withClass(
        cn(
          "[&>tr]:animate-[vs-table-row_calc(380ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
          "[&>tr]:[animation-delay:calc(var(--vs-row,0)*28ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
          "motion-reduce:[&>tr]:animate-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<typeof TableRowPart>) {
  return (
    <TableRowPart
      className={withClass(
        "transition-[background-color] duration-[calc(160ms*var(--vs-speed,1))] ease-house motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

function TableHead({
  sort,
  defaultSort,
  onSort,
  onSortChange,
  className,
  children,
  ...props
}: TableHeadOptions & Omit<PartProps<"th", StateOf<typeof tableHead, "head">>, "children"> & { children?: React.ReactNode }) {
  const handle = usePrimitive(tableHead, { sort, defaultSort, onSort, onSortChange })
  const arrow = usePart(
    handle,
    "sort-arrow",
    {},
    {
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: cn(
        "transition-[rotate,opacity] duration-[calc(420ms*var(--vs-speed,1))] ease-spring motion-reduce:transition-none",
        "data-[sort=descending]:rotate-180 data-[sort=none]:opacity-0",
      ),
      children: <path d="M8 12.5v-9M4.5 7 8 3.5 11.5 7" />,
    },
    "svg",
  )
  const button = usePart(
    handle,
    "sort",
    {},
    {
      children: (
        <>
          {children}
          {arrow}
        </>
      ),
    },
    "button",
  )
  return usePart(
    handle,
    "head",
    {},
    { ...props, className, children: (state) => (state.sortable ? button : children) },
    "th",
  )
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, type SortDirection }
