"use client"

export * from "@workspace/ui/components/voxshield/primitives/preferences"

import type { Preference } from "@ui-sdk/core"
import * as React from "react"

import {
  motionStyle,
  type MotionStylePreference,
  type MotionStyleValue,
  Preferences,
  usePreference,
} from "@workspace/ui/components/voxshield/primitives/preferences"
import { cn } from "@workspace/ui/lib/utils"
import { SegmentedControl, SegmentedControlItem } from "@workspace/ui/components/voxshield/segmented-control"

const words = (value: string) => value.replace(/[-_]+/g, " ").replace(/^./, (first) => first.toUpperCase())

function PreferenceSwitcher<Value extends string>({
  preference,
  labels,
  className,
  style,
  ...props
}: Omit<React.ComponentProps<typeof SegmentedControl>, "value" | "defaultValue" | "onValueChange" | "children"> & {
  preference: Preference<Value>
  labels?: Partial<Record<Value, React.ReactNode>>
}) {
  const { value } = usePreference(preference)
  const theme = {
    "--segmented-control-track": "var(--preferences-track,var(--muted))",
    "--segmented-control-key": "var(--preferences-key,var(--vs-preferences-key))",
    "--segmented-control-ink": "var(--preferences-ink,var(--muted-foreground))",
    "--segmented-control-selected-ink": "var(--preferences-selected-ink,var(--foreground))",
    "--segmented-control-height": "var(--preferences-height,2rem)",
    "--segmented-control-radius": "var(--preferences-radius,12px)",
    "--segmented-control-key-radius": "var(--preferences-key-radius,9px)",
    "--segmented-control-gap": "var(--preferences-gap,0.125rem)",
  } as React.CSSProperties
  const appearance = "[--vs-preferences-key:var(--background)] dark:[--vs-preferences-key:var(--accent)]"
  const control = (
    <SegmentedControl
      value={value}
      onValueChange={(next, details) => {
        if (next) preference.set(next as Value, { reason: "press", event: details.event })
      }}
      {...props}
      className={typeof className === "function" ? (state) => cn(appearance, className(state)) : cn(appearance, className)}
      style={typeof style === "function" ? (state) => ({ ...theme, ...style(state) }) : { ...theme, ...style }}
    >
      {preference.values.map((option) => (
        <SegmentedControlItem key={option} value={option}>
          {labels?.[option] ?? words(option)}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
  return preference.global ? <Preferences preferences={[preference]}>{control}</Preferences> : control
}

const motionLabels: Record<MotionStyleValue, string> = {
  subtle: "Subtle",
  calm: "Calm",
  springy: "Springy",
  snappy: "Snappy",
  playful: "Playful",
}

function MotionStyleSwitcher({
  preference = motionStyle,
  "aria-label": ariaLabel = "Motion style",
  ...props
}: Omit<React.ComponentProps<typeof PreferenceSwitcher<MotionStyleValue>>, "preference" | "labels"> & {
  preference?: MotionStylePreference
}) {
  return <PreferenceSwitcher preference={preference} labels={motionLabels} aria-label={ariaLabel} {...props} />
}

export {
  createMotionStyle,
  MotionStyle,
  motionStyle,
  type MotionStylePreference,
  motionStyles,
  type MotionStyleValue,
  Preferences,
  type PreferencesProps,
  usePreference,
} from "@workspace/ui/components/voxshield/primitives/preferences"
export { MotionStyleSwitcher, PreferenceSwitcher }
