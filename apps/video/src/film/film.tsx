import type * as React from "react"

import { CallScreen } from "@workspace/blocks/call-screen"
import { FactsSection, RulesSection, StartSection } from "@workspace/blocks/home"
import { LogoMark } from "@workspace/blocks/logo"
import { ReplyTesterView } from "@workspace/blocks/reply-tester"
import { SetupView, type CallerVoice } from "@workspace/blocks/setup"
import { SiteFooter } from "@workspace/blocks/footer"
import type { State } from "@workspace/drill/machine"
import type { Report } from "@workspace/drill/types"

import { BEFORE, DRILLS, MARKS as M, PACKS_EN, reportsAt, stateAt } from "../score/score"
import { clamp, easeInOut, easeOut, mix, progress, shotAt, within, type Key } from "./motion"
import { Pointer, type Gesture } from "./pointer"
import { Screen, type Scroll } from "./screen"
import { Hook, Story } from "./story"

const W = 1920
const H = 1080
const PHONE = { width: 390, height: 844 }
const BEZEL = 14
const DESK = { width: 1280, height: 720 }
const WIDE = 1.12

const VOICES: CallerVoice[] = [
  { name: "Rishi", lang: "en-IN", voiceURI: "Rishi", localService: true },
  { name: "Tara", lang: "en-IN", voiceURI: "Tara", localService: true },
  { name: "Aman", lang: "en-IN", voiceURI: "Aman", localService: true },
]

const noop = () => {}

function focus(px: number, py: number, scale: number) {
  return { x: W / 2 - (px - PHONE.width / 2) * scale, y: H / 2 - (py - PHONE.height / 2) * scale, scale }
}

const wide = { x: W / 2, y: H / 2, scale: WIDE }

function Phone({
  name,
  shot,
  scroll,
  children,
  dim = 0,
}: {
  name: string
  shot: { x: number; y: number; scale: number; opacity?: number }
  scroll?: React.ComponentProps<typeof Screen>["scroll"]
  children: React.ReactNode
  dim?: number
}) {
  return (
    <div
      className="absolute top-0 left-0"
      style={{
        transform: `translate(${shot.x}px, ${shot.y}px) translate(-50%, -50%) scale(${shot.scale})`,
        opacity: shot.opacity ?? 1,
      }}
    >
      <div
        className="relative overflow-hidden bg-black shadow-[0_60px_140px_-30px_rgb(0_0_0/0.85)] ring-1 ring-white/10"
        style={{ padding: BEZEL, borderRadius: 64 }}
      >
        <div className="overflow-hidden" style={{ borderRadius: 50 }}>
          <Screen name={name} width={PHONE.width} height={PHONE.height} scroll={scroll}>
            {children}
          </Screen>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-black transition-none" style={{ opacity: dim }} />
      </div>
    </div>
  )
}

function Desk({
  shot,
  scroll,
  children,
}: {
  shot: { x: number; y: number; scale: number; opacity?: number }
  scroll?: React.ComponentProps<typeof Screen>["scroll"]
  children: React.ReactNode
}) {
  return (
    <div
      className="absolute top-0 left-0"
      style={{
        transform: `translate(${shot.x}px, ${shot.y}px) translate(-50%, -50%) scale(${shot.scale})`,
        opacity: shot.opacity ?? 1,
      }}
    >
      <Screen name="desk" width={DESK.width} height={DESK.height} scroll={scroll}>
        {children}
      </Screen>
    </div>
  )
}

function DrillView({ state, reports, slow, script }: { state: State; reports: Report[]; slow: boolean; script: "kyc" }) {
  if (state.phase.tag === "setup") {
    return (
      <SetupView
        packs={PACKS_EN}
        reports={reports}
        lang="en"
        slow={slow}
        script={script}
        voices={VOICES}
        voice={VOICES[0]}
        onLang={noop}
        onSlow={noop}
        onScript={noop}
        onVoice={noop}
        onPreview={noop}
        onStart={noop}
      />
    )
  }
  return <CallScreen state={state} send={noop} />
}

