import type * as React from "react"

import { CallScreen, IncomingCall } from "@workspace/blocks/call-screen"
import { RulesSection } from "@workspace/blocks/home"
import { ReplyTesterView } from "@workspace/blocks/reply-tester"
import type { State } from "@workspace/drill/machine"

import { DRILLS, isTalking, MARKS as M, stateAt } from "../score/score"
import { clamp, easeOut, mix, progress, shotAt, type Key } from "./motion"
import { Pointer, type Gesture } from "./pointer"
import { Screen, type Scroll } from "./screen"
import {
  CallerBeat,
  EndCard,
  Intro,
  Loss,
  Playbook,
  Practice,
  RandomBeat,
  Reveal,
  SetupBeat,
  StoppedBeat,
  Subtitles,
  Tally,
  Twist,
} from "./story"

const W = 1920
const H = 1080
const PHONE = { width: 390, height: 844 }
const BEZEL = 14
const DESK = { width: 1280, height: 720 }
const RING = 1.6
const AGREE = { top: 1276, left: 36, width: 172, height: 32 }
const SETUP_SCROLL = 716
const OTP = "the OTP is 4 8 2 1"
const STAGE_Y = 486
const DEVICE = 1.0

const noop = () => {}

type Shot = { x: number; y: number; scale: number; opacity?: number }

function at(px: number, py: number, scale: number, cx = W / 2, cy = H / 2): Shot {
  return { x: cx - (px - PHONE.width / 2) * scale, y: cy - (py - PHONE.height / 2) * scale, scale }
}

function buzz(t: number, from: number, until: number): number {
  if (t < from || t >= until) return 0
  const phase = (t - from) % RING
  const on = phase < 0.4 || (phase >= 0.6 && phase < 1.0)
  return on ? Math.sin(t * 95) * 4 : 0
}

function Device({ shot, shake = 0, children }: { shot: Shot; shake?: number; children: React.ReactNode }) {
  return (
    <div
      className="absolute top-0 left-0"
      style={{
        transform: `translate(${shot.x + shake}px, ${shot.y}px) translate(-50%, -50%) scale(${shot.scale})`,
        opacity: shot.opacity ?? 1,
      }}
    >
      {children}
    </div>
  )
}

function Phone({
  name,
  shot,
  shake,
  dim = 0,
  scroll,
  children,
}: {
  name: string
  shot: Shot
  shake?: number
  dim?: number
  scroll?: React.ComponentProps<typeof Screen>["scroll"]
  children: React.ReactNode
}) {
  return (
    <Device shot={shot} shake={shake}>
      <div
        className="relative overflow-hidden bg-black shadow-[0_60px_140px_-30px_rgb(0_0_0/0.85)] ring-1 ring-white/10"
        style={{ padding: BEZEL, borderRadius: 64 }}
      >
        <div className="overflow-hidden" style={{ borderRadius: 50 }}>
          <Screen name={name} width={PHONE.width} height={PHONE.height} scroll={scroll}>
            {children}
          </Screen>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: dim }} />
      </div>
    </Device>
  )
}

function Ground({ t }: { t: number }) {
  const call = stateAt(DRILLS.call, t)
  const family = stateAt(DRILLS.family, t)
  const passed = call.phase.tag === "closing" || call.phase.tag === "done"
  const stopped = family.phase.tag === "closing" || family.phase.tag === "done"
  const first = 1 - progress(t, M.twist - 0.4, 0.8)
  const second = progress(t, M.givein, 0.8) * (1 - progress(t, M.referee - 0.4, 0.8))
  const warm = Math.max(first, second)
  const ringing = t < M.accept ? 0.55 + 0.45 * Math.max(0, Math.sin(((t % RING) / RING) * Math.PI)) : 0.35
  const alarm = t < M.twist ? (passed ? 0 : first * ringing) : second * (stopped ? 1 : 0.5)
  return (
    <div className="absolute inset-0 bg-background">
      <div
        className="absolute inset-0 bg-[radial-gradient(70%_80%_at_70%_20%,oklch(0.32_0.05_60/0.9),oklch(0.16_0.015_60)_70%)]"
        style={{ opacity: warm }}
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(50%_60%_at_45%_45%,color-mix(in_oklch,var(--alarm)_30%,transparent),transparent)]"
        style={{ opacity: alarm }}
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(50%_60%_at_45%_45%,color-mix(in_oklch,var(--brand)_22%,transparent),transparent)]"
        style={{ opacity: passed && t < M.twist ? first : 0 }}
      />
    </div>
  )
}

