"use client"

import {
  DatePicker as DatePickerRoot,
  DatePickerContent as DatePickerContentPart,
  DatePickerInput,
  DatePickerPreset as DatePickerPresetPart,
  DatePickerTrigger as DatePickerTriggerPart,
} from "@ui-sdk/react/date-picker"
import * as React from "react"

import {
  CalendarMonths,
  monthCount,
  type MonthDirection,
  ShownMonthContext,
  useMonthDirection,
} from "@workspace/ui/components/voxshield/primitives/calendar"
import { withClass } from "@workspace/ui/lib/class-name"
import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/date-picker"

const PickerContext = React.createContext<{ direction: MonthDirection; months: number } | null>(null)

function DatePicker({
  children,
  onMonthChange,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof DatePickerRoot>) {
  const { shown, direction, setDirection, handleMonthChange } = useMonthDirection(onMonthChange)
  const months = monthCount(props.months)
  return (
    <ShownMonthContext value={shown}>
      <PickerContext value={{ direction, months }}>
        <DatePickerRoot
          onMonthChange={handleMonthChange}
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
      </PickerContext>
    </ShownMonthContext>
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
  return (
    <DatePickerContentPart
      data-direction={picker?.direction ?? "none"}
      className={withClass(
        cn(
          "group/calendar origin-(--transform-origin)",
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
      {children ?? <CalendarMonths months={picker?.months ?? 1} />}
    </DatePickerContentPart>
  )
}

export {
  CalendarDay,
  CalendarGrid,
  CalendarNext,
  CalendarPrevious,
  CalendarWeeks,
} from "@workspace/ui/components/voxshield/primitives/calendar"
export { DatePicker, DatePickerContent, DatePickerPreset, DatePickerTrigger }
