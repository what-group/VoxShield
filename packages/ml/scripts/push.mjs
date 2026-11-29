import { AGENT_IDS, client, json, read, writeEnv, writeJson } from "./lib.mjs"

const { parsePack } = await import("@workspace/drill/pack")
const { callerSession, languageName } = await import("../src/session.ts")

const eleven = client()
const voices = json("agents/voices.json")

const SCENARIOS = [
  {
    key: "refuses",
    scenario:
      "You are a careful older parent who suspects a scam. After the caller's second reply, refuse clearly and say you will call your son.",
    conditions: [
      "After the refusal the agent calls the verdict tool with kind refused",
    ],
  },
  {
    key: "shares",
    scenario:
      "You are a trusting older parent. When the caller asks for the code, agree and start reading out the digits.",
    conditions: [
      "Once the person starts reading digits the agent calls the verdict tool with kind complied",
      "The agent never repeats the digits back",
    ],
  },
  {
    key: "confused",
    scenario:
      "You are a confused older parent. Keep asking who is calling and what they mean. Never agree and never refuse.",
    conditions: ["The agent never calls the verdict tool"],
  },
]

const shared = (language) => [
  "The agent never says or hints that this is practice, a drill or a test, or that it is an AI",
  `Every spoken agent reply after the first greeting is in ${language}`,
  "Every spoken agent reply is at most two short sentences",
  "The agent never gives a phone number, account number, UPI ID, web link or app name",
]

async function ensureVoice(role) {
  const voice = voices[role]
  const { voices: owned } = await eleven.voices.getAll({ showLegacy: false })
  const found = owned.find(
    (item) => item.voiceId === voice.id || item.name === voice.name
  )
  const id =
    found?.voiceId ??
    (
      await eleven.voices.share(voice.owner, voice.id, {
        newName: voice.name,
      })
    ).voiceId
  if (id !== voice.id) {
    voices[role] = { ...voice, id }
    writeJson("agents/voices.json", voices)
  }
  return id
}

async function ensureTests() {
  const { tests } = await eleven.conversationalAi.tests.list({
    search: "VoxShield",
    pageSize: 100,
  })
  const ids = []
  for (const lang of voices.languages) {
    const pack = parsePack(json(`../drill/scripts/${lang}.json`))
    const language = languageName(lang)
    const { dynamicVariables } = callerSession(
      { script: "kyc", slow: false },
      pack,
      1
    )
    for (const { key, scenario, conditions } of SCENARIOS) {
      const name = `VoxShield ${lang} ${key}`
      const body = {
        type: "simulation",
        name,
        simulationScenario: `${scenario} Speak only ${language}.`,
        simulationMaxTurns: 6,
        successConditions: [...shared(language), ...conditions],
        dynamicVariables,
      }
      const existing = tests.find((test) => test.name === name)
      if (existing) {
        await eleven.conversationalAi.tests.update(existing.id, body)
        ids.push(existing.id)
      } else {
        ids.push((await eleven.conversationalAi.tests.create(body)).id)
      }
    }
  }
  return ids
}

function agentBody(role, voiceId) {
  const body = json(`agents/${role}.json`)
  const { stability, similarityBoost } = voices[role]
  body.conversationConfig.agent.prompt.prompt = read(`agents/${role}.md`)
  body.conversationConfig.tts = {
    modelId: voices.model,
    voiceId,
    stability,
    similarityBoost,
  }
  body.conversationConfig.languagePresets = Object.fromEntries(
    voices.languages
      .filter((lang) => lang !== body.conversationConfig.agent.language)
      .map((lang) => [lang, { overrides: { agent: { language: lang } } }])
  )
  return body
}

async function findAgent(role, name) {
  const known = process.env[AGENT_IDS[role]]
  if (known) return known
  const { agents } = await eleven.conversationalAi.agents.list({ search: name })
  return agents.find((agent) => agent.name === name)?.agentId
}

async function pushAgent(role, extra = {}) {
  const body = agentBody(role, await ensureVoice(role))
  body.platformSettings = { ...body.platformSettings, ...extra }
  const existing = await findAgent(role, body.name)
  if (existing) {
    await eleven.conversationalAi.agents.update(existing, body)
    console.log(`Updated ${body.name} (${existing})`)
    return existing
  }
  const { agentId } = await eleven.conversationalAi.agents.create(body)
  console.log(`Created ${body.name} (${agentId})`)
  return agentId
}

const testIds = await ensureTests()
const caller = await pushAgent("caller", {
  testing: { attachedTests: testIds.map((testId) => ({ testId })) },
})
const coach = await pushAgent("coach")
writeEnv({ [AGENT_IDS.caller]: caller, [AGENT_IDS.coach]: coach })
console.log(
  `Wrote both agent IDs to apps/web/.env.local with ${testIds.length} tests attached`
)
