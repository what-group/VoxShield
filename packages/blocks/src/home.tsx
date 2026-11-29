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

import { CallTranscript } from "./call-transcript"
import { Link } from "./link"
import { BillPoster, FamilyPoster, NoticePoster, OtpPoster } from "./posters"
import { ReplyTester } from "./reply-tester"

const LOSS_SOURCE = "https://scroll.in/latest/1084796/indians-lost-rs-22845-crore-to-cyber-fraud-in-2024-a-206-rise-from-previous-year-centre"

const STEPS = [
  [
    "You set it up on their phone",
    "Pick their language and how many calls they get in a week. Read them the consent line, and they agree before anything is scheduled.",
  ],
  [
    "It rings when they least expect it",
    "A call from an unknown number arrives at a random time, with one of four scams picked at random.",
  ],
  [
    "The caller pushes back",
    "An AI voice with a new name and town on every call answers their questions, name-drops a senior and gets more urgent after each no.",
  ],
  [
    "You hear how it went",
    "Hanging up or saying no three times passes. Starting to share a code or pay stops the call, a coach explains the warning signs and your phone gets the result.",
  ],
]

const FACTS = [
  ["3", "languages, English, Hindi and Kannada, with English words mixed in the way people talk"],
  ["0", "recordings kept, since replies only become text for the rules and nothing is saved"],
  ["1930", "the national cyber fraud helpline, which the coach gives after a stopped call"],
]

export function Kicker({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-mono text-[12px] tracking-widest text-muted-foreground uppercase">
      <span className="text-(--brand-ink)">{index}</span>
      <span aria-hidden className="h-px w-8 bg-border" />
      {children}
    </p>
  )
}

export function Display({ id, className, children }: { id?: string; className?: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className={`font-(family-name:--font-display) text-[clamp(2.4rem,6vw,5rem)] leading-[0.95] tracking-[-0.01em] text-balance ${className ?? ""}`}
    >
      {children}
    </h2>
  )
}

function Lead({ children }: { children: React.ReactNode }) {
  return <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">{children}</p>
}

export function ProblemSection() {
  return (
    <section
      aria-labelledby="problem-title"
      className="mx-auto grid w-full max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:items-end"
    >
      <div className="flex flex-col gap-5">
        <Kicker index="01">why</Kicker>
        <Display id="problem-title">Indians lost ₹22,845 crore to cyber fraud in 2024</Display>
      </div>
      <div className="flex flex-col gap-4">
        <Lead>
          Many of these scams start with a phone call from someone posing as a bank, the police or a family member.
          Older parents have read the warnings, yet few have ever practised saying no to a confident voice that says
          their account closes tonight.
        </Lead>
        <a
          href={LOSS_SOURCE}
          target="_blank"
          rel="noreferrer"
          className="self-start rounded-sm font-mono text-[12px] text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          Figure reported to Parliament by the Ministry of Home Affairs
        </a>
      </div>
    </section>
  )
}

export function HowSection() {
  return (
    <section
      id="how"
      aria-labelledby="how-title"
      className="mx-auto grid w-full max-w-6xl scroll-mt-20 gap-12 px-4 sm:px-6 md:grid-cols-[1fr_1.2fr]"
    >
      <div className="flex flex-col gap-5">
        <Kicker index="02">how it works</Kicker>
        <Display id="how-title">A fire drill for scam calls</Display>
        <Lead>Practice happens on a real call, at a moment nobody planned, which is when real scammers strike.</Lead>
      </div>
      <Timeline
        aria-label="How VoxShield works"
        className="[--timeline-complete:var(--brand-ink)] [--timeline-current:var(--brand-ink)]"
      >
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

export function CallSection() {
  return (
    <section
      aria-labelledby="call-title"
      className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr]"
    >
      <CallTranscript className="lg:order-2" />
      <div className="flex flex-col gap-5">
        <Kicker index="03">the call</Kicker>
        <Display id="call-title">A caller that does not take no for an answer</Display>
        <Lead>
          Your parent just talks, with no buttons to press. The caller answers every question and only lets go after
          the third no, the way real scammers do. Office noise, crackle and a tinny line make it sound like a real
          phone call.
        </Lead>
      </div>
    </section>
  )
}

export function ScriptsSection() {
  return (
    <section
      id="scripts"
      aria-labelledby="scripts-title"
      className="mx-auto flex w-full max-w-6xl scroll-mt-20 flex-col gap-12 px-4 sm:px-6"
    >
      <div className="flex flex-col gap-5">
        <Kicker index="04">the scams</Kicker>
        <Display id="scripts-title" className="max-w-4xl">
          Every call ends with someone asking for a code or for money
        </Display>
        <Lead>Play the parent on each card and see what happens when you give in, and when you refuse.</Lead>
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

export function RulesSection({ tester = <ReplyTester /> }: { tester?: React.ReactNode }) {
  return (
    <section
      id="rules"
      aria-labelledby="rules-title"
      className="mx-auto flex w-full max-w-6xl scroll-mt-20 flex-col gap-12 px-4 sm:px-6"
    >
      <div className="flex flex-col gap-5">
        <Kicker index="05">the referee</Kicker>
        <Display id="rules-title" className="max-w-4xl">
          "I won&apos;t tell you" passes and "let me tell you" stops the call
        </Display>
        <Lead>
          The AI plays the caller and never decides the result. Word lists for each language check every reply, so a
          shared code stops the call even when the caller misses it. Try a reply below.
        </Lead>
      </div>
      {tester}
    </section>
  )
}

export function FactsSection() {
  return (
    <section aria-label="Languages and privacy" className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <dl className="grid gap-px overflow-hidden rounded-[2rem] bg-border ring-1 ring-border md:grid-cols-3">
        {FACTS.map(([value, label]) => (
          <div key={value} className="flex flex-col gap-3 bg-background p-8">
            <dt className="font-(family-name:--font-display) text-7xl leading-none text-(--brand-ink)">{value}</dt>
            <dd className="max-w-[28ch] leading-relaxed text-pretty text-muted-foreground">{label}</dd>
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
        <Display className="max-w-3xl">Take a call yourself before you set it up for them</Display>
        <Button
          size="lg"
          className="h-12 px-6 text-[15px] [--button-face:var(--brand-foreground)] [--button-ink:var(--brand)]"
          render={<Link href="/drill" />}
        >
          Try a call now
        </Button>
      </div>
    </section>
  )
}
