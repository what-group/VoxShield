import type * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

const HANDSET =
  "M3.4 14.2c4.6-4.3 12.6-4.3 17.2 0l-1.7 2.7a1.2 1.2 0 0 1-1.5.5l-2.6-1.1a1.2 1.2 0 0 1-.7-1.2l.1-1.6a9.6 9.6 0 0 0-4.4 0l.1 1.6a1.2 1.2 0 0 1-.7 1.2l-2.6 1.1a1.2 1.2 0 0 1-1.5-.5Z"

export function EndCallIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path d={HANDSET} className="fill-current" transform="translate(0 -2.2)" />
    </svg>
  )
}

export function AnswerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path d={HANDSET} className="fill-current" transform="rotate(-135 12 12) translate(0 -2.2)" />
    </svg>
  )
}

export function RingIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="none" className={className}>
      <path
        d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4"
        className="stroke-current"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function CallerAvatar({ live, className }: { live: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("relative grid size-11 shrink-0 place-items-center", className)}>
      {live &&
        [0, 1].map((ring) => (
          <span
            key={ring}
            style={{ animationDelay: `${ring * 900}ms` }}
            className="absolute inset-0 rounded-full border border-(--alarm) [animation:vs-wave_1.8s_ease-out_infinite] motion-reduce:hidden"
          />
        ))}
      <span
        className={cn(
          "grid size-full place-items-center rounded-full font-mono text-[0.95em] font-semibold transition-colors",
          live ? "bg-(--alarm) text-(--alarm-foreground)" : "bg-(--brand) text-(--brand-foreground)",
        )}
      >
        ?
      </span>
    </span>
  )
}

export function VoiceBars({ live, rest = "bg-(--brand)", className }: { live: boolean; rest?: string; className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-6 items-center gap-[3px]", className)}>
      {[0.5, 0.9, 0.6, 1, 0.7, 0.4].map((height, index) => (
        <span
          key={index}
          style={{ height: `${height * 100}%`, animationDelay: `${index * 110}ms` }}
          className={cn(
            "w-[3px] origin-center rounded-full transition-colors",
            live
              ? "bg-(--alarm) [animation:vs-voice_700ms_ease-in-out_infinite_alternate] motion-reduce:[animation:none]"
              : cn("scale-y-[0.2]", rest),
          )}
        />
      ))}
    </span>
  )
}

export function RoundButton({
  tone,
  label,
  children,
  className,
  ...props
}: React.ComponentProps<"button"> & { tone: "alarm" | "brand" | "plain"; label: string }) {
  return (
    <span className="flex flex-col items-center gap-2">
      <button
        type="button"
        aria-label={label}
        className={cn(
          "grid size-[4.5rem] cursor-pointer place-items-center rounded-full outline-none transition-[background-color,transform] duration-200 active:scale-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
          tone === "alarm" && "bg-(--alarm) text-(--alarm-foreground)",
          tone === "brand" && "bg-(--brand) text-(--brand-foreground)",
          tone === "plain" && "bg-muted text-foreground",
          className,
        )}
        {...props}
      >
        {children}
      </button>
      <span aria-hidden className="text-[14px] text-muted-foreground">
        {label}
      </span>
    </span>
  )
}
