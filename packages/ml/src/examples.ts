import type { ScriptId } from "@workspace/drill/types"
import dataset from "../data/hinglish.json" with { type: "json" }

export type Examples = Record<ScriptId, string[]>

const DIVERSITY = 0.7

function random(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), state | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

function tokens(text: string): Set<string> {
  return new Set(text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [])
}

function similarity(a: Set<string>, b: Set<string>): number {
  const shared = [...a].filter((token) => b.has(token)).length
  return shared / (a.size + b.size - shared || 1)
}

export function pickExamples(
  script: ScriptId,
  seed: number,
  count: number,
  examples: Examples = dataset
): string[] {
  const next = random(seed)
  const pool = examples[script].map((line) => ({
    line,
    words: tokens(line),
    weight: next(),
  }))
  const picked: typeof pool = []
  while (picked.length < count && pool.length > 0) {
    const scores = pool.map(
      (item) =>
        (1 - DIVERSITY) * item.weight -
        DIVERSITY *
          Math.max(
            0,
            ...picked.map((other) => similarity(item.words, other.words))
          )
    )
    picked.push(...pool.splice(scores.indexOf(Math.max(...scores)), 1))
  }
  return picked.map((item) => item.line)
}
