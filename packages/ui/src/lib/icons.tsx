import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

type IconProps = React.ComponentProps<"svg">

export function StrokeIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    />
  )
}

export function XIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </StrokeIcon>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m3.5 8.5 3 3 6-7" />
    </StrokeIcon>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m4 6 4 4 4-4" />
    </StrokeIcon>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M9.5 3.5 5 8l4.5 4.5" />
    </StrokeIcon>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M6.5 3.5 11 8l-4.5 4.5" />
    </StrokeIcon>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
      <path d="M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9c0 .97.78 1.75 1.75 1.75h.75" />
    </StrokeIcon>
  )
}

const swapIn = "transition-[opacity,scale,filter] duration-[calc(420ms*var(--vs-speed,1))] ease-pop motion-reduce:transition-none!"
const swapOut = "transition-[opacity,scale,filter] duration-[calc(160ms*var(--vs-speed,1))] ease-house motion-reduce:transition-none!"

export function CopyStateIcon({ copied, className }: { copied: boolean; className?: string }) {
  return (
    <span className="grid place-items-center *:[grid-area:1/1]">
      <style href="vs-copy-tick" precedence="default">
        {"@keyframes vs-copy-tick{from{stroke-dashoffset:1}}"}
      </style>
      <CopyIcon className={cn(className, copied ? cn(swapOut, "scale-[calc(1-0.5*var(--vs-flourish,1))] opacity-0 blur-[calc(3px*var(--vs-flourish,1))]") : swapIn)} />
      <StrokeIcon strokeWidth="1.75" className={cn(className, copied ? swapIn : cn(swapOut, "scale-[calc(1-0.4*var(--vs-flourish,1))] opacity-0"))}>
        {copied && (
          <path
            d="M3.5 8.5 6.5 11.5 12.5 4.75"
            pathLength={1}
            className="[stroke-dasharray:1] animate-[vs-copy-tick_calc(300ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_calc(80ms*var(--vs-speed,1)*var(--vs-flourish,1))_backwards] motion-reduce:animate-none"
          />
        )}
      </StrokeIcon>
    </span>
  )
}
