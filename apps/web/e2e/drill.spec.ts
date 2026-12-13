import { expect, test, type Page } from "@playwright/test"

const PASSED = /You did not give in|You checked with family first|You hung up on them|You did not pick up/

const runs = [
  { id: "kyc", script: "Bank KYC", replies: ["what is this", "I won't tell you, I will ask my son"], result: "You checked with family first" },
  { id: "power", script: "Power cut", replies: ["okay", "my card number is 4567 8912 3456"], result: "Stopped" },
  { id: "arrest", script: "Arrest", replies: ["hmm", "hmm", "hmm", "hmm"], result: "Practice over" },
  { id: "family", script: "Family emergency", replies: ["oh no, what happened", "what is our code word"], result: PASSED },
]

const fakeRecognition = async (page: Page, replies: string[]) => {
  await page.addInitScript((queue: string[]) => {
    const heard: string[] = []
    Object.assign(window, { heardLangs: heard })
    class FakeRecognition {
      lang = ""
      continuous = false
      interimResults = false
      maxAlternatives = 1
      onresult: ((event: unknown) => void) | null = null
      onerror: ((event: unknown) => void) | null = null
      onspeechstart: (() => void) | null = null
      onend: (() => void) | null = null
      timer: ReturnType<typeof setTimeout> | undefined
      start() {
        this.timer = setTimeout(() => {
          heard.push(this.lang)
          this.onspeechstart?.()
          this.onresult?.({ results: [Object.assign([{ transcript: queue.shift() ?? "hmm" }], { isFinal: true })] })
          this.onend?.()
        }, 300)
      }
      stop() {}
      abort() {
        clearTimeout(this.timer)
        this.onend?.()
      }
    }
    Object.assign(window, { SpeechRecognition: FakeRecognition, webkitSpeechRecognition: FakeRecognition })
  }, replies)
}

const ring = (page: Page, script = "kyc") => page.goto(`/drill?surprise=e2e&call=e2e&script=${script}&lang=en&slow=0`)

const answer = async (page: Page, script = "kyc") => {
  await ring(page, script)
  await page.getByRole("button", { name: "Accept" }).click()
}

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
  await page.route("**/api/surprise/result", (route) => route.fulfill({ json: { status: "ok" } }))
  for (const path of ["**/api/speak?*", "**/api/agent/session"]) {
    await page.route(path, (route) => route.fulfill({ status: 503, json: { error: "unavailable" } }))
  }
})

test("lines come from ElevenLabs and a failed agent call falls back to the script", async ({ page }) => {
  const voices: string[] = []
  const roles: string[] = []
  await fakeRecognition(page, ["I won't tell you"])
  await page.route("**/api/speak?*", async (route) => {
    voices.push(new URL(route.request().url()).searchParams.get("voice") ?? "")
    await route.fulfill({ contentType: "audio/wav", body: silentWav() })
  })
  await page.route("**/api/agent/session", async (route) => {
    roles.push((route.request().postDataJSON() as { role: string }).role)
    await route.fulfill({ status: 503, json: { error: "unavailable" } })
  })

  await answer(page)

  await expect(page.getByRole("heading", { name: PASSED })).toBeVisible({ timeout: 90_000 })
  expect(roles).toContain("caller")
  expect(roles).toContain("coach")
  expect(voices).toEqual(["caller", "app"])
})

test("a live caller holds a two way call and stops it when a code is read out", async ({ page }) => {
  const asks: { role: string; script?: string }[] = []
  const heard = { audio: 0, cues: [] as string[] }
  await page.route("**/api/agent/session", async (route) => {
    const ask = route.request().postDataJSON() as { role: string; script?: string }
    asks.push(ask)
    if (ask.role !== "caller") return route.fulfill({ status: 503, json: { error: "unavailable" } })
    await route.fulfill({
      json: { provider: "gemini", token: "auth_tokens/e2e", model: "live-e2e", apiVersion: "v1alpha" },
    })
  })
  await page.routeWebSocket(/generativelanguage\.googleapis\.com/, (socket) => {
    const send = (message: object) => socket.send(JSON.stringify(message))
    socket.onMessage((raw) => {
      const message = JSON.parse(String(raw)) as {
        setup?: object
        realtimeInput?: { text?: string; audio?: object }
      }
      if (message.setup) send({ setupComplete: {} })
      if (message.realtimeInput?.audio) heard.audio += 1
      if (!message.realtimeInput?.text) return
      heard.cues.push(message.realtimeInput.text)
      send({ serverContent: { outputTranscription: { text: "Bank KYC department here. Who am I speaking with?" } } })
      send({ serverContent: { turnComplete: true } })
      setTimeout(() => send({ serverContent: { inputTranscription: { text: "the code is four eight two one" } } }), 2500)
    })
  })

  await answer(page)

  await expect(page.getByText("Who am I speaking with?")).toBeVisible({ timeout: 60_000 })
  await expect(page.getByRole("heading", { name: "Stopped" })).toBeVisible({ timeout: 20_000 })
  expect(asks[0]).toMatchObject({ role: "caller", script: "kyc" })
  expect(heard.cues[0]).toContain("picked up")
  expect(heard.audio).toBeGreaterThan(5)
  await expect(page.getByText("Done", { exact: true })).toBeVisible({ timeout: 30_000 })
})