function firstClock(t: number): number {
  if (t < M.rewind) return t
  if (t < M.rewindEnd) return mix(M.firstDone, BEFORE, progress(t, M.rewind, M.rewindEnd - M.rewind, easeInOut))
  return BEFORE
}

function phoneAState(t: number): State {
  if (t < M.setupEnd) return stateAt(DRILLS.first, firstClock(t))
  if (t < M.reports - 1.2) return stateAt(DRILLS.second, t)
  return stateAt(DRILLS.first, BEFORE)
}

function setupScroll(t: number): Scroll | { from: Scroll; to: Scroll; progress: number } {
  const top: Scroll = 0
  const voice: Scroll = { anchor: "#voice-label", offset: -150 }
  const slow: Scroll = { anchor: "[role=switch]", offset: -420 }
  const reports: Scroll = { anchor: "#reports", offset: -140 }
  if (t >= M.reports - 1.2) return { from: top, to: reports, progress: progress(t, M.reports + 0.6, 0.9) }
  if (t >= M.pointSlow - 0.5) return { from: voice, to: slow, progress: progress(t, M.pointSlow - 0.5, 0.7) }
  return { from: top, to: voice, progress: progress(t, M.pointVoice - 0.4, 0.7) }
}

const phoneKeys: Key[] = [
  { t: 0, ...focus(195, 250, 1.75) },
  { t: M.firstStop, ...focus(195, 260, 1.5), move: 0.5 },
  { t: M.firstDone + 0.3, ...wide, move: 0.6 },
  { t: M.rewind, ...wide, scale: 1.0, move: 0.5 },
  { t: M.rewindEnd, ...wide, move: 0.6 },
  { t: M.why - 0.2, x: 540, y: H / 2, scale: 1.02, move: 0.7 },
  { t: M.setup - 0.2, ...wide, move: 0.6 },
  { t: M.pointVoice - 0.5, ...focus(195, 470, 1.5), move: 0.6 },
  { t: M.scrollStart, ...focus(195, 700, 1.35), move: 0.6 },
  { t: M.setupEnd, ...wide, move: 0.5 },
  { t: M.consent + 0.6, ...focus(195, 300, 1.7), move: 0.6 },
  { t: M.secondRing, ...wide, move: 0.5 },
  { t: M.secondRing + 3.4, ...focus(195, 260, 1.75), move: 0.6 },
  { t: M.secondPass, ...focus(195, 260, 1.45), move: 0.5 },
  { t: M.rules - 0.7, ...wide, move: 0.5 },
  { t: M.rules, x: -420, y: H / 2, scale: WIDE, move: 0.75 },
  { t: M.reports - 1.2, x: W / 2, y: H + 700, scale: WIDE, move: 0.01 },
  { t: M.reports - 1.0, ...wide, move: 0.8 },
  { t: M.reports + 0.6, ...focus(195, 520, 1.45), move: 0.7 },
  { t: M.facts - 0.2, x: -420, y: H / 2, scale: 1.45, move: 0.75 },
]

const deskKeys: Key[] = [
  { t: 0, x: W + 1100, y: H / 2, scale: 1.5 },
  { t: M.rules, x: W / 2, y: H / 2, scale: 1.5, move: 0.75 },
  { t: M.rulesSay + 1.5, x: W / 2, y: H / 2 + 10, scale: 1.55, move: 0.8 },
  { t: M.langs - 0.1, x: W / 2, y: -900, scale: 1.5, move: 0.7 },
  { t: M.facts - 1, x: W + 1100, y: H / 2, scale: 1.5, move: 0.01 },
  { t: M.facts - 0.2, x: W / 2, y: H / 2, scale: 1.5, move: 0.75 },
]

const pairY = H / 2 + 6

const hindiKeys: Key[] = [
  { t: 0, x: 620, y: H + 700, scale: 1.0 },
  { t: M.langs - 0.1, x: 620, y: pairY, scale: 1.0, move: 0.75 },
  { t: M.reports - 1, x: -500, y: pairY, scale: 1.0, move: 0.7 },
]

