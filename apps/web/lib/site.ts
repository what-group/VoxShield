export const SITE = {
  name: "VoxShield",
  title: "VoxShield: surprise scam calls that teach parents to say no",
  description: "Surprise practice calls from an AI scammer that teach your parents to say no. In English, Hindi and Kannada, with nothing recorded.",
}

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return configured.replace(/\/+$/, "")
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (vercel) return `https://${vercel}`
  return `http://localhost:${process.env.PORT ?? 3000}`
}
