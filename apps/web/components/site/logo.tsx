import type * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

const BUBBLE =
  "M9 3.5h22a6 6 0 0 1 6 6v11c0 8.4-7.6 14.6-17 18-2.6-.9-5-2.1-7.1-3.5L5 37.5l2.2-6.6C4.6 28 3 24.5 3 20.5v-11a6 6 0 0 1 6-6Z"
const CHECK = "M12.2 18.2l5.6 6.4L28.6 11.6"

export function LogoMark({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-8 shrink-0", className)} {...props}>
      <path d={BUBBLE} className="fill-(--brand)" />
      <path
        d={CHECK}
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-(--brand-foreground)"
      />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-[17px] font-semibold tracking-tight", className)}>
      <LogoMark className="size-7" />
      voxshield
    </span>
  )
}
