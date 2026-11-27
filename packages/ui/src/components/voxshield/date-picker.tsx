"use client"

export * from "@workspace/ui/components/voxshield/primitives/date-picker"

import * as React from "react"

import { CalendarMonths } from "@workspace/ui/components/voxshield/calendar"
import {
  DatePicker as DatePickerPrimitive,
  DatePickerClear as DatePickerClearPrimitive,
  DatePickerContent as DatePickerContentPrimitive,
  DatePickerHint as DatePickerHintPrimitive,
  DatePickerInput as DatePickerInputPrimitive,
  DatePickerPreset as DatePickerPresetPrimitive,
  DatePickerTrigger as DatePickerTriggerPrimitive,
  createDatePickerController,
} from "@workspace/ui/components/voxshield/primitives/date-picker"
import { StrokeIcon, XIcon } from "@workspace/ui/lib/icons"
import { Speed, type SpeedProps, useSpeedStyle } from "@workspace/ui/lib/voxshield"
import { withClass } from "@workspace/ui/lib/class-name"
import { cn } from "@workspace/ui/lib/utils"

const PickerContext = React.createContext<{
  months: number
  field: HTMLElement | null
  setField: (element: HTMLElement | null) => void
} | null>(null)

const calendarTheme =
  "[--calendar-ink:var(--date-picker-ink)] [--calendar-accent:var(--date-picker-accent)] [--calendar-size:var(--date-picker-day-size)] [--calendar-gap:0.125rem] [--vs-calendar-key:var(--date-picker-face)] [--vs-calendar-surface:var(--popover)]"

const fieldBox =
  "rounded-[10px] bg-[var(--date-picker-face,var(--background))] text-[13px] " +
  "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)] " +
  "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)] " +
  "transition-[box-shadow,background-color] duration-[calc(150ms*var(--vs-speed,1))] ease-house motion-reduce:transition-none! " +
  "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]"

function CalendarIcon() {
  return (
    <StrokeIcon>
      <rect x="2.5" y="3.5" width="11" height="10" rx="2" />
      <path d="M2.5 6.75h11M5.5 2v2.5M10.5 2v2.5" />
    </StrokeIcon>
  )
}

function DatePicker({
  speed,
  className,
  children,
  months = 1,
  presentation = "auto",
  ...props
}: React.ComponentProps<typeof DatePickerPrimitive> & SpeedProps) {
  const [field, setField] = React.useState<HTMLElement | null>(null)
  const count = Math.max(1, Math.floor(months) || 1)
  return (
    <Speed speed={speed}>
      <PickerContext.Provider value={{ months: count, field, setField }}>
        <DatePickerPrimitive
          className={withClass("group/picker flex w-full flex-col gap-1.5", className)}
          months={months}
          presentation={presentation}
          {...props}
        >
          {children ?? (
            <>
              <DatePickerField>
                <DatePickerInput />
                {props.mode === "range" && (
                  <>
                    <span aria-hidden className="px-1 text-muted-foreground/70">–</span>
                    <DatePickerInput end />
                  </>
                )}
                <DatePickerTrigger />
              </DatePickerField>
              <DatePickerContent />
            </>
          )}
        </DatePickerPrimitive>
      </PickerContext.Provider>
    </Speed>
  )
}

function DatePickerField({ className, ...props }: React.ComponentProps<"div">) {
  const picker = React.useContext(PickerContext)
  return (
    <div
      ref={picker?.setField}
      data-slot="date-picker-field"
      className={cn(
        fieldBox,
        "flex h-[var(--date-picker-height,2.25rem)] w-full min-w-0 cursor-text items-center gap-1 pr-1 pl-3 text-muted-foreground",
        "has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/25 has-[input:focus-visible]:[--field-line:var(--ring)] dark:has-[input:focus-visible]:[--field-line:var(--ring)]",
        "group-data-open/picker:[--field-line:var(--ring)] dark:group-data-open/picker:[--field-line:var(--ring)] group-data-open/picker:ring-[3px] group-data-open/picker:ring-ring/25",
        "group-data-invalid/picker:ring-destructive/25! group-data-invalid/picker:[--field-line:var(--destructive)]!",
        "group-data-disabled/picker:cursor-not-allowed group-data-disabled/picker:bg-muted group-data-disabled/picker:[--field-line:rgb(0_0_0/0.06)] dark:group-data-disabled/picker:[--field-line:rgb(255_255_255/0.06)]",
        "group-data-readonly/picker:bg-muted/50",
        className,
      )}
      {...props}
    />
  )
}

