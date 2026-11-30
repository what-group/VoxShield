"use client"

import * as React from "react"

type Usage = { used: number; limit: number; remaining: number }
type CreditUsage = { total: Usage | null; production: Usage }

const number = new Intl.NumberFormat("en-US")

export function CreditsLeft({ floating = false }: { floating?: boolean }) {
  const [usage, setUsage] = React.useState<CreditUsage | null>(null)

  React.useEffect(() => {
    let active = true
    const refresh = async () => {
      try {
        const response = await fetch("/api/credits", { cache: "no-store" })
        if (!response.ok) throw new Error("Credit usage unavailable")
        const value = (await response.json()) as CreditUsage
        if (active) setUsage(value)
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

  return (
    <section
      aria-label="Credits left"
      className={`flex flex-col gap-2 rounded-2xl bg-card p-4 ring-1 ring-border ${floating ? "fixed bottom-4 right-4 z-50 w-[min(24rem,calc(100vw-2rem))] shadow-lg" : ""}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-wide">CREDITS LEFT</h2>
        {usage ? <span className="text-sm tabular-nums">{number.format(usage.production.remaining)} / {number.format(usage.production.limit)}</span> : null}
      </div>
      {usage ? (
        <>
          <div
            role="progressbar"
            aria-label="Production speech character usage"
            aria-valuemin={0}
            aria-valuemax={usage.production.limit}
            aria-valuenow={Math.min(usage.production.used, usage.production.limit)}
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width]"
              style={{ width: `${Math.min(100, (usage.production.used / usage.production.limit) * 100)}%` }}
            />
          </div>
          {usage.production.remaining === 0 ? (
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
