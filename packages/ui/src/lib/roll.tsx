import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

type RollProps = {
  text: string
  className?: string
  duration?: number
  stagger?: number
}

export function Roll({ text, className, duration = 500, stagger = 0 }: RollProps) {
  const chars = text.split("")
  const timing = { "--vs-roll-ms": `${duration}ms`, "--vs-roll-stagger": `${stagger}ms` } as React.CSSProperties
  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        data-slot="roll"
        data-roll=""
        aria-hidden
        style={timing}
        className={cn("inline-flex h-[1lh] overflow-hidden whitespace-pre tabular-nums", className)}
      >
        {chars.map((c, i) => {
          const key = chars.length - i
          return /\d/.test(c) ? (
            <span
              key={key}
              style={{ "--d": Number(c), "--k": key } as React.CSSProperties}
              className="flex flex-col transition-[translate] duration-[calc(var(--vs-roll-ms)*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring [transition-delay:calc(min(var(--k),8)*var(--vs-roll-stagger)*var(--vs-speed,1)*var(--vs-flourish,1))] [translate:0_calc(var(--d)*-1lh)] motion-reduce:transition-none!"
            >
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d} className="h-[1lh]">
                  {d}
                </span>
              ))}
            </span>
          ) : (
            <span key={key}>{c}</span>
          )
        })}
      </span>
    </>
  )
}
