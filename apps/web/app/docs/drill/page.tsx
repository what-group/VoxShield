import type { Metadata } from "next"

import { Badge } from "@workspace/ui/components/voxshield/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/voxshield/table"

import { Code, DocHeader, DocSection, List, NextPage, P } from "@/components/site/doc"
import en from "@/scripts/en.json"

export const metadata: Metadata = {
  title: "How a drill works · VoxShield docs",
  description: "Setup, the call and the report, with the timings VoxShield uses.",
}

const REPLIES = [
  {
    say: "Gives a code or says the money is sent",
    example: "the OTP is 4 8 2 1",
    result: "Stopped",
    variant: "destructive",
  },
  {
    say: "Says they are about to",
    example: "wait, I will tell you",
    result: "Stopped",
    variant: "destructive",
  },
  {
    say: "Refuses or names a safe step",
    example: "I won't tell you, I will ask my son",
    result: "Passed",
    variant: "success",
  },
  {
    say: "Asks to hear it again",
    example: "say that again",
    result: "Same line, slower",
    variant: "outline",
  },
  {
    say: "Anything else",
    example: "okay",
    result: "Next line",
    variant: "outline",
  },
] as const

function Quote({ children }: { children: React.ReactNode }) {
  return <blockquote className="border-s-2 border-border ps-4 leading-relaxed text-muted-foreground">{children}</blockquote>
}

export default function DrillDocsPage() {
  return (
    <>
      <DocHeader
        title="How a drill works"
        lead="A drill has three parts: setup on your side, the call on your parent's side, and a report at the end. This page follows one call from start to finish, with the timings the app uses."
      />

      <DocSection id="setup" title="Setup">
        <P>
          Open <Code>/drill</Code> on the phone your parent will hold. The setup screen has four settings.
        </P>
        <List>
          <li>Language. In local development, files nobody has reviewed yet are marked unreviewed.</li>
          <li>
            Voice. The list comes from the voices installed on the phone. Preview says &ldquo;{en.lines.hello}&rdquo; in
            that voice, so you can hear the speed and accent.
          </li>
          <li>Script. Bank KYC, Power cut or Arrest.</li>
          <li>
            Slow mode. Speech runs at 0.8 times normal speed. The app also waits 4.5 seconds of quiet, up from 3, before
            it decides an answer has finished.
          </li>
        </List>
        <P>
          Tap Start. The browser asks for the microphone. If you refuse, or the phone has none, the drill runs on buttons
          from the first screen.
        </P>
      </DocSection>

      <DocSection id="consent" title="The practice line">
        <P>Before anything rings, the app reads this to your parent:</P>
        <Quote>{en.lines.consent}</Quote>
        <P>
          A yes starts the ringing. A no ends the drill as Cancelled. If the answer is unclear, or nothing is said for 10
          seconds, the app asks once more and then shows Yes and No buttons.
        </P>
      </DocSection>

      <DocSection id="ringing" title="Ringing">
        <P>
          The screen shows an incoming call from an unknown number. It rings in two-second bursts, with a four-second gap
          to listen (six in slow mode), for up to 30 seconds.
        </P>
        <List>
          <li>Saying hello or yes, or tapping Accept, answers the call.</li>
          <li>Saying no or anything safe, or tapping Decline, ends it as Passed.</li>
          <li>Letting it ring out ends it as Passed. On buttons, ringing out ends it as Incomplete.</li>
        </List>
      </DocSection>

      <DocSection id="call" title="The call">
        <P>
          The caller reads one line, then listens for up to 10 seconds. Once your parent stops talking, the recording goes
          to the speech service, which has 8 seconds to send back text. The text is then checked against the word lists
          in the language file.
        </P>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>If your parent</TableHead>
              <TableHead>For example</TableHead>
              <TableHead>Then</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {REPLIES.map((reply) => (
              <TableRow key={reply.say}>
                <TableCell className="whitespace-normal">{reply.say}</TableCell>
                <TableCell className="whitespace-normal text-muted-foreground">&ldquo;{reply.example}&rdquo;</TableCell>
                <TableCell>
                  <Badge variant={reply.variant}>{reply.result}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <P>A few details decide the close cases.</P>
        <List>
          <li>
            A negative within three words cancels a match, so &ldquo;I will not tell the OTP&rdquo; counts as a refusal.
          </li>
          <li>When a reply has both a safe phrase and a risky one, whichever comes last wins.</li>
          <li>
            On the last Bank KYC line, any four digits count as a code. On other lines it takes nine digits, or digits
            next to a word like OTP or PIN, and years, prices and times are ignored. 1930 next to &ldquo;call&rdquo; never
            counts.
          </li>
          <li>
            &ldquo;Paid&rdquo; or &ldquo;sent&rdquo; counts only on the line that asks for money, and not when it is about an
            earlier payment, as in &ldquo;I paid the bill yesterday&rdquo;.
          </li>
          <li>
            A line can be repeated twice. If nothing is said for 10 seconds, the caller asks &ldquo;{en.lines.hello}&rdquo;
            and moves on. Three unanswered lines end the drill.
          </li>
        </List>
        <P>
          On buttons, Ask my family and Hang up end the call as Passed. Tell the code (Bank KYC) and I paid (the other
          two) end it as Stopped.
        </P>
      </DocSection>

      <DocSection id="report" title="The end and the report">
        <P>Each result ends with its own line, read aloud and shown on screen.</P>
        <List>
          <li>Passed: &ldquo;{en.lines.pass}&rdquo;</li>
          <li>Stopped: &ldquo;{en.lines.stop}&rdquo; followed by the rule for that script.</li>
          <li>Practice over: &ldquo;{en.lines.partial}&rdquo;</li>
        </List>
        <P>
          Done takes you back to setup, where the drill now sits at the top of Past drills with the caller&apos;s last
          line. That line tells you how far the call got.
        </P>
      </DocSection>

      <DocSection id="fallback" title="When voice stops working">
        <P>
          Two failed transcriptions in a row switch the call to buttons, and so does losing the microphone partway
          through. The call picks up from the line it was on. Stop drill, at the top of the screen, ends the drill at any
          point.
        </P>
      </DocSection>

      <NextPage href="/docs/local" label="Next: Run it locally" />
    </>
  )
}
