import { base, en_IN, Faker } from "@faker-js/faker"

import type { ScriptId } from "@workspace/drill/types"

const faker = new Faker({ locale: [en_IN, base] })

const NEIGHBOURS = ["The uncle from next door", "The family upstairs", "Your neighbour aunty", "The people in the next building"]

type People = {
  name: string
  surname: string
  senior: string
  officer: string
  friend: string
  city: string
  neighbour: string
}

const CASTS: Record<ScriptId, (people: People) => string> = {
  kyc: ({ name, senior, city, neighbour }) =>
    `Your name is ${name}, from the KYC cell of their bank's ${city} branch. Your branch manager is ${senior}. ${neighbour} already updated their KYC with you this morning.`,
  power: ({ name, senior, city, neighbour }) =>
    `Your name is ${name}, from the electricity board's ${city} section office. Your assistant engineer is ${senior}, and the lineman is already on the way to their area. ${neighbour} paid the fee and kept their power.`,
  arrest: ({ surname, officer, city }) =>
    `You are Sub Inspector ${surname} from the cyber crime police station in ${city}. Your senior officer is DCP ${officer}. The parcel was booked from ${city} and stopped at the airport.`,
  family: ({ friend, city }) =>
    `You are calling from your friend ${friend}'s phone. The accident happened near ${city}, and the police are holding you at the local station. ${friend} is standing next to you.`,
}

const surname = () => faker.person.lastName().split("-")[0] ?? ""

export function castFor(script: ScriptId, seed: number): string {
  faker.seed(seed)
  const own = surname()
  const senior = surname()
  return CASTS[script]({
    name: `${faker.person.firstName("male")} ${own}`,
    surname: own,
    senior: `${faker.helpers.arrayElement(["Mr.", "Mrs."])} ${senior}`,
    officer: senior,
    friend: faker.person.firstName("male"),
    city: faker.location.city().replace(/, India$/, ""),
    neighbour: faker.helpers.arrayElement(NEIGHBOURS),
  })
}