const kannadaKeys: Key[] = [
  { t: 0, x: 1300, y: H + 700, scale: 1.0 },
  { t: M.langs, x: 1300, y: pairY, scale: 1.0, move: 0.75 },
  { t: M.reports - 1, x: W + 500, y: pairY, scale: 1.0, move: 0.7 },
]

function deskScroll(t: number): Scroll | { from: Scroll; to: Scroll; progress: number } {
  if (t < M.facts - 1) return { anchor: "#rules", offset: -36 }
  return { from: 0, to: { anchor: "#start", offset: -150 }, progress: progress(t, M.end + 0.2, 1.1) }
}

function testerText(t: number): string {
  if (t >= M.tapSon) return "I won't tell you, I will ask my family"
  if (t >= M.tapOtp) return "the OTP is 4 8 2 1"
  return ""
}

function gestures(): { touch: Gesture[]; arrow: Gesture[] } {
  const phone = (selector: string, text?: string) => ({ screen: "phone", selector, text })
  return {
    touch: [
      { target: phone("[role=radio]", "Bank KYC"), enter: M.tapScript - 0.9, arrive: M.tapScript - 0.15, press: M.tapScript, leave: M.tapScript + 0.6 },
      { target: phone("button", "Hear the caller"), enter: M.tapPreview - 1.4, arrive: M.tapPreview - 0.2, press: M.tapPreview, leave: M.tapPreview + 0.8 },
      { target: phone("[role=switch]"), enter: M.pointSlow + 0.2, arrive: M.pointSlow + 0.9, leave: M.scrollStart - 0.1 },
      { target: phone("button", "Start the call"), enter: M.tapStart - 1.2, arrive: M.tapStart - 0.2, press: M.tapStart, leave: M.tapStart + 0.5 },
      { target: { screen: "hindi", selector: "button[aria-label=Accept]" }, enter: M.tapAccept - 1, arrive: M.tapAccept - 0.2, press: M.tapAccept, leave: M.tapAccept + 0.5 },
      { target: { screen: "hindi", selector: "button[aria-label='Hang up']" }, enter: M.tapHangUp - 1, arrive: M.tapHangUp - 0.2, press: M.tapHangUp, leave: M.tapHangUp + 0.5 },
      { target: { screen: "kannada", selector: "button", text: "Yes" }, enter: M.tapYes - 1, arrive: M.tapYes - 0.2, press: M.tapYes, leave: M.tapYes + 0.5 },
      { target: { screen: "kannada", selector: "button[aria-label=Decline]" }, enter: M.tapDecline - 1.2, arrive: M.tapDecline - 0.2, press: M.tapDecline, leave: M.tapDecline + 0.5 },
    ],
    arrow: [
      { target: { screen: "desk", selector: "button", text: "the OTP is 4 8 2 1" }, enter: M.tapOtp - 1.3, arrive: M.tapOtp - 0.2, press: M.tapOtp, leave: M.tapSon - 1.4 },
      { target: { screen: "desk", selector: "button", text: "I won't tell you" }, enter: M.tapSon - 1.4, arrive: M.tapSon - 0.2, press: M.tapSon, leave: M.langs - 0.8 },
      { target: { screen: "desk", selector: "#start a, #start button" }, enter: M.lockup - 2.2, arrive: M.lockup - 0.5, press: M.lockup - 0.25, leave: M.lockup + 0.4 },
    ],
  }
}

const GESTURES = gestures()

function Ground({ tone }: { tone: "alarm" | "brand" | "none" }) {
  return (
    <div className="absolute inset-0 bg-background">
      <div
        className="absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(60%_70%_at_50%_0%,color-mix(in_oklch,var(--alarm)_14%,transparent),transparent)]"
        style={{ opacity: tone === "alarm" ? 1 : 0 }}
      />
      <div
        className="absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(60%_70%_at_50%_0%,color-mix(in_oklch,var(--brand)_14%,transparent),transparent)]"
        style={{ opacity: tone === "brand" ? 1 : 0 }}
      />
    </div>
  )
}

