"use client"

import { Button } from "@workspace/ui/components/voxshield/button"
import { useTask } from "@/hooks/use-task"

export function Agreed({ onConfirm, onCancel }: { onConfirm: () => Promise<void>; onCancel: () => void }) {
  const { busy, message, run } = useTask()
  return (
    <main className="mx-auto flex min-h-svh max-w-lg flex-col justify-between gap-8 px-6 pt-16 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-5">
        <h1 className="font-(family-name:--font-display) text-6xl leading-none text-balance">They said yes</h1>
        <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
          Allow notifications on this phone so the practice calls can reach it
        </p>
        <p role="status" className="text-(--alarm) empty:hidden">
          {message}
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Button variant="primary" size="lg" className="h-16 w-full text-lg" disabled={busy} onClick={() => run(onConfirm)}>
          Turn on surprise calls
        </Button>
        <Button variant="ghost" size="lg" className="w-full" onClick={onCancel}>
          Not now
        </Button>
      </div>
    </main>
  )
}
