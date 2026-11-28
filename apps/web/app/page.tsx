import Link from "next/link"

import { Button } from "@workspace/ui/components/voxshield/button"

import { DemoPhone } from "@/components/site/demo-phone"
import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"
import { ReplyTester } from "@/components/site/reply-tester"
import { LINES_PER_SCRIPT } from "@/lib/drill/constants"
import { SCRIPT_IDS, type ScriptId } from "@/lib/drill/types"
import { EN } from "@/lib/site/pack"

const POSTERS: Record<ScriptId, { name: string; plot: string }> = {
  kyc: {
    name: "an expired kyc",
    plot: "The bank says your account closes tonight unless you act now.",
  },
  power: {
    name: "a ₹500 power bill",
    plot: "The electricity office says the lights go off tonight over an unpaid bill.",
  },
  arrest: {
    name: "a parcel in your name",
    plot: "The police say they found drugs in it and you are about to be arrested.",
  },
}

const STEPS = [
  ["You set it up", "Language, voice and one of three scripts. Slow mode talks slower and waits longer."],
  ["They pick up", "A short practice line, then the phone rings from an unknown number."],
  ["The caller pushes", "Four lines, each harder than the last. The app listens after every one."],
  ["The call ends", "With a well done, or with a stop and one rule to remember."],
]

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[12px] tracking-wide text-muted-foreground uppercase">{children}</p>
}

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col gap-28 pb-28">
        <section
          aria-labelledby="hero"
          className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.25fr_1fr]"
        >
          <div className="flex flex-col gap-7">
            <Eyebrow>Scam-call drills for older parents</Eyebrow>
            <h1
              id="hero"
              className="text-[clamp(2.75rem,7vw,5.25rem)] leading-[0.95] font-semibold tracking-[-0.04em] text-balance"
            >
              Let them hang up on a fake scammer first.
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
              VoxShield plays a scam call on your phone and your parent answers out loud. Refuse, and the call ends with a
              well done. Start reading out the OTP, and it stops right there and says what a real caller was after.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="lg" className="h-12 px-6 text-[15px]" render={<Link href="/drill" />}>
                Start a practice call
              </Button>
              <Button size="lg" className="h-12 px-6 text-[15px]" render={<Link href="/docs/drill" />}>
                How a call goes
              </Button>
            </div>
          </div>
          <DemoPhone />
        </section>

        <section aria-labelledby="scripts" className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 sm:px-6">
          <div className="flex flex-col gap-3">
            <Eyebrow>Three scripts</Eyebrow>
            <h2 id="scripts" className="max-w-3xl text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
              Each one ends by asking for something you should never give.
            </h2>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {SCRIPT_IDS.map((id, index) => (
              <li
                key={id}
                className="flex min-h-[26rem] flex-col justify-between gap-8 rounded-3xl bg-card p-6 ring-1 ring-border transition-transform duration-[calc(300ms*var(--vs-speed,1))] ease-spring hover:-translate-y-1 motion-reduce:transition-none"
              >
                <div className="flex items-baseline justify-between gap-4 font-mono text-[12px] text-muted-foreground">
                  <span>{POSTERS[id].name}</span>
                  <span className="tabular-nums">
                    0{index + 1} / 0{SCRIPT_IDS.length}
                  </span>
                </div>
                <div className="flex flex-col gap-4">
                  <p className="text-muted-foreground">{POSTERS[id].plot}</p>
                  <p className="text-3xl leading-[1.1] font-semibold tracking-tight text-balance">
                    &ldquo;{EN.lines.scripts[id][LINES_PER_SCRIPT - 1]}&rdquo;
                  </p>
                </div>
                <p className="border-t border-border pt-4 text-[14px]">
                  <span className="text-muted-foreground">They hear at the end: </span>
                  {EN.lines.tips[id]}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="reply" className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 sm:px-6">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>Try the rules</Eyebrow>
            <h2 id="reply" className="text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
              &ldquo;I won&apos;t tell you&rdquo; passes. &ldquo;Let me tell you&rdquo; doesn&apos;t.
            </h2>
            <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
              Every reply is turned into text and checked against word lists for that language, so the same answer always
              gets the same result. These are the real lists, running in your browser.
            </p>
          </div>
          <ReplyTester />
        </section>

        <section aria-labelledby="steps" className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 sm:px-6">
          <h2 id="steps" className="text-2xl font-semibold tracking-tight">
            How a call goes
          </h2>
          <ol className="grid gap-px overflow-hidden rounded-3xl bg-border ring-1 ring-border sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, body], index) => (
              <li key={title} className="flex flex-col gap-3 bg-background p-6">
                <span className="font-mono text-[40px] leading-none font-medium tracking-tighter text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <h3 className="font-semibold">{title}</h3>
                <p className="leading-relaxed text-pretty text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="privacy" className="mx-auto grid w-full max-w-6xl gap-12 px-4 sm:px-6 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h2 id="privacy" className="text-2xl font-semibold tracking-tight">
              What it keeps
            </h2>
            <p className="leading-relaxed text-pretty text-muted-foreground">
              Replies go to Wispr Flow, a speech-to-text service, and come back as text. Neither the audio nor the text is
              saved, and numbers are hidden on screen in case a real OTP slips out. The browser keeps a short report of
              each drill: the script, the result, the time and the caller&apos;s last line.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <h2 id="fallback" className="text-2xl font-semibold tracking-tight">
              When the voice part fails
            </h2>
            <p className="leading-relaxed text-pretty text-muted-foreground">
              With no microphone, a blocked permission or two failed transcriptions in a row, the call switches to the big
              buttons from the demo above and carries on from the same line. A phone without a voice for the language
              shows the caller&apos;s lines as captions.
            </p>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start gap-6 rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12">
            <h2 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
              Take one call yourself before you hand the phone over.
            </h2>
            <Button size="lg" className="h-12 px-6 text-[15px]" render={<Link href="/drill" />}>
              Start a practice call
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
