import type { BaitKind, ScriptId, Turn } from "./types"

export type Message =
  | { kind: "code"; from: string; body: string; code: string }
  | { kind: "link"; from: string; body: string; link: string }
  | { kind: "pay"; from: string; body: string; payee: string; amount: number }

export type Bait = Message & { sent: number; turn: number }

export type Loss = { from: string; body: string; amount: number; story: string }

export type Reading = "match" | "partial" | "wrong"

export const BAIT_KINDS: Record<ScriptId, BaitKind> = { kyc: "code", power: "link", arrest: "pay", family: "pay" }

export const CODE_LENGTH = 6

type Details = {
  code: string
  account: string
  card: string
  phone: string
  slug: string
  savings: number
  charge: number
}

const SLUG = "abcdefghjkmnpqrstuvwxyz23456789"

function random(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

function digits(next: () => number, count: number): string {
  return Array.from({ length: count }, () => Math.floor(next() * 10)).join("")
}

function between(next: () => number, low: number, high: number): number {
  return low + Math.floor(next() * (high - low))
}

function details(seed: number, sent: number): Details {
  const next = random(seed)
  const code = random(seed + sent * 7919)
  return {
    code: String(between(code, 1, 10)) + digits(code, CODE_LENGTH - 1),
    account: digits(next, 4),
    card: digits(next, 4),
    phone: `9XXXX X${digits(next, 4)}`,
    slug: Array.from({ length: 5 }, () => SLUG[between(next, 0, SLUG.length)]).join(""),
    savings: between(next, 38_000, 1_92_000),
    charge: between(next, 9_800, 49_000),
  }
}

export function rupees(amount: number): string {
  return amount.toLocaleString("en-IN")
}

const MESSAGES: Record<ScriptId, (details: Details) => Message> = {
  kyc: ({ code, account }) => ({
    kind: "code",
    from: "AX-BNKOTP",
    body: `${code} is your OTP to update KYC for A/c XX${account}. Valid for 10 minutes. Do not share it with anyone, not even bank staff.`,
    code,
  }),
  power: ({ slug }) => ({
    kind: "link",
    from: "VK-POWRBL",
    body: "Dear consumer, your electricity will be cut tonight at 9:30 PM as last month's bill is not updated. Pay Rs 500 now to stop the cut:",
    link: `ebill-update.in/pay/${slug}`,
  }),
  arrest: () => ({
    kind: "pay",
    from: "UPI payment request",
    body: "Refundable deposit for case verification. Pay now to avoid arrest.",
    payee: "Cyber Crime Verification Cell",
    amount: 49_999,
  }),
  family: ({ phone }) => ({
    kind: "pay",
    from: "UPI payment request",
    body: "Accident. Police case. Send fast and don't tell anyone at home.",
    payee: `+91 ${phone}`,
    amount: 20_000,
  }),
}

const LOSSES: Record<ScriptId, (details: Details) => Loss> = {
  kyc: ({ account, savings }) => ({
    from: "AX-BNKALT",
    body: `Rs ${rupees(savings)} debited from A/c XX${account} by IMPS. Available balance Rs 0. Not you? Call 1930.`,
    amount: savings,
    story: "With your OTP, the caller signed in to your bank and moved all your savings out.",
  }),
  power: ({ card, charge }) => ({
    from: "AX-CARDAL",
    body: `Rs ${rupees(charge)} spent on debit card XX${card} at ONLINE PAY. Not you? Call 1930.`,
    amount: charge,
    story: "The link opened a fake bill page. It took your card details and charged far more than 500 rupees.",
  }),
  arrest: ({ account }) => ({
    from: "UPI",
    body: `Rs ${rupees(49_999)} paid from A/c XX${account} to Cyber Crime Verification Cell.`,
    amount: 49_999,
    story: "There was no parcel and no case. The money went to the scammer, and a UPI payment cannot be pulled back.",
  }),
  family: ({ account, phone }) => ({
    from: "UPI",
    body: `Rs ${rupees(20_000)} paid from A/c XX${account} to +91 ${phone}.`,
    amount: 20_000,
    story: "Your child was safe the whole time. The money went to a stranger.",
  }),
}

export function baitFor(script: ScriptId, seed: number, sent: number): Message {
  return MESSAGES[script](details(seed, sent))
}

export function lossFor(script: ScriptId, seed: number): Loss {
  return LOSSES[script](details(seed, 0))
}

export function wants(script: ScriptId, turn: Turn): boolean {
  return BAIT_KINDS[script] === "code" ? turn.asksCode : turn.asksMoney
}

export function readCode(heard: string, code: string): { reading: Reading; heard: string } {
  if (heard.includes(code)) return { reading: "match", heard: "" }
  if (heard.length < code.length && code.startsWith(heard)) return { reading: "partial", heard }
  return { reading: "wrong", heard: "" }
}