const callKeys: Key[] = [
  { t: 0, ...at(195, 175, 2.3, 1440) },
  { t: RING, ...at(195, 300, 2.0, 1440), move: 0.01 },
  { t: 2 * RING, ...at(250, 740, 2.1, 1480), move: 0.01 },
  { t: 3 * RING, ...at(195, 422, 1.0, 1380), move: 0.01 },
  { t: 4 * RING, ...at(195, 422, 1.05, 1420), move: 0.01 },
  { t: M.accept + 0.25, ...at(195, 422, DEVICE, 780, STAGE_Y), move: 0.7 },
  { t: M.pass - 0.2, ...at(195, 422, DEVICE, 780, STAGE_Y), move: 0.6 },
  { t: M.twist - 0.3, ...at(195, 422, DEVICE, 780, H + 760), move: 0.7 },
]

const setupKeys: Key[] = [
  { t: 0, ...at(195, 422, DEVICE, 1300, H + 760) },
  { t: M.setup - 0.2, ...at(195, 422, DEVICE, 1300, STAGE_Y), move: 0.7 },
  { t: M.random - 0.4, ...at(195, 422, DEVICE, 1300, -760), move: 0.6 },
]

const ringKeys: Key[] = [
  { t: 0, ...at(195, 422, DEVICE, 1300, H + 760) },
  { t: M.random - 0.4, ...at(195, 422, DEVICE, 1300, STAGE_Y), move: 0.6 },
  { t: M.caller - 0.5, ...at(195, 422, DEVICE, 1300, -760), move: 0.6 },
]

const showKeys: Key[] = [
  { t: 0, ...at(195, 422, DEVICE, 1300, H + 760) },
  { t: M.caller - 0.3, ...at(195, 422, DEVICE, 1300, STAGE_Y), move: 0.7 },
  { t: M.givein - 0.4, ...at(195, 422, DEVICE, 1300, -760), move: 0.6 },
]

const familyKeys: Key[] = [
  { t: 0, ...at(195, 422, DEVICE, 780, H + 760) },
  { t: M.givein - 0.1, ...at(195, 422, DEVICE, 780, STAGE_Y), move: 0.7 },
  { t: M.referee - 0.4, ...at(195, 422, DEVICE, 780, -760), move: 0.6 },
]

const SHOW_AT = M.refusal2 + 5

const deskKeys: Key[] = [
  { t: 0, x: W / 2, y: H + 900, scale: 1.22 },
  { t: M.referee - 0.3, x: W / 2, y: STAGE_Y, scale: 1.22, move: 0.7 },
  { t: M.typeEnd + 0.4, x: W / 2, y: STAGE_Y + 10, scale: 1.26, move: 1.2 },
  { t: M.langs - 0.4, x: W / 2, y: -900, scale: 1.22, move: 0.6 },
]

const LANG_SCALE = 0.82
const LANG_Y = 500

const hindiKeys: Key[] = [
  { t: 0, ...at(195, 422, LANG_SCALE, 700, H + 760) },
  { t: M.langs - 0.2, ...at(195, 422, LANG_SCALE, 700, LANG_Y), move: 0.7 },
]

const kannadaKeys: Key[] = [
  { t: 0, ...at(195, 422, LANG_SCALE, 1220, H + 760) },
  { t: M.langs, ...at(195, 422, LANG_SCALE, 1220, LANG_Y), move: 0.7 },
]

function setupImage(t: number): string {
  return t >= M.setupOn ? "assets/screens/setup-on.png" : "assets/screens/setup.png"
}

function SetupPage({ t }: { t: number }) {
  const scroll = mix(0, SETUP_SCROLL, progress(t, M.setupScroll, 1.4))
  return (
    <div className="relative bg-background" style={{ width: PHONE.width, height: PHONE.height, overflow: "hidden" }}>
      <div className="absolute top-0 left-0" style={{ transform: `translateY(${-scroll}px)` }}>
        <img src={setupImage(t)} width={PHONE.width} alt="" style={{ display: "block", width: PHONE.width }} />
        <div id="agree" className="absolute" style={AGREE} />
      </div>
    </div>
  )
}

const typed = (t: number) => OTP.slice(0, Math.round(OTP.length * clamp((t - M.typeStart) / (M.typeEnd - M.typeStart))))

function deskScroll(): Scroll {
  return { anchor: "#rules", offset: -36 }
}

