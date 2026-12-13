"use client"

import * as React from "react"

import { SetupLabel } from "@workspace/blocks/setup"
import { NAME_MAX } from "@workspace/drill/names"
import { MAX_PEOPLE, parseProfileInput, type Gender, type Profile } from "@workspace/drill/profile"
import { Button } from "@workspace/ui/components/voxshield/button"
import { Input } from "@workspace/ui/components/voxshield/input"
import { SegmentedControl, SegmentedControlItem } from "@workspace/ui/components/voxshield/segmented-control"

import { deleteProfile, findPlace, loadProfile, saveProfile, type Loaded } from "@/lib/profile"

type Draft = { name: string; age: string; gender: Gender | "unset" }

const EMPTY: Draft = { name: "", age: "", gender: "unset" }
const GENDER_LABELS: Record<Draft["gender"], string> = { man: "Man", woman: "Woman", unset: "Not set" }
const GENDER_OPTIONS = ["man", "woman", "unset"] as const

type Props = { lang: string; slow: boolean; onLoaded: (profile: Profile) => void }

const toDraft = (profile: Profile): Draft[] =>
  profile.people.map((person) => ({
    name: person.name,
    age: person.age ? String(person.age) : "",
    gender: person.gender ?? "unset",
  }))

function PersonFields({
  index,
  draft,
  onChange,
  onRemove,
}: {
  index: number
  draft: Draft
  onChange: (next: Draft) => void
  onRemove: (() => void) | null
}) {
  const label = index === 0 ? "Person who usually answers" : `Person ${index + 1} at home`
  return (
    <fieldset className="flex flex-col gap-3 rounded-xl bg-background p-4 ring-1 ring-border">
      <legend className="sr-only">{label}</legend>
      <div className="flex items-center justify-between gap-3">
        <span aria-hidden className="text-[13px] font-medium">
          {label}
        </span>
        {onRemove && (
          <Button variant="ghost" size="sm" onClick={onRemove}>
            Remove
          </Button>
        )}
      </div>
      <div className="grid grid-cols-[1fr_6rem] gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] text-muted-foreground">Name or nickname</span>
          <Input
            className="h-11"
            value={draft.name}
            maxLength={NAME_MAX}
            autoComplete="off"
            placeholder="Amma, Ramesh uncle"
            onChange={(event) => onChange({ ...draft, name: event.currentTarget.value })}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] text-muted-foreground">Age</span>
          <Input
            className="h-11"
            value={draft.age}
            inputMode="numeric"
            maxLength={3}
            autoComplete="off"
            onChange={(event) => onChange({ ...draft, age: event.currentTarget.value.replace(/\D/g, "") })}
          />
        </label>
      </div>
      <SegmentedControl
        className="w-full"
        aria-label={`Gender of ${draft.name || label.toLowerCase()}`}
        value={draft.gender}
        onValueChange={(value) => value && onChange({ ...draft, gender: value as Draft["gender"] })}
      >
        {GENDER_OPTIONS.map((value) => (
          <SegmentedControlItem key={value} value={value} className="min-w-0 flex-1">
            {GENDER_LABELS[value]}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </fieldset>
  )
}

export function ProfileForm({ lang, slow, onLoaded }: Props) {
  const [people, setPeople] = React.useState<Draft[]>([EMPTY])
  const [area, setArea] = React.useState("")
  const [city, setCity] = React.useState("")
  const [loaded, setLoaded] = React.useState<Loaded | null>(null)
  const [message, setMessage] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const loadedRef = React.useRef(onLoaded)
  React.useLayoutEffect(() => {
    loadedRef.current = onLoaded
  })

  React.useEffect(() => {
    let live = true
    loadProfile().then(
      (found) => {
        if (!live || !found) return
        setLoaded(found)
        setPeople(toDraft(found.profile))
        setArea(found.profile.place?.area ?? "")
        setCity(found.profile.place?.city ?? "")
        loadedRef.current(found.profile)
      },
      () => live && setMessage("The saved profile could not be loaded"),
    )
    return () => {
      live = false
    }
  }, [])

  const run = async (task: () => Promise<string>) => {
    setBusy(true)
    try {
      setMessage(await task())
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong")
    } finally {
      setBusy(false)
    }
  }

  const update = (index: number, next: Draft) => setPeople((all) => all.map((item, at) => (at === index ? next : item)))

  const save = () =>
    run(async () => {
      const others = loaded?.profile.langs.filter((item) => item !== lang) ?? []
      const input = parseProfileInput({
        people: people.map((draft) => ({
          name: draft.name,
          age: draft.age ? Number(draft.age) : null,
          gender: draft.gender === "unset" ? null : draft.gender,
        })),
        langs: [lang, ...others],
        slow,
        place: { area, city },
        scripts: loaded?.profile.scripts,
        invite: loaded?.profile.invite ?? null,
      })
      if (!input) return "Add a name, age or gender for at least one person"
      await saveProfile(input)
      const fresh = await loadProfile()
      setLoaded(fresh)
      return fresh?.saved === "memory"
        ? "Saved for now. DATABASE_URL is not set, so the server forgets it when it restarts"
        : "Saved. Every call on this phone uses it"
    })

  const locate = () =>
    run(async () => {
      const place = await findPlace()
      setArea(place.area)
      setCity(place.city)
      return place.area ? `Found ${place.area}, ${place.city}. Save to use it` : `Found ${place.city}. Save to use it`
    })

  const remove = () =>
    run(async () => {
      if (!window.confirm("Delete this profile and its call history? This cannot be undone.")) return ""
      await deleteProfile()
      setLoaded(null)
      setPeople([EMPTY])
      setArea("")
      setCity("")
      return "Profile deleted"
    })

  return (
    <section aria-labelledby="profile-label" className="flex flex-col gap-3">
      <SetupLabel>
        <span id="profile-label">About your parent</span>
      </SetupLabel>
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
        <p className="text-[13px] text-pretty text-muted-foreground">
          Optional. The caller uses this to talk to them the right way and to sound local. It never guesses from their
          voice. Never add bank names, account numbers, Aadhaar or phone numbers here
        </p>
        {loaded?.summary && (
          <p role="status" className="text-[15px] font-medium">
            {loaded.summary}
          </p>
        )}
        {people.map((draft, index) => (
          <PersonFields
            key={index}
            index={index}
            draft={draft}
            onChange={(next) => update(index, next)}
            onRemove={people.length > 1 ? () => setPeople((all) => all.filter((_, at) => at !== index)) : null}
          />
        ))}
        {people.length < MAX_PEOPLE && (
          <Button className="self-start" onClick={() => setPeople((all) => [...all, EMPTY])}>
            Add someone else who may pick up
          </Button>
        )}
        <div className="flex flex-col gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] text-muted-foreground">Area</span>
              <Input
                className="h-11"
                value={area}
                maxLength={40}
                autoComplete="off"
                placeholder="Jayanagar"
                onChange={(event) => setArea(event.currentTarget.value)}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] text-muted-foreground">City or town</span>
              <Input
                className="h-11"
                value={city}
                maxLength={40}
                autoComplete="off"
                placeholder="Bengaluru"
                onChange={(event) => setCity(event.currentTarget.value)}
              />
            </label>
          </div>
          <Button className="self-start" disabled={busy} onClick={locate}>
            Use this phone&apos;s location
          </Button>
          <p className="text-[13px] text-pretty text-muted-foreground">
            Only the area and city are kept, never the exact location. The caller names a branch or office there
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={busy} onClick={save}>
            Save profile
          </Button>
          {loaded && (
            <Button variant="ghost" disabled={busy} onClick={remove}>
              Delete profile
            </Button>
          )}
        </div>
        {message && (
          <p role="status" className="text-[13px] text-pretty">
            {message}
          </p>
        )}
      </div>
    </section>
  )
}
