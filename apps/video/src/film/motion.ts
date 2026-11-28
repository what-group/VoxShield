export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
export const easeOut = (x: number) => 1 - (1 - x) ** 4
export const easeIn = (x: number) => x ** 3

export function progress(t: number, start: number, duration: number, ease: (x: number) => number = easeInOut) {
  return ease(clamp((t - start) / duration))
}

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

export type Shot = { x: number; y: number; scale: number; opacity?: number }
export type Key = Shot & { t: number; move?: number }

export function shotAt(keys: Key[], t: number): Required<Shot> {
  const first = keys[0]
  if (!first) return { x: 0, y: 0, scale: 1, opacity: 1 }
  let current: Required<Shot> = { x: first.x, y: first.y, scale: first.scale, opacity: first.opacity ?? 1 }
  for (const key of keys.slice(1)) {
    if (t < key.t) break
    const amount = progress(t, key.t, key.move ?? 0.55)
    current = {
      x: mix(current.x, key.x, amount),
      y: mix(current.y, key.y, amount),
      scale: mix(current.scale, key.scale, amount),
      opacity: mix(current.opacity, key.opacity ?? 1, amount),
    }
  }
  return current
}

export const within = (t: number, start: number, end: number) => t >= start && t < end