const GESTURES: Gesture[] = [
  {
    target: { screen: "call", selector: "button[aria-label=Accept]" },
    enter: M.accept - 1.1,
    arrive: M.accept - 0.15,
    press: M.accept,
    leave: M.accept + 0.45,
  },
  { target: { screen: "setup", selector: "#agree" }, enter: M.setupTap - 1.2, arrive: M.setupTap - 0.15, press: M.setupTap, leave: M.setupTap + 0.6 },
  {
    target: { screen: "ring", selector: "button[aria-label=Accept]" },
    enter: M.randomLand + 1.6,
    arrive: M.randomLand + 2.3,
    leave: M.referee - 0.3,
  },
]

function CallPhone({ t, state }: { t: number; state: State }) {
  if (t < M.accept) return <IncomingCall onAccept={noop} onDecline={noop} />
  return <CallScreen state={state} send={noop} talking={isTalking(t)} />
}

function LangPhone({ label, state, t, speaking }: { label: string; state: State; t: number; speaking: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <CallScreen state={state} send={noop} talking={speaking && isTalking(t)} />
      <span className="sr-only">{label}</span>
    </div>
  )
}

function LangLabel({ text, shot, show }: { text: string; shot: Shot; show: number }) {
  return (
    <p
      className="absolute font-(family-name:--font-display) text-[64px] leading-none"
      style={{ left: shot.x, top: shot.y - (PHONE.height / 2 + BEZEL + 26) * shot.scale, transform: "translate(-50%, -100%)", opacity: show }}
    >
      {text}
    </p>
  )
}

export function Film({ t }: { t: number }) {
  const call = stateAt(DRILLS.call, t)
  const hindi = stateAt(DRILLS.hindi, t)
  const kannada = stateAt(DRILLS.kannada, t)
  const hindiShot = shotAt(hindiKeys, t)
  const kannadaShot = shotAt(kannadaKeys, t)
  const hindiLive = t < M.kannada
  const langs = progress(t, M.langs, 0.6, easeOut)

  return (
    <div className="relative overflow-hidden bg-background text-foreground" style={{ width: W, height: H }}>
      <Ground t={t} />
      <Phone name="call" shot={shotAt(callKeys, t)} shake={buzz(t, 0, M.accept)}>
        <CallPhone t={t} state={call} />
      </Phone>
      <Phone name="show" shot={shotAt(showKeys, t)}>
        <CallScreen state={stateAt(DRILLS.call, SHOW_AT)} send={noop} talking />
      </Phone>
      <Phone name="family" shot={shotAt(familyKeys, t)}>
        <CallScreen state={stateAt(DRILLS.family, t)} send={noop} talking={isTalking(t) && t < M.stop} />
      </Phone>
      <Phone name="setup" shot={shotAt(setupKeys, t)}>
        <SetupPage t={t} />
      </Phone>
      <Phone name="ring" shot={shotAt(ringKeys, t)} shake={buzz(t, M.randomLand, M.referee)}>
        <IncomingCall onAccept={noop} onDecline={noop} />
      </Phone>
      <Device shot={shotAt(deskKeys, t)}>
        <Screen name="desk" width={DESK.width} height={DESK.height} scroll={deskScroll()}>
          <main className="pt-10 pb-32">
            <RulesSection tester={<ReplyTesterView script="kyc" text={typed(t)} onScript={noop} onText={noop} />} />
          </main>
        </Screen>
      </Device>
      <Phone name="hindi" shot={hindiShot} dim={hindiLive ? 0 : 0.45 * clamp((t - M.kannada) / 0.4)}>
        <LangPhone label="Hindi" state={hindi} t={t} speaking={hindiLive} />
      </Phone>
      <Phone name="kannada" shot={kannadaShot} dim={hindiLive ? 0.45 : 0.45 * (1 - clamp((t - M.kannada) / 0.4))}>
        <LangPhone label="Kannada" state={kannada} t={t} speaking={!hindiLive} />
      </Phone>
      <LangLabel text="हिन्दी" shot={hindiShot} show={langs} />
      <LangLabel text="ಕನ್ನಡ" shot={kannadaShot} show={langs} />
      {GESTURES.map((gesture) => (
        <Pointer key={`${gesture.target.screen}-${gesture.enter}`} t={t} gesture={gesture} kind="touch" />
      ))}
      <Intro t={t} />
      <Tally t={t} />
      <Twist t={t} />
      <Loss t={t} />
      <Playbook t={t} />
      <Practice t={t} />
      <Reveal t={t} />
      <SetupBeat t={t} />
      <RandomBeat t={t} />
      <CallerBeat t={t} />
      <StoppedBeat t={t} />
      <Subtitles t={t} />
      <EndCard t={t} />
    </div>
  )
}
