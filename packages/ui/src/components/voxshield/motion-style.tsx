"use client"

export * from "@workspace/ui/components/voxshield/primitives/motion-style"


import * as React from "react"

import { MotionStyleSwitcher as MotionStyleSwitcherPart } from "@workspace/ui/components/voxshield/preferences"

export {
  createMotionStyle,
  MotionStyle,
  motionStyle,
  type MotionStylePreference,
  motionStyles,
  type MotionStyleValue,
} from "@workspace/ui/components/voxshield/preferences"

function MotionStyleSwitcher({ style, ...props }: React.ComponentProps<typeof MotionStyleSwitcherPart>) {
  const theme = {
    "--preferences-track": "var(--motion-style-track,var(--muted))",
    "--preferences-key": "var(--motion-style-key,var(--vs-preferences-key))",
    "--preferences-ink": "var(--motion-style-ink,var(--muted-foreground))",
    "--preferences-selected-ink": "var(--motion-style-selected-ink,var(--foreground))",
    "--preferences-height": "var(--motion-style-height,2rem)",
    "--preferences-radius": "var(--motion-style-radius,12px)",
    "--preferences-key-radius": "var(--motion-style-key-radius,9px)",
    "--preferences-gap": "var(--motion-style-gap,0.125rem)",
  } as React.CSSProperties
  return <MotionStyleSwitcherPart {...props} style={typeof style === "function" ? (state) => ({ ...theme, ...style(state) }) : { ...theme, ...style }} />
}

export { MotionStyleSwitcher }
