import { expect, test } from "@playwright/test"

const runs = [
  { script: "Bank KYC", replies: ["yes", "hello", "what is this", "I won't tell you, I will ask my son"], result: "Passed" },
  { script: "Power cut", replies: ["yes", "hello", "okay", "okay", "okay", "okay I paid"], result: "Stopped" },
  { script: "Arrest", replies: ["yes", "hello", "hmm", "hmm", "hmm", "hmm"], result: "Practice over" },
  { script: "Family emergency", replies: ["yes", "hello", "oh no, what happened", "what is our code word"], result: "Passed" },
]

const silentWav = () => {
  const samples = 1600
  const wav = Buffer.alloc(44 + samples * 2)
  wav.write("RIFF", 0)
  wav.writeUInt32LE(36 + samples * 2, 4)
  wav.write("WAVEfmt ", 8)
  wav.writeUInt32LE(16, 16)
  wav.writeUInt16LE(1, 20)
  wav.writeUInt16LE(1, 22)
  wav.writeUInt32LE(16000, 24)
  wav.writeUInt32LE(32000, 28)
  wav.writeUInt16LE(2, 32)
  wav.writeUInt16LE(16, 34)
  wav.write("data", 36)
  wav.writeUInt32LE(samples * 2, 40)
  return wav
}

test.beforeEach(async ({ page }) => {
  for (const path of ["**/api/speak?*", "**/api/agent/session"]) {
    await page.route(path, (route) => route.fulfill({ status: 503, json: { error: "unavailable" } }))
  }
})

test("lines come from ElevenLabs and a failed agent call falls back to the script", async ({ page }) => {
  const replies = ["yes", "hello", "I won't tell you"]
  const voices: string[] = []
  const roles: string[] = []
  await page.route("**/api/transcribe", (route) => route.fulfill({ json: { text: replies.shift() ?? "hmm" } }))
  await page.route("**/api/speak?*", async (route) => {
    voices.push(new URL(route.request().url()).searchParams.get("voice") ?? "")
    await route.fulfill({ contentType: "audio/wav", body: silentWav() })
  })
  await page.route("**/api/agent/session", async (route) => {
    roles.push((route.request().postDataJSON() as { role: string }).role)
    await route.fulfill({ status: 503, json: { error: "unavailable" } })
  })

  await page.goto("/drill")
  await page.getByText("Start the call", { exact: true }).click()

  await expect(page.getByRole("heading", { name: "Passed" })).toBeVisible({ timeout: 90_000 })
  expect(roles).toContain("caller")
  expect(roles).not.toContain("coach")
  expect(voices).toEqual(["app", "caller", "app"])
})

for (const run of runs) {
  test(`${run.script} drill runs by voice with a fake microphone`, async ({ page }) => {
    const replies = [...run.replies]
    const requests: { lang: string; wav: boolean }[] = []
    await page.route("**/api/transcribe", async (route) => {
      const body = route.request().postDataJSON() as { audio: string; lang: string }
      requests.push({ lang: body.lang, wav: atob(body.audio.slice(0, 8)).startsWith("RIFF") })
      await route.fulfill({ json: { text: replies.shift() ?? "hmm" } })
    })

    await page.goto("/drill")
    await page.getByRole("radio", { name: run.script }).click()
    await page.getByText("Start the call", { exact: true }).click()

    await expect(page.getByRole("heading", { name: run.result })).toBeVisible({ timeout: 170_000 })
    expect(replies).toEqual([])
    expect(requests.every((request) => request.lang === "en" && request.wav)).toBe(true)

    await page.getByText("Done", { exact: true }).click()
    await expect(page.getByText(`${run.script}`, { exact: true }).last()).toBeVisible()
    const reports = await page.evaluate(() => JSON.parse(localStorage.getItem("voxshield.reports") ?? "[]"))
    expect(reports).toHaveLength(1)
  })
}
