"use client"

import * as React from "react"

type Usage = { used: number; limit: number; remaining: number }
type CreditUsage = { total: Usage | null; production: Usage }

const number = new Intl.NumberFormat("en-US")

const left = ({ remaining, limit }: Usage) => `${number.format(remaining)} / ${number.format(limit)}`

function useProductionUsage(): Usage | null {
  const [usage, setUsage] = React.useState<Usage | null>(null)

  React.useEffect(() => {
    let active = true
    const refresh = async () => {
      try {
        const response = await fetch("/api/credits", { cache: "no-store" })
        if (!response.ok) throw new Error("Credit usage unavailable")
        const value = (await response.json()) as CreditUsage
        if (active) setUsage(value.production)
      } catch {
        if (active) setUsage(null)
      }
    }
    void refresh()
    const interval = setInterval(() => void refresh(), 60_000)
    return () => {
      active = false
      clearInterval(interval)
    }
  }, [])

  return usage
}

function Meter({ usage, className }: { usage: Usage; className: string }) {
  return (
    <div
      role="progressbar"
      aria-label="Production speech character usage"
      aria-valuemin={0}
      aria-valuemax={usage.limit}
      aria-valuenow={Math.min(usage.used, usage.limit)}
      className={`overflow-hidden rounded-full bg-muted ${className}`}
    >
      <div
        className="h-full rounded-full bg-primary transition-[width]"
        style={{ width: `${Math.min(100, (usage.used / usage.limit) * 100)}%` }}
      />
    </div>
  )
}

export function CreditsLeft({ compact = false }: { compact?: boolean }) {
  const usage = useProductionUsage()

  if (compact) {
    return (
      <section
        aria-label="Credits left"
        className="flex min-h-9 items-center gap-3 rounded-full bg-card px-4 ring-1 ring-border"
      >
        <span className="shrink-0 font-mono text-[12px] tracking-widest text-muted-foreground uppercase">Credits left</span>
        {usage ? (
          <>
            <Meter usage={usage} className="h-1.5 min-w-0 flex-1" />
            <span className="shrink-0 text-sm tabular-nums">{left(usage)}</span>
          </>
        ) : (
          <p role="status" className="min-w-0 truncate text-sm text-muted-foreground">
            Temporarily unavailable
          </p>
        )}
      </section>
    )
  }

  return (
    <section aria-label="Credits left" className="flex flex-col gap-2 rounded-2xl bg-card p-4 ring-1 ring-border">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-wide">CREDITS LEFT</h2>
        {usage ? <span className="text-sm tabular-nums">{left(usage)}</span> : null}
      </div>
      {usage ? (
        <>
          <Meter usage={usage} className="h-2" />
          {usage.remaining === 0 ? (
            <p role="status" className="text-xs text-muted-foreground">
              Calls still work. The phone reads its lines in this device&apos;s own voice until credits reset.
            </p>
          ) : null}
        </>
      ) : (
        <p role="status" className="text-xs text-muted-foreground">Credit usage is temporarily unavailable.</p>
      )}
    </section>
  )
}
