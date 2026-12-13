"use client"

import * as React from "react"

import { SiteHeader } from "@workspace/blocks/header"
import { RESULT_BADGES, SCRIPT_LABELS, resultHeadline } from "@workspace/drill/labels"
import type { DrillRecord } from "@workspace/drill/profile"
import { Badge } from "@workspace/ui/components/voxshield/badge"
import { Button } from "@workspace/ui/components/voxshield/button"
import { useTask } from "@/hooks/use-task"
import { api, pushSupported, subscribePush } from "@/lib/surprise/client"

const dates = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" })

type History = { history: DrillRecord[]; summary: string | null }

function useHistory(invite: string): History | null {
  const [history, setHistory] = React.useState<History | null>(null)
  React.useEffect(() => {
    if (!invite) return
    let live = true
    fetch("/api/profile/family", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invite }),
      cache: "no-store",
    })
      .then((response) => (response.ok ? (response.json() as Promise<History>) : null))
      .then((found) => live && setHistory(found), () => {})
    return () => {
      live = false
    }
  }, [invite])
  return history
}

function times(count: number): string {
  return count === 1 ? "once" : `${count} times`
}

function CallHistory({ invite }: { invite: string }) {
  const found = useHistory(invite)
  if (!found || found.history.length === 0) return null
  return (
    <section aria-labelledby="history" className="flex flex-col gap-3">
      <h2 id="history" className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">
        Their practice calls
      </h2>
      {found.summary && <p className="text-2xl leading-tight font-semibold text-balance">{found.summary}</p>}
      <ul className="flex flex-col divide-y divide-border rounded-2xl bg-card ring-1 ring-border">
        {found.history.map((drill) => (
          <li key={drill.at} className="flex flex-col gap-1.5 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">{SCRIPT_LABELS[drill.script]}</span>
              <Badge variant={RESULT_BADGES[drill.result]}>{resultHeadline(drill.result, drill.passReason)}</Badge>
            </div>
            <span className="text-[13px] text-muted-foreground">
              {dates.format(new Date(drill.at))}
              {drill.callerTurns > 0 && `, said no ${times(drill.refusals)} as the caller pushed ${times(drill.callerTurns)}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Family({ id, pushKey }: { id: string; pushKey: string }) {
  const { busy, message, run } = useTask()
  const join = () =>
    run(async () => {
      if (!pushSupported()) {
        return "This browser cannot receive results. On an iPhone, add VoxShield to the home screen and open it from there."
      }
      await api("/api/surprise/family", { id, subscription: await subscribePush(pushKey) })
      return "Done, this phone will be told how each practice call goes"
    })
  return (
    <>
      <SiteHeader cta={false} />
      <main className="mx-auto flex min-h-[70svh] max-w-lg flex-col gap-6 px-6 pt-12">
        <h1 className="font-(family-name:--font-display) text-5xl leading-none text-balance">
          Hear how your parent does
        </h1>
        <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
          {id && pushKey
            ? "Your parent gets practice scam calls this week. Turn on results here, and call them when one finishes."
            : "This link is incomplete, so ask for the family link again."}
        </p>
        {id && pushKey && (
          <Button variant="primary" size="lg" className="h-14 w-full text-lg" disabled={busy} onClick={join}>
            Get results on this phone
          </Button>
        )}
        <p role="status" className="empty:hidden">
          {message}
        </p>
        {id && <CallHistory invite={id} />}
      </main>
    </>
  )
}
