import { sharedVoices } from "./lib/eleven.mjs"

const searches = {
  narrator: { accent: "indian", language: "en", gender: "female", use_cases: "narrative_story" },
  caller: { accent: "indian", language: "en", gender: "male", use_cases: "conversational" },
  parent: { accent: "indian", language: "en", age: "old" },
}

for (const [role, query] of Object.entries(searches)) {
  const voices = await sharedVoices(query)
  console.log(`\n${role}`)
  for (const voice of voices.sort((a, b) => (b.cloned_by_count ?? 0) - (a.cloned_by_count ?? 0)).slice(0, 8)) {
    console.log(
      [voice.name, voice.voice_id, voice.public_owner_id, voice.gender, voice.age, voice.descriptive, voice.use_case, voice.cloned_by_count, voice.preview_url].join(" | "),
    )
  }
}