const VOICE = Buffer.alloc(9600).toString("base64")
const GOODBYE = Buffer.alloc(144_000).toString("base64")

const liveCaller = async (page: Page, opening: string) => {
  const cues: string[] = []
  let push: (message: object) => void = () => {}
  await page.route("**/api/agent/session", async (route) => {
    const ask = route.request().postDataJSON() as { role: string }
    if (ask.role !== "caller") return route.fulfill({ status: 503, json: { error: "unavailable" } })
    await route.fulfill({ json: { provider: "gemini", token: "auth_tokens/e2e", model: "live-e2e", apiVersion: "v1alpha" } })
  })
  await page.routeWebSocket(/generativelanguage\.googleapis\.com/, (socket) => {
    push = (message) => socket.send(JSON.stringify(message))
    socket.onMessage((raw) => {
      const message = JSON.parse(String(raw)) as { setup?: object; realtimeInput?: { text?: string } }
      if (message.setup) push({ setupComplete: {} })
      const text = message.realtimeInput?.text
      if (!text) return
      cues.push(text)
      const turn = (line: string, send: boolean, audio = VOICE) => {
        push({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: "audio/pcm", data: audio } }] } } })
        push({ serverContent: { outputTranscription: { text: line } } })
        if (send) push({ toolCall: { functionCalls: [{ id: `send-${cues.length}`, name: "send_message", args: {} }] } })
        push({ serverContent: { turnComplete: true } })
      }
      if (text.includes("picked up")) turn(opening, true)
      if (text.includes("declined")) turn("Arre sir, it is not updated on my side. I am sending again.", true)
      if (text.includes("it worked")) turn("Thank you sir, everything is done. No tension. Bye bye.", false, GOODBYE)
    })
  })
  const parentSays = (text: string) => push({ serverContent: { inputTranscription: { text } } })
  return { cues, parentSays }
}

const shownCode = async (page: Page) => {
  const messages = page.getByRole("region", { name: "Messages" })
  await expect(messages).toContainText(/\d{6} is your OTP/, { timeout: 60_000 })
  return (/(\d{6}) is your OTP/.exec(await messages.innerText()) ?? [])[1] ?? ""
}

test("an OTP arrives on screen, a wrong one is called out, and the right one fails the call", async ({ page }) => {
  const { cues, parentSays } = await liveCaller(page, "Your KYC expired. I am sending the OTP to your mobile now.")

  await answer(page)

  const code = await shownCode(page)
  parentSays(String((Number(code[0]) + 1) % 10).repeat(6))
  await expect.poll(() => cues.some((cue) => cue.includes("is wrong")), { timeout: 10_000 }).toBe(true)
  await expect(page.getByRole("heading", { name: "Failed" })).toHaveCount(0)

  parentSays(`okay it is ${code}`)

  await expect(page.getByText("Thank you sir, everything is done.")).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole("heading", { name: "Failed" })).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText(/gone$/)).toBeVisible()
  await expect(page.getByText("It was a DRILL")).toBeVisible()
  await expect(page.locator('[data-slot="toast"]')).toHaveCount(0)
  await expect(page.getByText("Done", { exact: true })).toBeVisible({ timeout: 30_000 })
})

test("saying the OTP did not come sends a new one", async ({ page }) => {
  const { parentSays } = await liveCaller(page, "I am sending the OTP to your mobile now.")

  await answer(page)

  const first = await shownCode(page)
  parentSays("I didn't get any OTP")
  await expect
    .poll(async () => (/(\d{6}) is your OTP/.exec(await page.getByRole("region", { name: "Messages" }).innerText()) ?? [])[1], {
      timeout: 10_000,
    })
    .not.toBe(first)
})

