"use client"

import { createParts, type PartProps, usePart } from "@ui-sdk/react/primitive"
import type { StateOf } from "@ui-sdk/core"
import * as React from "react"

import { nativeSelect, type NativeSelectOptions } from "@workspace/ui/components/voxshield/core/native-select-core"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const {
  Root: NativeSelectRoot,
  Control: NativeSelectControlPart,
  Icon: NativeSelectIconPart,
  Option: NativeSelectOptionPart,
  Optgroup: NativeSelectOptGroupPart,
} = createParts(nativeSelect, {
  root: "div",
  control: "select",
  icon: "span",
  option: "option",
  optgroup: "optgroup",
})

const keyframes =
  "@keyframes vs-native-select-in{from{opacity:0;translate:0 .75em;filter:blur(3px)}}" +
  "@keyframes vs-native-select-out{to{opacity:0;translate:0 -.75em;filter:blur(3px)}}" +
  "@keyframes vs-native-select-dip{40%{translate:0 3px}}"

const ringMotion = cn(
  "outline-offset-[calc(10px*var(--vs-flourish,1))] focus-visible:outline-offset-0",
  "[transition:outline-offset_calc(160ms*var(--vs-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--vs-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--vs-speed,1)),box-shadow_calc(150ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(150ms*var(--vs-speed,1))_var(--ease-house)]",
  "focus-visible:[transition:outline-offset_calc((150ms+750ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--vs-flourish,1))*var(--vs-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(150ms*var(--vs-speed,1))_var(--ease-house)]",
  "motion-reduce:[transition:none]!",
)

function NativeSelectControl({ className, ...props }: React.ComponentProps<typeof NativeSelectControlPart>) {
  return (
    <NativeSelectControlPart
      className={withClass(
        cn(
          "w-full min-w-0 appearance-none text-transparent", ringMotion,
        ),
        className,
      )}
      {...props}
    />
  )
}

function NativeSelectValue({
  className,
  ...props
}: PartProps<"span", StateOf<typeof nativeSelect, "value">>) {
  return usePart(
    nativeSelect,
    "value",
    {},
    {
      ...props,
      className: withClass("pointer-events-none absolute inset-0 grid items-center overflow-hidden *:[grid-area:1/1] *:truncate", className),
      children: (state) => (
        <>
          {state.changes > 0 && state.previous ? (
            <span
              key={`out-${state.changes}`}
              data-slot="native-select-value-previous"
              className="animate-[vs-native-select-out_calc(220ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_forwards] motion-reduce:hidden"
            >
              {state.previous}
            </span>
          ) : null}
          <span
            key={`in-${state.changes}`}
            className={cn(
              state.changes > 0 &&
                "animate-[vs-native-select-in_calc(480ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_both] motion-reduce:animate-none",
            )}
          >
            {state.label}
          </span>
        </>
      ),
    },
    "span",
  )
}

function ChevronDown() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4.5 6.25 3.5 3.5 3.5-3.5" />
    </svg>
  )
}

function NativeSelectIcon({ className, children, ...props }: React.ComponentProps<typeof NativeSelectIconPart>) {
  return (
    <NativeSelectIconPart className={withClass("pointer-events-none absolute grid place-items-center", className)} {...props}>
      {children ?? <ChevronDown />}
    </NativeSelectIconPart>
  )
}

function NativeSelectOption({ className, ...props }: React.ComponentProps<typeof NativeSelectOptionPart>) {
  return <NativeSelectOptionPart className={withClass("bg-[Canvas] text-[CanvasText]", className)} {...props} />
}

function NativeSelectOptGroup({ className, ...props }: React.ComponentProps<typeof NativeSelectOptGroupPart>) {
  return <NativeSelectOptGroupPart className={withClass("bg-[Canvas] text-[CanvasText]", className)} {...props} />
}

type NativeSelectProps = NativeSelectOptions &
  Omit<React.ComponentProps<typeof NativeSelectControlPart>, keyof NativeSelectOptions> & {
    wrapperClassName?: string
    valueClassName?: string
    iconClassName?: string
    icon?: React.ReactNode
  }

function NativeSelect({
  value,
  defaultValue,
  onValueChange,
  size,
  disabled,
  invalid,
  wrapperClassName,
  valueClassName,
  iconClassName,
  icon,
  ...props
}: NativeSelectProps) {
  return (
    <NativeSelectRoot
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      size={size}
      disabled={disabled}
      invalid={invalid}
      className={cn(
        "group/native-select relative isolate",
        "[transition:scale_calc(260ms*var(--vs-speed,1))_var(--ease-pop)] not-data-disabled:has-[select:active]:scale-[calc(1-0.015*var(--vs-flourish,1))] not-data-disabled:has-[select:active]:[transition-duration:calc(100ms*var(--vs-speed,1))]",
        "motion-reduce:[transition:none]!",
        wrapperClassName,
      )}
    >
      <style href="vs-native-select" precedence="default">
        {keyframes}
      </style>
      <NativeSelectControl {...props} />
      <NativeSelectValue className={valueClassName} />
      <NativeSelectIcon className={iconClassName}>
        {(state) =>
          icon ?? (
            <span
              key={state.changes}
              className={cn(
                "grid place-items-center",
                state.changes > 0 &&
                  "animate-[vs-native-select-dip_calc(420ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)] motion-reduce:animate-none",
              )}
            >
              <ChevronDown />
            </span>
          )
        }
      </NativeSelectIcon>
    </NativeSelectRoot>
  )
}

export { NativeSelect, NativeSelectControl, NativeSelectIcon, NativeSelectOptGroup, NativeSelectOption, NativeSelectRoot, NativeSelectValue }
