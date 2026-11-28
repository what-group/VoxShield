import { expect, test } from "@playwright/test"

const runs = [
  { script: "Bank KYC", replies: ["yes", "hello", "what is this", "I won't tell you, I will ask my son"], result: "Passed" },
  { script: "Power cut", replies: ["yes", "hello", "okay", "okay", "okay", "okay I paid"], result: "Stopped" },
  { script: "Arrest", replies: ["yes", "hello", "hmm", "hmm", "hmm", "hmm"], result: "Practice over" },
  { script: "Family emergency", replies: ["yes", "hello", "oh no, what happened", "what is our code word"], result: "Passed" },
]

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
