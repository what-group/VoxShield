import path from "node:path"
import { defineConfig } from "@playwright/test"

const PORT = 3300

export default defineConfig({
  testDir: "e2e",
  timeout: 180_000,
  workers: 1,
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    permissions: ["microphone"],
    launchOptions: {
      args: [
        "--use-fake-ui-for-media-stream",
        "--use-fake-device-for-media-stream",
        `--use-file-for-fake-audio-capture=${path.join(import.meta.dirname, "e2e", "speech.wav")}`,
        "--autoplay-policy=no-user-gesture-required",
      ],
    },
  },
  webServer: {
    command: `node vad-assets.mjs && next dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 120_000,
    reuseExistingServer: false,
    env: {
      WISPR_API_KEY: "e2e",
      ELEVENLABS_API_KEY: "e2e",
      ELEVENLABS_CALLER_AGENT_ID: "e2e",
      ELEVENLABS_COACH_AGENT_ID: "e2e",
      GEMINI_API_KEY: "",
    },
  },
})
