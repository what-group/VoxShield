export const NAME_MAX = 30

export function cleanName(value: unknown): string {
  if (typeof value !== "string") return ""
  return value
    .normalize("NFKC")
    .replace(/[^\p{L}\p{M}\s.'-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, NAME_MAX)
    .trim()
}