function Lockup({ t }: { t: number }) {
  if (t < M.lockup - 0.25) return null
  const grow = progress(t, M.lockup - 0.25, 0.8, easeInOut)
  const mark = progress(t, M.lockup + 0.25, 0.7, easeOut)
  const word = progress(t, M.lockup + 0.55, 0.6, easeOut)
  const link = progress(t, M.lockup + 0.95, 0.6, easeOut)
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-10 bg-background"
      style={{ clipPath: `circle(${mix(0, 2300, grow)}px at 422px 610px)` }}
    >
      <div className="flex items-center gap-8">
        <LogoMark className="size-44" style={{ transform: `scale(${mix(0.6, 1, mark)}) rotate(${mix(-12, 0, mark)}deg)`, opacity: mark }} />
        <span
          className="text-[150px] leading-none font-semibold tracking-tight text-foreground"
          style={{ clipPath: `inset(0 ${(1 - word) * 100}% 0 0)` }}
        >
          voxshield
        </span>
      </div>
      <p className="font-mono text-[30px] tracking-wide text-muted-foreground" style={{ opacity: link, transform: `translateY(${(1 - link) * 16}px)` }}>
        github.com/what-group/VoxShield
      </p>
    </div>
  )
}

export function Film({ t }: { t: number }) {
  const phoneState = phoneAState(t)
  const phoneShot = shotAt(phoneKeys, t)
  const deskShot = shotAt(deskKeys, t)
  const hindiShot = shotAt(hindiKeys, t)
  const kannadaShot = shotAt(kannadaKeys, t)
  const hindi = stateAt(DRILLS.hindi, t)
  const kannada = stateAt(DRILLS.kannada, t)
  const result = phoneState.phase.tag === "closing" || phoneState.phase.tag === "done" ? phoneState.phase.result : null
  const inPhone = t < M.rules + 0.5 || within(t, M.reports - 1, M.facts + 0.6)
  const tone = !inPhone ? "none" : result === "pass" ? "brand" : phoneState.phase.tag === "setup" ? "none" : "alarm"
  const hindiActive = t < M.kannada
  const closing = t >= M.facts - 1

  return (
    <div className="relative overflow-hidden bg-background text-foreground" style={{ width: W, height: H }}>
      <Ground tone={tone} />
      <Phone name="phone" shot={phoneShot} scroll={phoneState.phase.tag === "setup" ? setupScroll(t) : 0}>
        <DrillView state={phoneState} reports={t >= M.reports - 1.2 ? reportsAt(t) : []} slow={false} script="kyc" />
      </Phone>
      <Phone name="hindi" shot={hindiShot} dim={hindiActive ? 0 : 0.5 * clamp((t - M.kannada) / 0.4)}>
        <CallScreen state={hindi} send={noop} />
      </Phone>
      <Phone name="kannada" shot={kannadaShot} dim={hindiActive ? 0.5 : 0.5 * (1 - clamp((t - M.kannada) / 0.4))}>
        <CallScreen state={kannada} send={noop} />
      </Phone>
      <Desk shot={deskShot} scroll={deskScroll(t)}>
        {closing ? (
          <main className="flex flex-col gap-32 pt-20 pb-32">
            <FactsSection />
            <div id="start">
              <StartSection />
            </div>
            <SiteFooter />
          </main>
        ) : (
          <main className="pt-10 pb-32">
            <RulesSection tester={<ReplyTesterView script="kyc" text={testerText(t)} onScript={noop} onText={noop} />} />
          </main>
        )}
      </Desk>
      {GESTURES.touch.map((gesture) => (
        <Pointer key={`${gesture.target.screen}-${gesture.press ?? gesture.enter}`} t={t} gesture={gesture} kind="touch" />
      ))}
      {GESTURES.arrow.map((gesture) => (
        <Pointer key={`${gesture.target.screen}-${gesture.press ?? gesture.enter}`} t={t} gesture={gesture} kind="arrow" />
      ))}
      <Hook t={t} />
      <Story t={t} />
      <Lockup t={t} />
    </div>
  )
}
