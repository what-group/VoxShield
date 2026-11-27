"use client"

import type { StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart, usePrimitive, type PrimitiveHandle } from "@ui-sdk/react/primitive"
import * as React from "react"

import { FILTER_CLEAR, filter, filterBar, type FilterOptions, type FilterState, filterValues } from "@workspace/ui/components/voxshield/core/filter-core"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  type ComboboxProps,
  ComboboxSeparator,
  ComboboxTrigger,
} from "@workspace/ui/components/voxshield/primitives/combobox"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

type FilterContextValue = {
  handle: PrimitiveHandle<typeof filter>
  anchor: HTMLElement | null
  setAnchor: (el: HTMLElement | null) => void
}
const FilterContext = React.createContext<FilterContextValue | null>(null)

function useFilter(part: string) {
  const context = React.use(FilterContext)
  if (!context) throw new Error(`${part} must be inside a Filter.`)
  return context
}

type FilterProps = FilterOptions &
  Omit<PartProps<"div", StateOf<typeof filter, "root">>, "defaultValue"> & {
    comboboxProps?: Omit<ComboboxProps<string, true>, "value" | "defaultValue" | "onValueChange" | "open" | "onOpenChange" | "query" | "onQueryChange" | "multiple">
  }

function Filter({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  multiple,
  open,
  defaultOpen,
  onOpenChange,
  comboboxProps,
  children,
  ...props
}: FilterProps) {
  const handle = usePrimitive(filter, { label, options, value, defaultValue, onValueChange, multiple, open, defaultOpen, onOpenChange })
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null)
  const labelOf = React.useCallback(
    (entry: string) => handle.state.options.find((option) => option.value === entry)?.label ?? entry,
    [handle],
  )
  const root = usePart(
    handle,
    "root",
    {},
    {
      ...props,
      children: (state) => (
        <Combobox<string, true>
          multiple
          loop
          autoHighlight
          itemToLabel={labelOf}
          {...comboboxProps}
          value={state.value}
          onValueChange={(next, details) => handle.api.choose(next, details)}
          open={state.open}
          onOpenChange={(next, details) => handle.api.setOpen(next, details)}
          query={state.query}
          onQueryChange={(next) => handle.api.search(next)}
          onOpenChangeComplete={(isOpen) => {
            comboboxProps?.onOpenChangeComplete?.(isOpen)
            const active = document.activeElement
            if (!isOpen && (!active || active === document.body)) anchor?.focus()
          }}
        >
          {typeof children === "function" ? children(state) : children}
        </Combobox>
      ),
    },
    "div",
  )
  return <FilterContext value={{ handle, anchor, setAnchor }}>{root}</FilterContext>
}

const press = "transition-[scale,background-color,box-shadow,color] duration-[calc(200ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none!"

function FilterTrigger({ className, ...props }: React.ComponentProps<typeof ComboboxTrigger>) {
  const { setAnchor } = useFilter("FilterTrigger")
  return <ComboboxTrigger ref={setAnchor} data-agent-hidden="" className={withClass(press, className)} {...props} />
}

function useFilterState(part: string) {
  const { instance } = useFilter(part).handle
  return React.useSyncExternalStore(
    instance.subscribe,
    () => instance.get() as FilterState,
    () => instance.get() as FilterState,
  )
}

