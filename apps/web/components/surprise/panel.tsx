"use client"

import * as React from "react"

import { SetupLabel } from "@workspace/blocks/setup"
import { Button } from "@workspace/ui/components/voxshield/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/voxshield/select"
import { Switch, SwitchThumb } from "@workspace/ui/components/voxshield/switch"
import { useTask } from "@/hooks/use-task"
import {
  api,
  pushSupported,
  parseSurprise,
  readNoSurprise,
  readSurprise,
  saveSurprise,
  subscribeSurprise,
} from "@/lib/surprise-client"
import { familyLink } from "@/lib/surprise-link"
import type { Enrolled } from "@/lib/surprise-types"

export type SurprisePlan = { calls: number; startHour: number; endHour: number; mix: boolean }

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

const never = () => () => {}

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
          render={<a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" />}
        >
          Send on WhatsApp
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
          disabled={busy}
          onClick={() =>
            run(async () => {
              await api("/api/surprise/ring", { id })
              return "This phone will ring in about 30 seconds"
            })
          }
        >
          Ring in 30 seconds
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
      <p role="status" className="text-[13px] text-muted-foreground empty:hidden">
        {message}
      </p>
    </>
  )
}

function Plan({ onEnrol }: { onEnrol: (plan: SurprisePlan) => void }) {
  const [calls, setCalls] = React.useState("2")
  const [hours, setHours] = React.useState("10-19")
  const [mix, setMix] = React.useState(true)
  const range = HOURS.find((item) => item.value === hours) ?? HOURS[0]!
  return (
    <>
      <p className="text-[13px] text-muted-foreground">
        This phone rings during the next seven days at times nobody picked, after your parent agrees out loud
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Choice label="Number of calls" items={COUNTS} value={calls} onValue={setCalls} />
        <Choice label="Time of day" items={HOURS} value={hours} onValue={setHours} />
      </div>
      <label className="flex cursor-pointer items-center justify-between gap-4">
        <span className="flex flex-col gap-0.5">
          <span className="font-medium">Mix every script</span>
          <span className="text-[13px] text-muted-foreground">Turn this off to repeat only the call picked above</span>
        </span>
        <Switch checked={mix} onCheckedChange={setMix}>
          <SwitchThumb />
        </Switch>
      </label>
      <Button
        className="self-start"
        onClick={() => onEnrol({ calls: Number(calls), startHour: range.startHour, endHour: range.endHour, mix })}
      >
        Ask for their yes
      </Button>
    </>
  )
}

export function SurprisePanel({ onEnrol }: { onEnrol: (plan: SurprisePlan) => void }) {
  const stored = React.useSyncExternalStore(subscribeSurprise, readSurprise, readNoSurprise)
  const active = parseSurprise(stored)
  const supported = React.useSyncExternalStore(never, pushSupported, () => true)
  return (
    <section aria-labelledby="surprise-label" className="flex flex-col gap-3">
      <SetupLabel>
        <span id="surprise-label">Surprise calls</span>
      </SetupLabel>
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
        {!supported ? (
          <p className="text-[14px] text-muted-foreground">
            This browser cannot receive surprise calls. On an iPhone, add VoxShield to the home screen from the share menu
            and open it from there.
          </p>
        ) : active ? (
          <Active {...active} />
        ) : (
          <Plan onEnrol={onEnrol} />
        )}
      </div>
    </section>
  )
}
