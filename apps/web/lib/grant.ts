export type Grant =
  | { provider: "gemini"; token: string; model: string; apiVersion: string }
  | { provider: "elevenlabs"; token: string }

export function parseGrant(data: unknown): Grant {
  if (typeof data === "object" && data !== null && "provider" in data && "token" in data) {
    const { provider, token } = data
    if (typeof token === "string" && provider === "elevenlabs") return { provider, token }
    if (typeof token === "string" && provider === "gemini" && "model" in data && "apiVersion" in data) {
      const { model, apiVersion } = data
      if (typeof model === "string" && typeof apiVersion === "string") return { provider, token, model, apiVersion }
    }
  }
  throw new Error("Unexpected call grant")
}
