"use client"

import {
  CalendarDay as CalendarDayPart,
  CalendarGrid as CalendarGridPart,
  CalendarHeading,
  CalendarNext as CalendarNextPart,
  CalendarPrevious as CalendarPreviousPart,
  CalendarWeekdays,
  CalendarWeeks as CalendarWeeksPart,
  DatePicker as DatePickerRoot,
  DatePickerContent as DatePickerContentPart,
  DatePickerInput,
  DatePickerPreset as DatePickerPresetPart,
  DatePickerTrigger as DatePickerTriggerPart,
} from "@ui-sdk/react/date-picker"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

export * from "@ui-sdk/react/date-picker"

const PickerContext = React.createContext<{
  shown: React.RefObject<string | null>
  direction: "next" | "previous" | "none"
  months: number
} | null>(null)

function DatePicker({
  children,
  onMonthChange,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof DatePickerRoot>) {
  const shown = React.useRef<string | null>(null)
  const [direction, setDirection] = React.useState<"next" | "previous" | "none">("none")
  const months = Math.max(1, Math.floor(props.months ?? 1) || 1)
  return (
    <PickerContext.Provider value={{ shown, direction, months }}>
      <DatePickerRoot
        onMonthChange={(month, details) => {
          setDirection(shown.current && month < shown.current ? "previous" : "next")
          onMonthChange?.(month, details)
        }}
        onOpenChange={(open, details) => {
          setDirection("none")
          onOpenChange?.(open, details)
        }}
        {...props}
      >
        {children ?? (
          <>
            <DatePickerInput />
            {props.mode === "range" && <DatePickerInput end />}
            <DatePickerTrigger />
            <DatePickerContent />
          </>
        )}
      </DatePickerRoot>
    </PickerContext.Provider>
  )
}

function DatePickerTrigger({ className, ...props }: React.ComponentProps<typeof DatePickerTriggerPart>) {
  return (
    <DatePickerTriggerPart
      className={withClass("transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.1*var(--vs-flourish,1))] data-disabled:active:scale-100 motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

function DatePickerPreset({ className, ...props }: React.ComponentProps<typeof DatePickerPresetPart>) {
  return (
    <DatePickerPresetPart
      className={withClass("transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.04*var(--vs-flourish,1))] data-disabled:active:scale-100 motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

function DatePickerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DatePickerContentPart>) {
  const picker = React.useContext(PickerContext)
  const months = picker?.months ?? 1
  return (
    <DatePickerContentPart
      data-direction={picker?.direction ?? "none"}
      className={withClass(
        cn(
          "group/picker-content origin-(--transform-origin)",
          "transition-[opacity,scale,translate,filter] duration-[calc(380ms*var(--vs-speed,1))] ease-spring",
          "data-starting-style:scale-[calc(0.95-0.09*var(--vs-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--vs-flourish,1))]",
          "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(6px*var(--vs-flourish,1))] data-ending-style:duration-[calc(150ms*var(--vs-speed,1))] data-ending-style:ease-house",
          "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=top]:data-starting-style:translate-y-2",
          "data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2",
          "data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:blur-none data-[presentation=sheet]:data-starting-style:translate-none data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:blur-none data-[presentation=sheet]:data-ending-style:translate-none",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <CalendarPrevious />
          <CalendarHeading />
          <CalendarNext />
          {Array.from({ length: months }, (_, offset) => (
            <CalendarGrid key={offset} offset={offset} />
          ))}
        </>
      )}
    </DatePickerContentPart>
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

function CalendarGrid({
  className,
  children,
  offset = 0,
  ...props
}: React.ComponentProps<typeof CalendarGridPart>) {
  const shown = React.useContext(PickerContext)?.shown ?? null
  return (
    <CalendarGridPart
      offset={offset}
      className={withClass(
        cn(
          "relative isolate [anchor-scope:--vs-day-a,--vs-day-b]",
          "before:pointer-events-none before:absolute before:-z-10 before:opacity-0 before:content-[''] before:[position-anchor:--vs-day-a]",
          "before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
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
        ),
        className,
      )}
      {...props}
    >
      {(grid) => {
        if (shown && offset === 0) shown.current = grid.month
        return (
          <React.Fragment key={grid.month}>
            {typeof children === "function"
              ? children(grid)
              : (children ?? (
                  <>
                    <CalendarWeekdays />
                    <CalendarWeeks />
                  </>
                ))}
          </React.Fragment>
        )
      }}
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
        "group-data-[direction=none]/picker-content:starting:opacity-100 group-data-[direction=none]/picker-content:starting:blur-none",
        "group-data-[direction=next]/picker-content:starting:translate-x-[calc(1.75rem*var(--vs-flourish,1))] group-data-[direction=previous]/picker-content:starting:-translate-x-[calc(1.75rem*var(--vs-flourish,1))]",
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
  CalendarDay,
  CalendarGrid,
  CalendarNext,
  CalendarPrevious,
  CalendarWeeks,
  DatePicker,
  DatePickerContent,
  DatePickerPreset,
  DatePickerTrigger,
}
