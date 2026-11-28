"use client"

import { SiteHeader } from "@workspace/blocks/header"
import { Button } from "@workspace/ui/components/voxshield/button"
import { useTask } from "@/hooks/use-task"
import { api, pushSupported, subscribePush } from "@/lib/surprise-client"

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
      </main>
    </>
  )
}