function DatePickerInput({
  className,
  ...props
}: React.ComponentProps<typeof DatePickerInputPrimitive>) {
  return (
    <DatePickerInputPrimitive
      className={withClass(
        cn(
          "h-full w-full min-w-0 flex-1 bg-transparent text-[13px] text-[color:var(--date-picker-ink,var(--foreground))] tabular-nums outline-none placeholder:text-muted-foreground/70",
          "data-disabled:cursor-not-allowed data-disabled:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    />
  )
}

function DatePickerTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DatePickerTriggerPrimitive>) {
  return (
    <DatePickerTriggerPrimitive
      className={withClass(
        cn(
          "grid size-7 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none [&_svg]:size-4",
          "transition-[color,background-color,scale] duration-[calc(200ms*var(--vs-speed,1))]",
          "hover:bg-foreground/[0.06] hover:text-[color:var(--date-picker-ink,var(--foreground))]",
          "data-open:bg-accent data-open:text-[color:var(--date-picker-ink,var(--foreground))]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <CalendarIcon />}
    </DatePickerTriggerPrimitive>
  )
}

function DatePickerHint({
  className,
  ...props
}: React.ComponentProps<typeof DatePickerHintPrimitive>) {
  return (
    <DatePickerHintPrimitive
      className={withClass("px-0.5 text-[12px] text-muted-foreground tabular-nums group-data-invalid/picker:text-destructive", className)}
      {...props}
    />
  )
}

function DatePickerClear({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DatePickerClearPrimitive>) {
  return (
    <DatePickerClearPrimitive
      className={withClass(
        cn(
          "grid size-6 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none [&_svg]:size-3.5",
          "transition-[color,background-color,opacity,scale] duration-[calc(150ms*var(--vs-speed,1))] ease-house",
          "hover:bg-foreground/[0.06] hover:text-[color:var(--date-picker-ink,var(--foreground))] active:scale-[calc(1-0.1*var(--vs-flourish,1))]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          "data-empty:pointer-events-none data-empty:scale-[calc(0.95-0.2*var(--vs-flourish,1))] data-empty:opacity-0",
          "data-disabled:pointer-events-none data-disabled:opacity-0 motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <XIcon />}
    </DatePickerClearPrimitive>
  )
}

function DatePickerPreset({
  className,
  ...props
}: React.ComponentProps<typeof DatePickerPresetPrimitive>) {
  return (
    <DatePickerPresetPrimitive
      className={withClass(
        cn(
          "inline-flex h-7 cursor-pointer items-center rounded-[8px] px-2.5 text-[12px] leading-none font-medium whitespace-nowrap text-muted-foreground outline-none select-none",
          "transition-[color,background-color,box-shadow,scale] duration-[calc(200ms*var(--vs-speed,1))]",
          "hover:bg-foreground/[0.05] hover:text-[color:var(--date-picker-ink,var(--foreground))]",
          "data-selected:bg-[var(--date-picker-face,var(--background))] data-selected:text-[color:var(--date-picker-ink,var(--foreground))] data-selected:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
          "dark:data-selected:bg-accent dark:data-selected:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
          "data-disabled:pointer-events-none data-disabled:opacity-40",
        ),
        className,
      )}
      {...props}
    />
  )
}

function DatePickerContent({
  className,
  children,
  sideOffset = 6,
  collisionPadding = 12,
  anchor,
  style,
  ...props
}: React.ComponentProps<typeof DatePickerContentPrimitive>) {
  const picker = React.useContext(PickerContext)
  return (
    <DatePickerContentPrimitive
      sideOffset={sideOffset}
      collisionPadding={collisionPadding}
      anchor={anchor ?? picker?.field ?? undefined}
      className={withClass(
        cn(
          "z-50 flex w-max flex-col gap-2 rounded-[var(--date-picker-radius,14px)] bg-[var(--date-picker-face,var(--popover))] p-3 text-[color:var(--date-picker-ink,var(--popover-foreground))] outline-none",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
          "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
    "data-[presentation=sheet]:m-0 data-[presentation=sheet]:w-auto! data-[presentation=sheet]:min-w-0! data-[presentation=sheet]:max-w-none! data-[presentation=sheet]:rounded-b-none",
    "data-[presentation=sheet]:pt-6 data-[presentation=sheet]:pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
    "data-[presentation=sheet]:after:pointer-events-none data-[presentation=sheet]:after:absolute data-[presentation=sheet]:after:top-2 data-[presentation=sheet]:after:left-1/2 data-[presentation=sheet]:after:h-1 data-[presentation=sheet]:after:w-9 data-[presentation=sheet]:after:-translate-x-1/2 data-[presentation=sheet]:after:rounded-full data-[presentation=sheet]:after:bg-foreground/15 data-[presentation=sheet]:after:content-['']",
          "data-[presentation=sheet]:items-center",
          calendarTheme,
        ),
        className,
      )}
      {...props} style={useSpeedStyle(style)}
    >
      {children ?? <CalendarMonths months={picker?.months ?? 1} />}
    </DatePickerContentPrimitive>
  )
}

export {
  CalendarDay,
  CalendarGrid,
  CalendarHeader,
  CalendarHeading,
  CalendarMonths,
  CalendarMonthSelect,
  CalendarNext,
  CalendarPrevious,
  CalendarWeekday,
  CalendarWeekdays,
  CalendarWeeks,
  CalendarYearSelect,
} from "@workspace/ui/components/voxshield/calendar"
export {
  DatePicker,
  DatePickerClear,
  DatePickerContent,
  DatePickerField,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
  createDatePickerController,
}
