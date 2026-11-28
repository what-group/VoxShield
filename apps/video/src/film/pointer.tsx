import * as React from "react"

import { documentOf, frameOf } from "./screen"
import { clamp, easeInOut, easeOut, mix } from "./motion"

export type Target = { screen: string; selector: string; text?: string }

export type Gesture = {
  target: Target
  enter: number
  arrive: number
  press?: number
  leave: number
}

function locate(target: Target): { x: number; y: number } | null {
  const frame = frameOf(target.screen)
  const doc = documentOf(target.screen)
  if (!frame || !doc) return null
  const candidates = [...doc.querySelectorAll<HTMLElement>(target.selector)]
  const element = target.text ? candidates.find((item) => item.textContent?.includes(target.text ?? "")) : candidates[0]
  if (!element) return null
  const outer = frame.getBoundingClientRect()
  const scale = outer.width / frame.offsetWidth
  const inner = element.getBoundingClientRect()
  return { x: outer.left + (inner.left + inner.width / 2) * scale, y: outer.top + (inner.top + inner.height / 2) * scale }
}

const ARROW = "M4 2.5v19.2l5.3-5.1 3.3 7.6 3.4-1.5-3.3-7.4h7.3Z"

export function Pointer({ t, gesture, kind }: { t: number; gesture: Gesture; kind: "touch" | "arrow" }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const ring = React.useRef<HTMLDivElement>(null)
  const visible = t >= gesture.enter && t < gesture.leave

  React.useLayoutEffect(() => {
    const node = ref.current
    if (!node || !visible) return
    const spot = locate(gesture.target)
    if (!spot) {
      node.style.opacity = "0"
      return
    }
    const travel = easeInOut(clamp((t - gesture.enter) / Math.max(0.01, gesture.arrive - gesture.enter)))
    const x = mix(spot.x + 150, spot.x, travel)
    const y = mix(spot.y + 110, spot.y, travel)
    const fadeIn = clamp((t - gesture.enter) / 0.25)
    const fadeOut = clamp((gesture.leave - t) / 0.3)
    const pressed = gesture.press !== undefined && t >= gesture.press - 0.08 && t < gesture.press + 0.14
    node.style.opacity = String(Math.min(fadeIn, fadeOut))
    node.style.transform = `translate(${x}px, ${y}px) scale(${pressed ? 0.86 : 1})`
    const halo = ring.current
    if (halo && gesture.press !== undefined) {
      const wave = clamp((t - gesture.press) / 0.5)
      halo.style.opacity = t >= gesture.press ? String((1 - wave) * 0.7) : "0"
      halo.style.transform = `translate(-50%, -50%) scale(${mix(0.4, 1.8, easeOut(wave))})`
    }
  })

  if (!visible) return null
  return (
    <div ref={ref} className="pointer-events-none absolute top-0 left-0 z-50" style={{ opacity: 0 }}>
      <div
        ref={ring}
        className="absolute top-0 left-0 size-24 rounded-full border-4 border-white/80"
        style={{ opacity: 0, transform: "translate(-50%, -50%)" }}
      />
      {kind === "touch" ? (
        <div className="absolute top-0 left-0 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35 ring-4 ring-white/80 backdrop-blur-[2px]" />
      ) : (
        <svg viewBox="0 0 24 24" className="absolute top-0 left-0 size-16 -translate-x-[18%] -translate-y-[10%] drop-shadow-[0_6px_14px_rgb(0_0_0/0.5)]">
          <path d={ARROW} className="fill-white stroke-black" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  )
}
