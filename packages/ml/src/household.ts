import type { Person, Place, Profile } from "@workspace/drill/profile"

export type Household = Pick<Profile, "people" | "langs" | "place">

type Titles = { title: string; never: string; child: string; grandchild: string; them: string }

const TITLES: Record<NonNullable<Person["gender"]>, Titles> = {
  man: { title: "sir or uncle", never: "madam or aunty", child: "Papa", grandchild: "Dada or Nana", them: "him" },
  woman: { title: "madam or aunty", never: "sir or uncle", child: "Mummy", grandchild: "Dadi or Nani", them: "her" },
}

const NEUTRAL =
  'respectful words with no gender, such as "ji" and "aap" in Hindi, "neevu" or "avare" in Kannada, and in English a polite tone with no title'

const CORRECTED =
  'If they correct how you address them, such as "I am not sir", switch at once, say a quick "sorry, sorry", and carry on'

function describe(person: Person): string {
  const who = person.gender === "man" ? "a man" : person.gender === "woman" ? "a woman" : "someone"
  const age = person.age ? ` aged ${person.age}` : ""
  const name = person.name ? `${person.name}, ` : ""
  const titles = person.gender ? TITLES[person.gender] : null
  const call = titles
    ? ` (call ${titles.them} ${titles.title}${person.name ? `, or ${person.name} ji` : ""})`
    : person.name
      ? ` (call them ${person.name} ji)`
      : ""
  return `${name}${who}${age}${call}`
}

export function addressRules(household: Household | null): string {
  const people = household?.people ?? []
  const [only] = people
  const titles = people.length === 1 && only?.gender ? TITLES[only.gender] : null
  const lines = titles
    ? [
        `Call them ${titles.title}${only?.name ? `, or ${only.name} ji` : ""}. Never call them ${titles.never}, unless the voice tells you it is someone else`,
        only?.name ? "Do not ask their name, you already know it" : "Ask their name early and use it",
        `When you play family, call them ${titles.child}, or ${titles.grandchild} when you play their grandchild, and never ask their name`,
      ]
    : [
        `Until you know who you are talking to, never guess if they are a man or a woman from their voice, and never say sir, madam, uncle or aunty. Use ${NEUTRAL}`,
        people.length > 1
          ? "Once you know which person from home is on the line, call them the way the list under The people at home says"
          : 'Ask their name early and, once they say it, use it with "ji"',
        people.length > 1
          ? "When you play family, you are the child or grandchild of this home: call a man Papa, Dada or Nana and a woman Mummy, Dadi or Nani, going by who is on the line, and use no title until you know"
          : 'When you play family, do not say Mummy, Papa, Dadi or Nani. Talk to them with no title, as an upset child would, such as "listen, please" or "suno na", and never ask their name',
      ]
  return [...lines, CORRECTED].map((line) => `- ${line}`).join("\n")
}

function placeLine(place: Place | null): string {
  if (!place) return ""
  const where = place.area ? `${place.area}, ${place.city}` : place.city
  return `They live in ${where}. Your branch, office or station is the one for their area, so name it the way a local office would. Never make up a street or landmark`
}

function peopleLines(people: Person[]): string[] {
  const [only] = people
  if (people.length === 0 || !only) return []
  if (people.length === 1)
    return [
      `The phone belongs to ${describe(only)}`,
      "Someone else at home, such as a husband, wife, son or daughter, may pick up instead. When the voice says it is someone else, either ask for the person you want by name or carry on with whoever answered, and never guess their gender",
    ]
  return [
    `This phone is shared at home by: ${people.map(describe).join("; ")}`,
    `You do not know which of them picked up. Never guess from the voice. Early on, ask in a natural way, such as "Am I speaking with ${only.name || "the account holder"} ji?", and go by their answer`,
    "Whoever answers, you can carry on with them, or ask them to give the phone to the other person by name, the way callers ask for the account holder",
  ]
}

function languageLine(langs: string[], name: (lang: string) => string): string {
  if (langs.length < 2) return ""
  return `At home they speak ${langs.map(name).join(" and ")}. When they switch between these, follow them in your next turn`
}

const ALWAYS = [
  'When they say they are giving the phone to someone or calling someone, such as "ek minute, unko deta hoon" or "wait, let me call my husband", say a short "Haan ji, no problem, I will wait" and then say nothing at all until someone speaks again',
  "When a new voice comes on, greet them, say in one line who you are and why you are calling, and carry on from where you were. Do not start the story again or repeat the whole pitch",
  "When two people are on the line, or someone talks in the background, answer the one who is speaking to you, and keep the right name for each",
  'Older people often take a few seconds to answer, or say "hmm" or "haan" while they think. After you ask something, wait for them. Never answer your own question or fill a short pause',
]

export function householdRules(household: Household | null, name: (lang: string) => string): string {
  const lines = [
    ...peopleLines(household?.people ?? []),
    placeLine(household?.place ?? null),
    languageLine(household?.langs ?? [], name),
    ...ALWAYS,
  ].filter(Boolean)
  return lines.map((line) => `- ${line}`).join("\n")
}
