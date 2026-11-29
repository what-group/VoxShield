import { setTimeout as wait } from "node:timers/promises"
import { AGENT_IDS, client, json } from "./lib.mjs"

const POLL_MS = 5000
const eleven = client()
const { name } = json("agents/caller.json")
const { agents } = await eleven.conversationalAi.agents.list({ search: name })
const agentId =
  process.env[AGENT_IDS.caller] ??
  agents.find((agent) => agent.name === name)?.agentId
if (!agentId) throw new Error("Run agents:push first")

const only = process.argv[2]
const agent = await eleven.conversationalAi.agents.get(agentId)
const attached = agent.platformSettings?.testing?.attachedTests ?? []
const { tests } = await eleven.conversationalAi.tests.list({
  search: "VoxShield",
  pageSize: 100,
})
const wanted = attached.filter(
  ({ testId }) =>
    !only || tests.find((test) => test.id === testId)?.name.includes(only)
)
if (wanted.length === 0) throw new Error("No attached tests match")

let run = await eleven.conversationalAi.agents.runTests(agentId, {
  tests: wanted.map(({ testId }) => ({ testId })),
})
while (run.testRuns.some((test) => test.status === "pending")) {
  await wait(POLL_MS)
  run = await eleven.conversationalAi.tests.invocations.get(run.id)
}

for (const test of run.testRuns) {
  console.log(`${test.status.padEnd(7)} ${test.testName}`)
  if (test.status === "passed") continue
  const rationale = test.conditionResult?.rationale
  console.log(
    `        ${rationale?.summary ?? JSON.stringify(test.conditionResult)}`
  )
  for (const message of rationale?.messages ?? [])
    console.log(`        ${message}`)
}

const failed = run.testRuns.filter((test) => test.status !== "passed").length
console.log(`${run.testRuns.length - failed} of ${run.testRuns.length} passed`)
process.exitCode = failed ? 1 : 0
