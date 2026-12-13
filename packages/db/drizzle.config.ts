import { existsSync } from "node:fs"
import { resolve } from "node:path"
import { defineConfig } from "drizzle-kit"

const webEnv = resolve(process.cwd(), "../../apps/web/.env.local")
if (!process.env.DATABASE_URL && existsSync(webEnv)) process.loadEnvFile(webEnv)

export default defineConfig({
  schema: "./src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
})
