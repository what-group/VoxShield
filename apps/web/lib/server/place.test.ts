import { expect, test, vi } from "vitest"

import { lookUpPlace, parsePoint, placeFrom } from "@/lib/server/place"

test("coordinates are rounded to about a kilometre before they leave the server", () => {
  expect(parsePoint({ lat: 12.93456, lon: 77.58321 })).toEqual({ lat: 12.93, lon: 77.58 })
  expect(parsePoint({ lat: 120, lon: 0 })).toBeNull()
  expect(parsePoint({ lat: "12" })).toBeNull()
})

test("only the area and city names come back", () => {
  const body = { address: { suburb: "Jayanagar", city: "Bengaluru", postcode: "560041", road: "11th Main Road" } }
  expect(placeFrom(body)).toEqual({ area: "Jayanagar", city: "Bengaluru" })
  expect(placeFrom({ address: { town: "Udupi" } })).toEqual({ area: "", city: "Udupi" })
  expect(placeFrom({ address: { road: "NH 66" } })).toBeNull()
})

test("the lookup sends only the rounded point", async () => {
  const fetcher = vi.fn(async (_url: URL | RequestInfo, _init?: RequestInit) =>
    Response.json({ address: { neighbourhood: "Koramangala", city: "Bengaluru" } }),
  )
  expect(await lookUpPlace({ lat: 12.93, lon: 77.62 }, fetcher as unknown as typeof fetch)).toEqual({
    area: "Koramangala",
    city: "Bengaluru",
  })
  const sent = String(fetcher.mock.calls[0]?.[0])
  expect(sent).toContain("lat=12.93")
  expect(sent).toContain("lon=77.62")
})
