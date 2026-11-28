import Link from "next/link"

import { Button } from "@workspace/ui/components/voxshield/button"
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTitle,
} from "@workspace/ui/components/voxshield/timeline"

import { DemoPhone } from "@/components/site/demo-phone"
import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"
import { Hero } from "@/components/site/hero"
import { BillPoster, NoticePoster, OtpPoster } from "@/components/site/posters"
import { ReplyTester } from "@/components/site/reply-tester"
import { MAX_REPORTS } from "@/lib/drill/constants"

const STEPS = [
  ["You set it up", "Pick the language, the voice and one of three scripts. Slow mode talks slower and waits longer."],
  ["It rings", "A short practice line, then an incoming call from an unknown number."],
  ["The caller pushes", "Four lines, each harder than the last. The app listens after every one."],
  ["It ends on their answer", "A no, a hang-up or a call to family passes. A code or a payment stops it with one rule to remember."],
]

const FACTS = [
  ["0", "recordings kept. Replies are turned into text and dropped."],
  [String(MAX_REPORTS), "reports at most, saved only in this browser."],
  ["1930", "the cyber fraud helpline, read out after every stopped drill."],
]

function Kicker({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-mono text-[12px] tracking-widest text-muted-foreground uppercase">
      <span className="text-(--brand)">{index}</span>
      <span className="h-px w-8 bg-border" />
      {children}
    </p>
  )
}

function Display({ id, className, children }: { id?: string; className?: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className={`font-(family-name:--font-display) text-[clamp(2.6rem,6vw,5rem)] leading-[0.95] tracking-[-0.01em] text-balance ${className ?? ""}`}
    >
      {children}
    </h2>
  )
}

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col gap-32 pb-32">
        <Hero />

        <section id="scripts" aria-labelledby="scripts-title" className="mx-auto flex w-full max-w-6xl scroll-mt-20 flex-col gap-12 px-4 sm:px-6">
          <div className="flex flex-col gap-5">
            <Kicker index="01">the scripts</Kicker>
            <Display id="scripts-title" className="max-w-4xl">
              Three calls. Each one ends by asking for something.
            </Display>
            <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
              Play the parent. Give the scammer what they want, or don&apos;t, and see how each drill ends.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <OtpPoster />
            <BillPoster />
            <NoticePoster />
          </div>
        </section>

        <section aria-labelledby="call-title" className="mx-auto grid w-full max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1.1fr]">
          <DemoPhone className="lg:order-2" />
          <div className="flex flex-col gap-5">
            <Kicker index="02">the call</Kicker>
            <Display id="call-title">Then hand over the phone.</Display>
            <p className="max-w-md text-lg leading-relaxed text-pretty text-muted-foreground">
              This is the screen your parent holds: one big caption, a status line, and an incoming call they can take or
              decline. In the real drill they answer out loud. Here, tap through it.
            </p>
          </div>
        </section>

        <section id="rules" aria-labelledby="rules-title" className="mx-auto flex w-full max-w-6xl scroll-mt-20 flex-col gap-12 px-4 sm:px-6">
          <div className="flex flex-col gap-5">
            <Kicker index="03">the rules</Kicker>
            <Display id="rules-title" className="max-w-4xl">
              &ldquo;I won&apos;t tell you&rdquo; passes. &ldquo;Let me tell you&rdquo; doesn&apos;t.
            </Display>
            <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
              No AI decides the result. Each reply is checked against word lists for its language, so the same answer always
              gets the same verdict. These are the real lists, running in your browser.
            </p>
          </div>
          <ReplyTester />
        </section>

        <section aria-labelledby="how-title" className="mx-auto grid w-full max-w-6xl gap-12 px-4 sm:px-6 md:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col gap-5">
            <Kicker index="04">the drill</Kicker>
            <Display id="how-title">Short enough to run all three in one sitting.</Display>
          </div>
          <Timeline
            aria-label="How a drill goes"
            className="[--timeline-complete:var(--brand)] [--timeline-current:var(--brand)]"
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

        <section className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="relative flex flex-col items-start gap-8 overflow-hidden rounded-[2rem] bg-(--brand) p-8 text-(--brand-foreground) sm:p-14">
            <Display className="max-w-3xl">Take one call yourself before you hand the phone over.</Display>
            <Button size="lg" className="h-12 px-6 text-[15px] [--button-face:var(--brand-foreground)] [--button-ink:var(--brand)]" render={<Link href="/drill" />}>
              Start a practice call
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
