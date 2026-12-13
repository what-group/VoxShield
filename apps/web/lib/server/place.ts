import { cleanPlace, type Place } from "@workspace/drill/profile"

const ENDPOINT = "https://nominatim.openstreetmap.org/reverse"
const TIMEOUT_MS = 5000
const AREA_KEYS = ["suburb", "neighbourhood", "quarter", "city_district", "residential", "village"]
const CITY_KEYS = ["city", "town", "municipality", "county", "state_district", "village"]

export type Point = { lat: number; lon: number }

export function parsePoint(body: unknown): Point | null {
  if (typeof body !== "object" || body === null) return null
  const { lat, lon } = body as Record<string, unknown>
  if (typeof lat !== "number" || typeof lon !== "number") return null
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null
  return { lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100 }
}

function first(address: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = cleanPlace(address[key])
    if (value) return value
  }
  return ""
}

export function placeFrom(body: unknown): Place | null {
  const address = typeof body === "object" && body !== null ? (body as { address?: unknown }).address : null
  if (typeof address !== "object" || address === null) return null
  const fields = address as Record<string, unknown>
  const city = first(fields, CITY_KEYS)
  if (!city) return null
  const area = first(fields, AREA_KEYS)
  return { area: area === city ? "" : area, city }
}

export async function lookUpPlace({ lat, lon }: Point, fetcher: typeof fetch = fetch): Promise<Place | null> {
  const url = new URL(ENDPOINT)
  url.search = new URLSearchParams({ format: "jsonv2", lat: String(lat), lon: String(lon), zoom: "14", "accept-language": "en" }).toString()
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://voxshield.app"
  const response = await fetcher(url, {
    headers: { "User-Agent": `VoxShield/0.1 (+${site})`, Referer: site },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) return null
  return placeFrom(await response.json())
}
