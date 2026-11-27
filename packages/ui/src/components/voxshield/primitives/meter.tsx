"use client"

import {
  MeterIndicator as MeterIndicatorPart,
  MeterTrack as MeterTrackPart,
  MeterValue as MeterValuePart,
} from "@ui-sdk/react/meter"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"
import { Roll } from "@workspace/ui/lib/roll"

export * from "@ui-sdk/react/meter"

function MeterValue({ children, ...props }: React.ComponentProps<typeof MeterValuePart>) {
  return <MeterValuePart {...props}>{children ?? ((state) => <Roll text={state.text} />)}</MeterValuePart>
}

function MeterTrack({ className, ...props }: React.ComponentProps<typeof MeterTrackPart>) {
  return <MeterTrackPart className={withClass("overflow-hidden", className)} {...props} />
}

function MeterIndicator({ className, ...props }: React.ComponentProps<typeof MeterIndicatorPart>) {
  return (
    <MeterIndicatorPart
      className={withClass("block h-full [transition:width_calc(700ms*var(--vs-speed,1))_var(--ease-spring),background-color_calc(300ms*var(--vs-speed,1))_var(--ease-house)] motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

export { MeterIndicator, MeterTrack, MeterValue, Roll }
