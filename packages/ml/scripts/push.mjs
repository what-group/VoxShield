import { AGENT_IDS, api, client, json, WEB_ENV, writeEnv, writeJson } from "./lib.mjs"

const { COACH_PROMPT } = await import("../src/prompts.ts")

const START_TIMEOUT_MS = 10_000

const eleven = client()
const voices = json("agents/voices.json")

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

function agentBody(role, voiceId) {
  const body = json(`agents/${role}.json`)
  const { stability, similarityBoost } = voices[role]
  body.conversationConfig.agent.prompt.prompt = COACH_PROMPT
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

for (const role of ["caller", "callerWoman"]) console.log(`Caller voice ${voices[role].name} is ready (${await ensureVoice(role)})`)

const coach = await pushAgent("coach")
const problem = await startProblem(coach)
writeEnv({ [AGENT_IDS.coach]: problem ? "" : coach })
if (problem) {
  process.exitCode = 1
  console.error(`The coach agent cannot start a call. ${problem}`)
  if (await blocked(coach)) console.error("ElevenLabs safety review has blocked it. Ask their support to review the agent")
} else {
  console.log(`Wrote the coach agent ID to ${WEB_ENV}`)
}
