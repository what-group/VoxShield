"use client"

import {
  Calendar as CalendarRoot,
  CalendarDay as CalendarDayPart,
  CalendarGrid as CalendarGridPart,
  CalendarHeading,
  CalendarNext as CalendarNextPart,
  CalendarPrevious as CalendarPreviousPart,
  CalendarWeekdays,
  CalendarWeeks as CalendarWeeksPart,
} from "@ui-sdk/react/calendar"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"
import { highlightTint } from "@workspace/ui/lib/styles"
import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/calendar"

type MonthDirection = "next" | "previous" | "none"

const ShownMonthContext = React.createContext<React.RefObject<string | null> | null>(null)

function monthCount(months: number | undefined) {
  return Math.max(1, Math.floor(months ?? 1) || 1)
}

function useMonthDirection<M extends string, D>(onMonthChange?: (month: M, details: D) => void) {
  const shown = React.useRef<string | null>(null)
  const [direction, setDirection] = React.useState<MonthDirection>("none")
  const handleMonthChange = (month: M, details: D) => {
    setDirection(shown.current && month < shown.current ? "previous" : "next")
    onMonthChange?.(month, details)
  }
  return { shown, direction, setDirection, handleMonthChange }
}

function CalendarMonths({ months }: { months: number }) {
  return (
    <>
      <CalendarPrevious />
      <CalendarHeading />
      <CalendarNext />
      {Array.from({ length: months }, (_, offset) => (
        <CalendarGrid key={offset} offset={offset} />
      ))}
    </>
  )
}

function Calendar({
  className,
  children,
  onMonthChange,
  ...props
}: React.ComponentProps<typeof CalendarRoot>) {
  const { shown, direction, handleMonthChange } = useMonthDirection(onMonthChange)
  return (
    <ShownMonthContext value={shown}>
      <CalendarRoot
        data-direction={direction}
        className={withClass("group/calendar", className)}
        onMonthChange={handleMonthChange}
        {...props}
      >
        {children ?? <CalendarMonths months={monthCount(props.months)} />}
      </CalendarRoot>
    </ShownMonthContext>
  )
}

const pressable =
  "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.08*var(--vs-flourish,1))] data-disabled:active:scale-100 motion-reduce:transition-none!"

function CalendarPrevious({ className, ...props }: React.ComponentProps<typeof CalendarPreviousPart>) {
  return <CalendarPreviousPart className={withClass(pressable, className)} {...props} />
}

function CalendarNext({ className, ...props }: React.ComponentProps<typeof CalendarNextPart>) {
  return <CalendarNextPart className={withClass(pressable, className)} {...props} />
}

function ShownMonth({ month }: { month: string }) {
  const shownRef = React.useContext(ShownMonthContext)
  React.useEffect(() => {
    if (shownRef) shownRef.current = month
  }, [shownRef, month])
  return null
}

function CalendarGrid({
  className,
  children,
  offset = 0,
  ...props
}: React.ComponentProps<typeof CalendarGridPart>) {
  return (
    <CalendarGridPart
      offset={offset}
      className={withClass(
        cn(
          "relative isolate [anchor-scope:--vs-day-a,--vs-day-b]",
          "before:pointer-events-none before:absolute before:-z-10 before:opacity-0 before:content-[''] before:[position-anchor:--vs-day-a]",
          highlightTint,
          "before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:[transition:top_calc(300ms*var(--vs-speed,1))_var(--ease-spring),right_calc(300ms*var(--vs-speed,1))_var(--ease-spring),bottom_calc(300ms*var(--vs-speed,1))_var(--ease-spring),left_calc(300ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(220ms*var(--vs-speed,1))_var(--ease-house)_calc(180ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
          "motion-reduce:before:[transition:none]!",
          "after:pointer-events-none after:absolute after:-z-10 after:opacity-0 after:content-[''] after:[position-anchor:--vs-day-b]",
          "after:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "after:top-[anchor(top)] after:right-[anchor(right)] after:bottom-[anchor(bottom)] after:left-[anchor(left)]",
          "after:[transition:top_calc(300ms*var(--vs-speed,1))_var(--ease-spring),right_calc(300ms*var(--vs-speed,1))_var(--ease-spring),bottom_calc(300ms*var(--vs-speed,1))_var(--ease-spring),left_calc(300ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(220ms*var(--vs-speed,1))_var(--ease-house)_calc(180ms*var(--vs-speed,1)*var(--vs-flourish,1))]",
          "motion-reduce:after:[transition:none]!",
          "has-[[data-slot=calendar-day][data-selected]:not([data-range-middle]),[data-slot=calendar-day][data-range-start]]:before:opacity-100",
          "has-[[data-slot=calendar-day][data-range-end]]:after:opacity-100",
          "group-data-[mode=multiple]/calendar:before:hidden group-data-[mode=multiple]/calendar:after:hidden",
        ),
        className,
      )}
      {...props}
    >
      {(grid) => (
        <React.Fragment key={grid.month}>
          {offset === 0 && <ShownMonth month={grid.month} />}
          {typeof children === "function"
            ? children(grid)
            : (children ?? (
                <>
                  <CalendarWeekdays />
                  <CalendarWeeks />
                </>
              ))}
        </React.Fragment>
      )}
    </CalendarGridPart>
  )
}

function CalendarWeeks({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CalendarWeeksPart>) {
  return (
    <CalendarWeeksPart
      className={cn(
        "transition-[opacity,filter,translate] duration-[calc(460ms*var(--vs-speed,1))] ease-spring",
        "starting:opacity-0 starting:blur-[calc(6px*var(--vs-flourish,1))]",
        "group-data-[direction=none]/calendar:starting:opacity-100 group-data-[direction=none]/calendar:starting:blur-none",
        "group-data-[direction=next]/calendar:starting:translate-x-[calc(8px+20px*var(--vs-flourish,1))] group-data-[direction=previous]/calendar:starting:-translate-x-[calc(8px+20px*var(--vs-flourish,1))]",
        "motion-reduce:transition-none!",
        className,
      )}
      {...props}
    >
      {children ?? ((cell) => <CalendarDay value={cell.date} />)}
    </CalendarWeeksPart>
  )
}

function CalendarDay({ className, ...props }: React.ComponentProps<typeof CalendarDayPart>) {
  return (
    <CalendarDayPart
      className={withClass(
        cn(
          "data-selected:not-data-range-middle:not-data-range-end:[anchor-name:--vs-day-a] data-range-start:[anchor-name:--vs-day-a]",
          "data-range-end:[anchor-name:--vs-day-b] data-range-start:data-range-end:[anchor-name:--vs-day-a,--vs-day-b]",
          "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.1*var(--vs-flourish,1))] data-disabled:active:scale-100 motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export {
  Calendar,
  CalendarDay,
  CalendarGrid,
  CalendarMonths,
  CalendarNext,
  CalendarPrevious,
  CalendarWeeks,
  monthCount,
  type MonthDirection,
  ShownMonthContext,
  useMonthDirection,
}
