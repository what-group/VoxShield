import type * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/button"
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTitle,
} from "@workspace/ui/components/voxshield/timeline"
import { MAX_REPORTS } from "@workspace/drill/constants"

import { DemoPhone } from "./demo-phone"
import { Link } from "./link"
import { BillPoster, FamilyPoster, NoticePoster, OtpPoster } from "./posters"
import { ReplyTester } from "./reply-tester"

const STEPS = [
  ["You set it up once", "On your parent's phone, choose a language and how many calls they get, and they agree out loud before anything is scheduled."],
  ["It rings unannounced", "A notification for a call from an unknown number arrives at a random time that week, and your parent can answer or decline."],
  ["The caller pushes", "The caller reads four lines that get more urgent, and the app listens for a reply after each one."],
  ["Your family hears how it went", "Saying no or asking family passes the drill, giving a code or a payment stops it, and your phone is told which one happened."],
]

const FACTS = [
  ["0", "recordings kept, because each reply is turned into text and then discarded"],
  [String(MAX_REPORTS), "reports at most, and they stay in this browser"],
  ["1930", "the cyber fraud helpline your parent hears after a stopped drill"],
]

export function Kicker({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-mono text-[12px] tracking-widest text-muted-foreground uppercase">
      <span className="text-(--brand)">{index}</span>
      <span className="h-px w-8 bg-border" />
      {children}
    </p>
  )
}

export function Display({ id, className, children }: { id?: string; className?: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className={`font-(family-name:--font-display) text-[clamp(2.6rem,6vw,5rem)] leading-[0.95] tracking-[-0.01em] text-balance ${className ?? ""}`}
    >
      {children}
    </h2>
  )
}

export function ScriptsSection() {
  return (
    <section id="scripts" aria-labelledby="scripts-title" className="mx-auto flex w-full max-w-6xl scroll-mt-20 flex-col gap-12 px-4 sm:px-6">
      <div className="flex flex-col gap-5">
        <Kicker index="01">the scripts</Kicker>
        <Display id="scripts-title" className="max-w-4xl">
          Every script ends with the caller asking for a code or for money
        </Display>
        <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
          Play the parent on each card and see how the drill ends when you give the caller what they want, and when you refuse.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <OtpPoster />
        <BillPoster />
        <NoticePoster />
        <FamilyPoster />
      </div>
    </section>
  )
}

export function CallSection() {
  return (
    <section aria-labelledby="call-title" className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr]">
      <DemoPhone className="lg:order-2" />
      <div className="flex flex-col gap-5">
        <Kicker index="02">the call</Kicker>
        <Display id="call-title">What your parent sees on the call</Display>
        <p className="max-w-md text-lg leading-relaxed text-pretty text-muted-foreground">
          Your parent holds a screen with one large caption and the call buttons. In the real drill they answer out
          loud, and in this demo you can tap through the same call.
        </p>
      </div>
    </section>
  )
}

export function RulesSection({ tester = <ReplyTester /> }: { tester?: React.ReactNode }) {
  return (
    <section id="rules" aria-labelledby="rules-title" className="mx-auto flex w-full max-w-6xl scroll-mt-20 flex-col gap-12 px-4 sm:px-6">
      <div className="flex flex-col gap-5">
        <Kicker index="03">the rules</Kicker>
        <Display id="rules-title" className="max-w-4xl">
          "I won&apos;t tell you" passes and "let me tell you" stops the call
        </Display>
        <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
          Each reply is turned into text and checked against word lists for its language, with no AI model involved, so
          the same answer always gets the same result. The tester below runs those lists in your browser.
        </p>
      </div>
      {tester}
    </section>
  )
}

export function DrillSection() {
  return (
    <section aria-labelledby="how-title" className="mx-auto grid w-full max-w-6xl gap-12 px-4 sm:px-6 md:grid-cols-[1fr_1.2fr]">
      <div className="flex flex-col gap-5">
        <Kicker index="04">the drill</Kicker>
        <Display id="how-title">How one drill goes</Display>
      </div>
      <Timeline aria-label="How a drill goes" className="[--timeline-complete:var(--brand)] [--timeline-current:var(--brand)]">
        {STEPS.map(([title, body], index) => (
          <TimelineItem key={title} status={index === STEPS.length - 1 ? "current" : "complete"}>
            <TimelineMarker />
            <TimelineConnector />
            <TimelineTitle className="text-[17px]">{title}</TimelineTitle>
            <TimelineDescription className="text-[15px] leading-relaxed">{body}</TimelineDescription>
          </TimelineItem>
        ))}
      </Timeline>
    </section>
  )
}

export function FactsSection() {
  return (
    <section aria-label="What it keeps" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <dl className="grid gap-px overflow-hidden rounded-[2rem] bg-border ring-1 ring-border md:grid-cols-3">
        {FACTS.map(([value, label]) => (
          <div key={value} className="flex flex-col gap-3 bg-background p-8">
            <dt className="font-(family-name:--font-display) text-7xl leading-none text-(--brand)">{value}</dt>
            <dd className="max-w-[26ch] leading-relaxed text-pretty text-muted-foreground">{label}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function StartSection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <div className="relative flex flex-col items-start gap-8 overflow-hidden rounded-[2rem] bg-(--brand) p-8 text-(--brand-foreground) sm:p-14">
        <Display className="max-w-3xl">Take one call yourself before you hand the phone over</Display>
        <Button
          size="lg"
          className="h-12 px-6 text-[15px] [--button-face:var(--brand-foreground)] [--button-ink:var(--brand)]"
          render={<Link href="/drill" />}
        >
          Start a practice call
        </Button>
      </div>
    </section>
  )
}
