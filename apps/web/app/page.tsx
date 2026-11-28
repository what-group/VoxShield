import Link from "next/link"

import { Badge } from "@workspace/ui/components/voxshield/badge"
import { Button } from "@workspace/ui/components/voxshield/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/voxshield/card"

import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"
import { SCRIPT_LABELS } from "@/lib/drill/labels"
import { SCRIPT_IDS, type ScriptId } from "@/lib/drill/types"
import en from "@/scripts/en.json"

const PLOTS: Record<ScriptId, string> = {
  kyc: "Says your KYC has lapsed and the account closes tonight, tells you to keep it quiet, then asks for the OTP you just got.",
  power: "Says the electricity bill is unpaid and the power goes off tonight unless you pay 500 rupees right now.",
  arrest: "Says the police found drugs in a parcel with your name on it, and you will be arrested unless you pay to close the case.",
}

const STEPS = [
  {
    title: "You set it up",
    body: "Pick the language, the voice and one of the three scripts. Slow mode speaks more slowly and gives longer to answer.",
  },
  {
    title: "They pick up",
    body: "Hand the phone over. It reads a short line saying this is practice, then rings from an unknown number.",
  },
  {
    title: "The caller pushes",
    body: "Four lines, each one leaning harder. After every line the app listens for up to ten seconds and turns the reply into text.",
  },
  {
    title: "The call ends",
    body: "Saying no, hanging up or asking family ends it with a well done. Reading out a code or agreeing to pay stops it with a short explanation and a tip. If they only listen, the script runs out and they are told to hang up next time.",
  },
]

const SAMPLE_REPLY = "I won't tell you, I will ask my son."

function SampleCall() {
  const lines = en.lines.scripts.kyc
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-3 text-[13px] font-medium">
          <span>Bank KYC · unknown number</span>
          <Badge variant="success">Passed</Badge>
        </CardTitle>
        <CardDescription className="text-[13px]">One run of the script, written out</CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="flex flex-col gap-3 text-[15px]">
          {lines.map((line) => (
            <li key={line} className="grid grid-cols-[4.5rem_1fr] gap-3">
              <span className="pt-0.5 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Caller</span>
              <span>{line}</span>
            </li>
          ))}
          <li className="grid grid-cols-[4.5rem_1fr] gap-3">
            <span className="pt-0.5 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Parent</span>
            <span className="font-medium">{SAMPLE_REPLY}</span>
          </li>
          <li className="grid grid-cols-[4.5rem_1fr] gap-3 border-t border-border pt-3">
            <span className="pt-0.5 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">App</span>
            <span className="text-muted-foreground">{en.lines.pass}</span>
          </li>
        </ol>
      </CardContent>
    </Card>
  )
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="text-2xl font-semibold tracking-tight text-balance">
      {children}
    </h2>
  )
}

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-24 px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
        <section aria-labelledby="hero" className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col gap-6">
            <p className="font-mono text-[12px] text-muted-foreground">Voice drills for older parents</p>
            <h1 id="hero" className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl">
              Let your parents hang up on a fake scammer before a real one calls.
            </h1>
            <p className="max-w-xl text-[17px] leading-relaxed text-pretty text-muted-foreground">
              VoxShield plays a short scam call on your phone and your parent answers out loud. If they refuse, the call
              ends with a well done. If they start reading out a code or agree to pay, it stops and tells them what a
              real caller was after.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="lg" render={<Link href="/drill" />}>
                Start a practice call
              </Button>
              <Button size="lg" render={<Link href="/docs/drill" />}>
                See how a call goes
              </Button>
            </div>
            <p className="text-[13px] text-muted-foreground">Runs in the phone&apos;s browser. Without a microphone the call uses buttons.</p>
          </div>
          <SampleCall />
        </section>

        <section aria-labelledby="scripts" className="flex flex-col gap-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <SectionTitle id="scripts">Three calls to choose from</SectionTitle>
            <p className="leading-relaxed text-pretty text-muted-foreground">
              Each script is four lines long. The caller says who they are, makes a threat, asks for secrecy, then asks
              for a code or money. When the call ends, your parent hears one rule to remember.
            </p>
          </div>
          <ol className="flex flex-col divide-y divide-border border-y border-border">
            {SCRIPT_IDS.map((id, index) => (
              <li key={id} className="grid gap-2 py-5 sm:grid-cols-[3rem_10rem_1fr] sm:gap-6">
                <span className="font-mono text-[13px] text-muted-foreground tabular-nums">0{index + 1}</span>
                <h3 className="font-semibold">{SCRIPT_LABELS[id]}</h3>
                <div className="flex flex-col gap-2">
                  <p className="leading-relaxed text-pretty">{PLOTS[id]}</p>
                  <p className="text-[14px] text-muted-foreground">Rule at the end: {en.lines.tips[id]}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="steps" className="flex flex-col gap-8">
          <SectionTitle id="steps">How a call goes</SectionTitle>
          <ol className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-2">
                <span className="font-mono text-[13px] text-muted-foreground tabular-nums">Step {index + 1}</span>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="leading-relaxed text-pretty text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="privacy" className="grid gap-10 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <SectionTitle id="privacy">What it hears and what it keeps</SectionTitle>
            <p className="leading-relaxed text-pretty text-muted-foreground">
              Each reply goes to Wispr Flow, a speech-to-text service, and comes back as text. A fixed set of word rules
              for that language decides the result, so the same answer always gets the same verdict. Neither the audio nor
              the reply is saved.
            </p>
            <p className="leading-relaxed text-pretty text-muted-foreground">
              Numbers in a reply are hidden on screen, in case a real OTP slips out. The only thing saved is a short
              report in this browser with the script, the result, the time and the caller&apos;s last line.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <SectionTitle id="fallback">When the voice part fails</SectionTitle>
            <p className="leading-relaxed text-pretty text-muted-foreground">
              If there is no microphone, the permission is blocked, or the speech service fails twice in a row, the call
              switches to large buttons and carries on from the same line. Your parent taps Ask my family, Repeat or Hang
              up, and a Tell the code or I paid button stands in for the wrong answer.
            </p>
            <p className="leading-relaxed text-pretty text-muted-foreground">
              If the phone has no voice for the chosen language, the caller&apos;s lines show as captions instead.
            </p>
          </div>
        </section>

        <section aria-labelledby="try" className="flex flex-col items-start gap-5 rounded-2xl bg-muted p-8 sm:p-10">
          <SectionTitle id="try">Take one call yourself before you hand the phone over</SectionTitle>
          <p className="max-w-xl leading-relaxed text-pretty text-muted-foreground">
            You will hear what your parent hears and see where the call stops. Past drills are listed under the Start
            button.
          </p>
          <Button variant="primary" size="lg" render={<Link href="/drill" />}>
            Start a practice call
          </Button>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
