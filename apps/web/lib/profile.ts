import type { DrillInput, DrillRecord, Place, Profile, ProfileInput } from "@workspace/drill/profile"
import type { ScriptId } from "@workspace/drill/types"

const PROFILE_KEY = "voxshield.profile"
const LOCATION_MS = 10_000

export type Loaded = {
  profile: Profile
  history: DrillRecord[]
  next: ScriptId
  summary: string | null
  saved: "postgres" | "memory"
}

let latest: Loaded | null = null

async function api<T = { status: string }>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  })
  if (response.status === 429) throw new Error("Too many tries, so wait a minute and try again")
  if (!response.ok) throw new Error("The profile could not be saved right now")
  return (await response.json()) as T
}

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage
  } catch {
    return null
  }
}

export const profileId = (): string | null => storage()?.getItem(PROFILE_KEY) ?? null

function remember(id: string | null) {
  if (id) storage()?.setItem(PROFILE_KEY, id)
  else storage()?.removeItem(PROFILE_KEY)
}

export const nextScript = (): ScriptId | null => latest?.next ?? null

export async function loadProfile(): Promise<Loaded | null> {
  const id = profileId()
  if (!id) return (latest = null)
  const response = await fetch("/api/profile/read", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
    cache: "no-store",
  })
  if (response.status === 404) {
    remember(null)
    return (latest = null)
  }
  if (!response.ok) throw new Error("The profile could not be loaded")
  return (latest = (await response.json()) as Loaded)
}

export async function saveProfile(input: ProfileInput): Promise<Profile> {
  const { profile } = await api<{ profile: Profile }>("/api/profile", { id: profileId(), profile: input })
  remember(profile.id)
  return profile
}

export async function deleteProfile(): Promise<void> {
  const id = profileId()
  if (id) await api("/api/profile/delete", { id }).catch(() => undefined)
  remember(null)
  latest = null
}

export async function recordDrill(drill: DrillInput): Promise<void> {
  const id = profileId()
  if (id) await api("/api/profile/drill", { id, drill })
}

export async function linkInvite(invite: string): Promise<void> {
  const loaded = latest ?? (await loadProfile())
  if (!loaded) return
  const { people, langs, slow, place, scripts } = loaded.profile
  await saveProfile({ people, langs, slow, place, scripts, invite })
}

function position(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: false,
      timeout: LOCATION_MS,
      maximumAge: 3_600_000,
    }),
  )
}

export async function findPlace(): Promise<Place> {
  if (typeof navigator === "undefined" || !navigator.geolocation) throw new Error("This browser cannot share its location")
  let point: GeolocationPosition
  try {
    point = await position()
  } catch {
    throw new Error("Location is blocked or unavailable, so type the area and city instead")
  }
  const { latitude: lat, longitude: lon } = point.coords
  const { place } = await api<{ place: Place }>("/api/place", { lat, lon }).catch(() => {
    throw new Error("The area could not be found, so type it instead")
  })
  return place
}
