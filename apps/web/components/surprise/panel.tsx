"use client"

import * as React from "react"

import { SetupLabel } from "@workspace/blocks/setup"
import { SCRIPT_IDS, type LanguagePack } from "@workspace/drill/types"
import { Button } from "@workspace/ui/components/voxshield/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/voxshield/select"
import { useTask } from "@/hooks/use-task"
import {
  api,
  pushSupported,
  parseSurprise,
  readNoSurprise,
  readSurprise,
  saveSurprise,
  subscribePush,
  subscribeSurprise,
} from "@/lib/surprise/client"
import { linkInvite } from "@/lib/profile"
import { familyLink } from "@/lib/surprise/link"
import type { Enrolled } from "@/lib/surprise/types"
import { closeMic, openMic } from "@/lib/voice/device"

const HOURS = [
  { value: "10-19", label: "10 am to 7 pm", startHour: 10, endHour: 19 },
  { value: "9-12", label: "9 am to noon", startHour: 9, endHour: 12 },
  { value: "17-20", label: "5 pm to 8 pm", startHour: 17, endHour: 20 },
]

const COUNTS = [
  { value: "1", label: "1 call" },
  { value: "2", label: "2 calls" },
  { value: "3", label: "3 calls" },
]

const SOON = "This phone rings at a random moment in the next two minutes, so keep this page open"

const never = () => () => {}

async function allowMic() {
  const stream = await openMic()
  if (!stream) throw new Error("Allow the microphone for this site, so your parent can talk to the caller")
  closeMic(stream)
}

function Choice({
  label,
  items,
  value,
  onValue,
}: {
  label: string
  items: { value: string; label: string }[]
  value: string
  onValue: (value: string) => void
}) {
  return (
    <Select items={items} value={value} onValueChange={(next) => next && onValue(String(next))}>
      <SelectTrigger className="h-11 w-full" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function Status({ message }: { message: string }) {
  return (
    <p role="status" className="text-[13px] text-muted-foreground empty:hidden">
      {message}
    </p>
  )
}

function Active({ id, invite }: Enrolled) {
  const { busy, message, run } = useTask()
  const link = familyLink(window.location.origin, invite)
  const text = `Open this on your phone to hear how my practice scam calls go ${link}`
  return (
    <>
      <p className="font-medium">Surprise calls are on for this phone</p>
      <p className="text-[13px] text-muted-foreground">
        Send the family link to a son or daughter, so their phone is told how each call went
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="primary"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await allowMic()
              await api("/api/surprise/ring", { id })
              return SOON
            })
          }
        >
          Ring me soon
        </Button>
        <Button render={<a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" />}>
          Send family link on WhatsApp
        </Button>
        <Button
          onClick={() =>
            run(async () => {
              await navigator.clipboard.writeText(link)
              return "Family link copied"
            })
          }
        >
          Copy family link
        </Button>
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await api("/api/surprise", { id }, "DELETE")
              saveSurprise(null)
            })
          }
        >
          Turn off
        </Button>
      </div>
      <Status message={message} />
    </>
  )
}

function Plan({ pack, slow, pushKey }: { pack: LanguagePack; slow: boolean; pushKey: string }) {
  const { busy, message, run } = useTask()
  const [calls, setCalls] = React.useState("2")
  const [hours, setHours] = React.useState("10-19")
  const range = HOURS.find((item) => item.value === hours) ?? HOURS[0]!
  const enrol = async () => {
    await allowMic()
    const subscription = await subscribePush(pushKey)
    const previous = parseSurprise(readSurprise())
    const surprise = await api<Enrolled>("/api/surprise", {
      subscription,
      lang: pack.lang,
      slow,
      scripts: SCRIPT_IDS,
      calls: Number(calls),
      startHour: range.startHour,
      endHour: range.endHour,
      offset: new Date().getTimezoneOffset(),
    })
    saveSurprise(surprise)
    void linkInvite(surprise.invite).catch(console.error)
    if (previous) await api("/api/surprise", { id: previous.id }, "DELETE").catch(console.error)
  }
  return (
    <>
      <p className="text-[13px] text-muted-foreground">
        Read this to your parent first. Turning calls on means they agree to it
      </p>
      <p className="rounded-xl bg-background p-4 text-lg text-pretty ring-1 ring-border" lang={pack.lang}>
        {pack.lines.surprise}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Choice label="Number of calls" items={COUNTS} value={calls} onValue={setCalls} />
        <Choice label="Time of day" items={HOURS} value={hours} onValue={setHours} />
      </div>
      <Button variant="primary" className="self-start" disabled={busy} onClick={() => run(enrol)}>
        They agree, turn calls on
      </Button>
      <Status message={message} />
    </>
  )
}

function Local({ pack, onRingSoon }: { pack: LanguagePack; onRingSoon: () => void }) {
  const { busy, message, run } = useTask()
  return (
    <>
      <p className="text-[14px] text-muted-foreground">
        This browser cannot ring while VoxShield is closed. On an iPhone, add VoxShield to the home screen from the share
        menu and open it from there. You can still get a call while this page stays open
      </p>
      <p className="rounded-xl bg-background p-4 text-lg text-pretty ring-1 ring-border" lang={pack.lang}>
        {pack.lines.surprise}
      </p>
      <Button
        variant="primary"
        className="self-start"
        disabled={busy}
        onClick={() =>
          run(async () => {
            await allowMic()
            onRingSoon()
            return SOON
          })
        }
      >
        They agree, ring me soon
      </Button>
      <Status message={message} />
    </>
  )
}

export function CallNow({ pack, onCall }: { pack: LanguagePack; onCall: () => void }) {
  const { busy, message, run } = useTask()
  return (
    <section aria-labelledby="now-label" className="flex flex-col gap-3">
      <SetupLabel>
        <span id="now-label">Try a call now</span>
      </SetupLabel>
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
        <p className="text-[14px] text-muted-foreground">
          The phone rings in a few seconds with a scam picked at random. Answer and talk back the way you would on a real
          call, in {new Intl.DisplayNames(["en"], { type: "language" }).of(pack.lang)}
        </p>
        <Button
          variant="primary"
          size="lg"
          className="h-14 self-start px-6 text-lg"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await allowMic()
              onCall()
              return "Ringing in a few seconds"
            })
          }
        >
          Call me now
        </Button>
        <Status message={message} />
      </div>
    </section>
  )
}

type Props = { pack: LanguagePack; slow: boolean; pushKey: string; onRingSoon: () => void }

export function SurprisePanel({ pack, slow, pushKey, onRingSoon }: Props) {
  const stored = React.useSyncExternalStore(subscribeSurprise, readSurprise, readNoSurprise)
  const active = parseSurprise(stored)
  const supported = React.useSyncExternalStore(never, pushSupported, () => true) && pushKey !== ""
  return (
    <section aria-labelledby="surprise-label" className="flex flex-col gap-3">
      <SetupLabel>
        <span id="surprise-label">Surprise calls</span>
      </SetupLabel>
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
        {!supported ? (
          <Local pack={pack} onRingSoon={onRingSoon} />
        ) : active ? (
          <Active {...active} />
        ) : (
          <Plan pack={pack} slow={slow} pushKey={pushKey} />
        )}
      </div>
    </section>
  )
}
