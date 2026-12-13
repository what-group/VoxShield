import { base, en_IN, Faker } from "@faker-js/faker"

import type { Gender, Place } from "@workspace/drill/profile"

import type { People, Scenario } from "./scenarios"

const faker = new Faker({ locale: [en_IN, base] })

const NEIGHBOURS = ["The uncle from next door", "The family upstairs", "Your neighbour aunty", "The people in the next building"]

const surname = () => faker.person.lastName().split("-")[0] ?? ""

export function callerGender(seed: number): Gender {
  return ((seed >>> 7) & 1) === 1 ? "woman" : "man"
}

export function peopleFor(seed: number, place: Place | null = null, gender: Gender = callerGender(seed)): People {
  faker.seed(seed)
  const own = surname()
  const senior = surname()
  return {
    name: `${faker.person.firstName(gender === "woman" ? "female" : "male")} ${own}`,
    surname: own,
    senior: `${faker.helpers.arrayElement(["Mr.", "Mrs."])} ${senior}`,
    officer: senior,
    friend: faker.person.firstName("male"),
    ...where(place),
    neighbour: faker.helpers.arrayElement(NEIGHBOURS),
  }
}

function where(place: Place | null): Pick<People, "city" | "local"> {
  const city = place?.city || faker.location.city().replace(/, India$/, "")
  return { city, local: place?.area || city }
}

export function castFor(scenario: Scenario, seed: number, place: Place | null = null): string {
  return scenario.cast(peopleFor(seed, place, callerGender(seed)))
}