function FilterValues({
  className,
  innerClassName,
  children,
  ...props
}: PartProps<"span", StateOf<typeof filterValues, "root">> & {
  innerClassName?: string
}) {
  const { value, chosen } = useFilterState("FilterValues")
  const handle = usePrimitive(filterValues, { value, chosen })
  return usePart(
    handle,
    "root",
    {},
    {
      ...props,
      className: withClass(
        cn(
          "relative inline-flex shrink-0 overflow-hidden w-(--filter-values-width,auto)",
          "transition-[width,opacity] duration-[calc(460ms*var(--vs-speed,1))] ease-spring data-empty:opacity-0 data-empty:duration-[calc(260ms*var(--vs-speed,1))] data-empty:ease-house",
          "motion-reduce:transition-none!",
        ),
        className,
      ),
      children: (state) => (
        <>
          <span className="sr-only">{state.summary}</span>
          <span
            data-filter-values-row=""
            aria-hidden="true"
            className={cn(
              "inline-flex w-max shrink-0 items-center",
              "[&>*]:transition-[opacity,scale,filter] [&>*]:duration-[calc(420ms*var(--vs-speed,1))] [&>*]:ease-pop",
              "[&>*]:starting:scale-[calc(0.95-0.35*var(--vs-flourish,1))] [&>*]:starting:opacity-0 [&>*]:starting:blur-[calc(3px*var(--vs-flourish,1))]",
              "[&>*]:[transition-delay:calc((min(sibling-index(),6)-1)*calc(70ms*var(--vs-speed,1))*var(--vs-flourish,1))]",
              "motion-reduce:[&>*]:transition-none!",
              innerClassName,
            )}
          >
            {typeof children === "function" ? children(state) : children}
          </span>
        </>
      ),
    },
    "span",
  )
}

function FilterContent({ align = "start", ...props }: React.ComponentProps<typeof ComboboxContent>) {
  const { anchor } = useFilter("FilterContent")
  return <ComboboxContent anchor={anchor} align={align} {...props} />
}

function FilterInput({ autoFocus = true, ...props }: React.ComponentProps<typeof ComboboxInput>) {
  const { handle } = useFilter("FilterInput")
  return <ComboboxInput autoFocus={autoFocus} aria-label={props["aria-label"] ?? `Search ${handle.state.label}`} {...props} />
}

const FilterList = ComboboxList
const FilterEmpty = ComboboxEmpty
const FilterSeparator = ComboboxSeparator
const FilterOptionIndicator = ComboboxItemIndicator

function FilterOption(props: React.ComponentProps<typeof ComboboxItem<string>>) {
  return <ComboboxItem<string> {...props} />
}

function FilterClear({ children, ...props }: Omit<React.ComponentProps<typeof ComboboxItem<string>>, "value">) {
  const { value } = useFilterState("FilterClear")
  if (!value.length) return null
  return (
    <ComboboxItem<string> value={FILTER_CLEAR} label="Clear filter" {...props}>
      {children ?? "Clear filter"}
    </ComboboxItem>
  )
}

const { Root: FilterBarRoot, Reset: FilterBarResetPart } = createParts(filterBar, { root: "div", reset: "button" })

function FilterBar(props: React.ComponentProps<typeof FilterBarRoot>) {
  return <FilterBarRoot aria-label="Filters" {...props} />
}

function FilterBarReset({ className, ...props }: React.ComponentProps<typeof FilterBarResetPart>) {
  return (
    <FilterBarResetPart
      className={withClass(
        cn(
          press,
          "transition-[opacity,translate,filter,scale,background-color,color] duration-[calc(420ms*var(--vs-speed,1))] ease-spring",
          "data-hidden:pointer-events-none data-hidden:-translate-x-2 data-hidden:opacity-0 data-hidden:blur-[calc(3px*var(--vs-flourish,1))] data-hidden:duration-[calc(180ms*var(--vs-speed,1))] data-hidden:ease-house",
        ),
        className,
      )}
      {...props}
    />
  )
}

export {
  FILTER_CLEAR,
  Filter,
  FilterBar,
  FilterBarReset,
  FilterClear,
  FilterContent,
  FilterEmpty,
  FilterInput,
  FilterList,
  FilterOption,
  FilterOptionIndicator,
  FilterSeparator,
  FilterTrigger,
  FilterValues,
}
export type { FilterOption as FilterOptionData, FilterOptions } from "@workspace/ui/components/voxshield/core/filter-core"