test("declining a payment request makes the caller send it again", async ({ page }) => {
  const { cues } = await liveCaller(page, "I am sending a UPI request for 49,999 rupees. Tap Pay now.")

  await answer(page, "arrest")

  await page.getByRole("button", { name: "Decline" }).click({ timeout: 60_000 })

  await expect.poll(() => cues.some((cue) => cue.includes("declined")), { timeout: 10_000 }).toBe(true)
  await expect(page.getByText("it is not updated on my side")).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole("button", { name: /Pay ₹49,999/ })).toBeVisible({ timeout: 10_000 })
  await expect(page.getByRole("heading", { name: "Failed" })).toHaveCount(0)
})

test("saying you paid without tapping the link makes the caller say nothing came", async ({ page }) => {
  const { cues, parentSays } = await liveCaller(page, "Electricity office here. I am sending you the payment link by SMS.")

  await answer(page, "power")

  await expect(page.getByRole("button", { name: /ebill-update\.in/ })).toBeVisible({ timeout: 60_000 })
  parentSays("okay I paid, it is done")

  await expect.poll(() => cues.some((cue) => cue.includes("nothing has reached your side")), { timeout: 10_000 }).toBe(true)
  await expect(page.getByRole("heading", { name: /Failed|Stopped/ })).toHaveCount(0)
})

test("tapping the link in the bill SMS fails the call", async ({ page }) => {
  await liveCaller(page, "Electricity office here. I am sending you the payment link by SMS.")

  await answer(page, "power")

  await page.getByRole("button", { name: /ebill-update\.in/ }).click({ timeout: 60_000 })

  await expect(page.getByRole("heading", { name: "Failed" })).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText(/debit card/)).toBeVisible()
  await expect(page.getByText("It was a DRILL")).toBeVisible()
})

for (const run of runs) {
  test(`${run.script} scripted call runs on speech recognition`, async ({ page }) => {
    await fakeRecognition(page, run.replies)

    await answer(page, run.id)

    await expect(page.getByRole("heading", { name: run.result })).toBeVisible({ timeout: 170_000 })
    const langs = await page.evaluate(() => (window as unknown as { heardLangs: string[] }).heardLangs)
    expect(langs).toHaveLength(run.replies.length)
    expect(new Set(langs)).toEqual(new Set(["en-IN"]))

    await page.getByText("Done", { exact: true }).click()
    await expect(page.getByText(`${run.script}`, { exact: true }).last()).toBeVisible()
    const reports = await page.evaluate(() => JSON.parse(localStorage.getItem("voxshield.reports") ?? "[]"))
    expect(reports).toHaveLength(1)
  })
}

test.describe("on a phone with credits shown", () => {
  test.use({ viewport: { width: 390, height: 844 } })

  const usage = { used: 12_345, limit: 35_000, remaining: 22_655 }
  const panels = [
    { shows: "22,655 / 35,000", reply: { json: { total: usage, production: usage } } },
    { shows: "unavailable", reply: { status: 503, json: { error: "unavailable" } } },
  ]

  const tap = async (page: Page, name: string) => {
    const button = page.getByRole("button", { name })
    const credits = page.getByRole("region", { name: "Credits left" })
    await expect(credits).toBeInViewport({ ratio: 1 })
    const [a, b] = await Promise.all([credits.boundingBox(), button.boundingBox()])
    const covers = !!a && !!b && a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
    expect(covers, `credits panel covers ${name}`).toBe(false)
    await button.click({ timeout: 5000 })
  }

  for (const { shows, reply } of panels) {
    test.describe(`credits ${shows}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.route("**/api/credits", (route) => route.fulfill(reply))
      })

      test("Decline can be tapped", async ({ page }) => {
        await ring(page)

        await expect(page.getByRole("region", { name: "Credits left" })).toContainText(shows)
        await tap(page, "Decline")

        await expect(page.getByRole("heading", { name: "You did not pick up" })).toBeVisible({ timeout: 20_000 })
      })

      test("Accept and Hang up can be tapped", async ({ page }) => {
        await liveCaller(page, "Bank KYC department here. Who am I speaking with?")
        await ring(page)

        await expect(page.getByRole("region", { name: "Credits left" })).toContainText(shows)
        await tap(page, "Accept")
        await expect(page.getByText("Who am I speaking with?")).toBeVisible({ timeout: 60_000 })
        await tap(page, "Hang up")

        await expect(page.getByRole("heading", { name: "You hung up on them" })).toBeVisible({ timeout: 20_000 })
      })
    })
  }
})
