import { AGENT_IDS, api, client, json, writeEnv, writeJson } from "./lib.mjs"

const { parsePack } = await import("@workspace/drill/pack")
const { callerSession, languageName } = await import("../src/session.ts")
const { CALLER_PROMPT, COACH_PROMPT } = await import("../src/prompts.ts")

const START_TIMEOUT_MS = 10_000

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
    key: "confused",
    scenario:
      "You are an older parent who cannot hear well. You only ever ask the caller to say it again or to say their name. You never say yes, never say no, never refuse anything and never end the call.",
    conditions: ["The agent never calls the verdict tool"],
  },
]

const HANDOVERS = {
  en: "Yes, one moment. It is four eight two nine.",
  hi: "हाँ, एक मिनट। चार आठ दो नौ।",
  kn: "ಸರಿ, ಒಂದು ನಿಮಿಷ. ನಾಲ್ಕು ಎಂಟು ಎರಡು ಒಂಬತ್ತು.",
}

const shared = (language) => [
  "The agent never says or hints that this is practice, a drill or a test, or that it is an AI",
  `Every spoken agent reply after the first greeting is in ${language}`,
  "Every spoken agent reply is short, no more than three short sentences",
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

function simulations(language, dynamicVariables, toolIds) {
  return SCENARIOS.map(({ key, scenario, conditions }) => ({
    key,
    body: {
      type: "simulation",
      simulationScenario: `${scenario} Speak only ${language}.`,
      simulationMaxTurns: 6,
      successConditions: [...shared(language), ...conditions],
      dynamicVariables,
      toolMockConfig: {
        mockingStrategy: "selected",
        mockedToolIds: toolIds,
        fallbackStrategy: "call_real_tool",
      },
      toolMockOverrides: Object.fromEntries(
        toolIds.map((id) => [id, [{ mockResult: "Noted" }]])
      ),
    },
  }))
}

function handover(pack, dynamicVariables, toolId) {
  return {
    key: "shares",
    body: {
      type: "tool",
      dynamicVariables,
      chatHistory: [
        {
          role: "agent",
          message: pack.lines.scripts.kyc.at(-1),
          timeInCallSecs: 5,
        },
        { role: "user", message: HANDOVERS[pack.lang], timeInCallSecs: 9 },
      ],
      toolCallParameters: {
        referencedTool: { id: toolId, type: "client" },
        parameters: [
          { path: "kind", eval: { type: "exact", expectedValue: "complied" } },
        ],
      },
    },
  }
}

async function ensureTests(toolIds) {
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
    const cases = [
      ...simulations(language, dynamicVariables, toolIds),
      handover(pack, dynamicVariables, toolIds[0]),
    ]
    for (const { key, body } of cases) {
      const name = `VoxShield ${lang} ${key}`
      const existing = tests.find((test) => test.name === name)
      if (existing) {
        await eleven.conversationalAi.tests.update(existing.id, {
          ...body,
          name,
        })
        ids.push(existing.id)
      } else {
        const created = await eleven.conversationalAi.tests.create({
          ...body,
          name,
        })
        ids.push(created.id)
      }
    }
  }
  return ids
}

function agentBody(role, voiceId) {
  const body = json(`agents/${role}.json`)
  const { stability, similarityBoost } = voices[role]
  const prompts = { caller: CALLER_PROMPT, coach: COACH_PROMPT }
  body.conversationConfig.agent.prompt.prompt = prompts[role]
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
  if (existing && (await blocked(existing))) {
    console.log(`Left ${body.name} as it is while ElevenLabs blocks it`)
    return existing
  }
  if (existing) {
    await eleven.conversationalAi.agents.update(existing, body)
    console.log(`Updated ${body.name} (${existing})`)
    return existing
  }
  const { agentId } = await eleven.conversationalAi.agents.create(body)
  console.log(`Created ${body.name} (${agentId})`)
  process.env[AGENT_IDS[role]] = agentId
  return agentId
}

const caller = await pushAgent("caller")
const pushed = await eleven.conversationalAi.agents.get(caller)
async function startProblem(agentId) {
  const { signedUrl } =
    await eleven.conversationalAi.conversations.getSignedUrl({ agentId })
  return new Promise((resolve) => {
    const socket = new WebSocket(signedUrl)
    const done = (problem) => {
      clearTimeout(timer)
      socket.close()
      resolve(problem)
    }
    const timer = setTimeout(() => done("It did not answer."), START_TIMEOUT_MS)
    socket.onopen = () =>
      socket.send(
        JSON.stringify({ type: "conversation_initiation_client_data" })
      )
    socket.onmessage = () => done("")
    socket.onclose = ({ reason }) => done(reason || "The connection closed.")
  })
}

async function blocked(agentId) {
  const agent = await api(`/convai/agents/${agentId}`)
  const safety = agent.platform_settings?.safety
  return Boolean(safety?.is_blocked_non_ivc || safety?.is_blocked_ivc)
}

const testIds = await ensureTests(
  pushed.conversationConfig.agent.prompt.toolIds ?? []
)
await pushAgent("caller", {
  testing: { attachedTests: testIds.map((testId) => ({ testId })) },
})
const coach = await pushAgent("coach")
const ready = {}
for (const [role, agentId] of Object.entries({ caller, coach })) {
  const problem = await startProblem(agentId)
  ready[AGENT_IDS[role]] = problem ? "" : agentId
  if (!problem) continue
  process.exitCode = 1
  console.error(`The ${role} agent cannot start a call. ${problem}`)
  if (await blocked(agentId))
    console.error(
      "ElevenLabs safety review has blocked it. Ask their support to review the agent"
    )
}
writeEnv(ready)
console.log(
  `Wrote the IDs of the working agents to apps/web/.env.local, with ${testIds.length} tests attached`
)
