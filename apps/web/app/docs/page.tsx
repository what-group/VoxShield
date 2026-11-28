import type { Metadata } from "next"

import { Badge } from "@workspace/ui/components/voxshield/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/voxshield/table"

import { Code, DocHeader, DocSection, List, NextPage, P } from "@/components/site/doc"
import { SCRIPT_LABELS } from "@/lib/drill/labels"
import { SCRIPT_IDS, type ScriptId } from "@/lib/drill/types"
import en from "@/scripts/en.json"

export const metadata: Metadata = {
  title: "Overview · VoxShield docs",
  description: "What VoxShield does, who it is for, and what it keeps.",
}

const WANTS: Record<ScriptId, string> = {
  kyc: "The OTP that just arrived",
  power: "500 rupees, paid right now",
  arrest: "Money to close a fake case",
}

const RESULTS = [
  {
    name: "Passed",
    variant: "success",
    when: "Your parent declined the call, said no, hung up, asked family, or named a safe step such as calling 1930. With the microphone on, letting the phone ring out also counts.",
  },
  {
    name: "Stopped",
    variant: "destructive",
    when: "They read out a code, said they had paid, or said they were about to.",
  },
  {
    name: "Practice over",
    variant: "secondary",
    when: "The caller got through all four lines with no decision, or three lines went unanswered.",
  },
  {
    name: "Incomplete",
    variant: "outline",
    when: "You pressed Stop drill during the ringing or the call, or the phone rang out while the call was on buttons.",
  },
  {
    name: "Cancelled",
    variant: "outline",
    when: "Your parent said no to the practice line before the phone rang. Cancelled drills are not saved.",
  },
] as const

export default function DocsPage() {
  return (
    <>
      <DocHeader
        title="What VoxShield does"
        lead="VoxShield is a web app for practising scam calls out loud. You set up the call on your phone and hand it to your parent, who then talks to a scripted caller asking for an OTP or a payment."
      />

      <DocSection id="who" title="Who it is for">
        <P>
          Two people use it. You pick the script and the language, and your parent takes the call. The call screen is
          built for the second person: one large caption at a time, a status line, and a few big buttons.
        </P>
        <P>
          The calls copy the shape of real ones. The caller claims to be from a bank, the electricity office or the
          police, makes the problem urgent, asks your parent to keep it secret, and then asks for something.
        </P>
      </DocSection>

      <DocSection id="needs" title="What you need">
        <List>
          <li>A phone or laptop with a current browser. The automated tests run in Google Chrome.</li>
          <li>A speaker, and a text-to-speech voice for the language you pick. Without a voice, the caller&apos;s lines appear as captions only.</li>
          <li>A microphone, if your parent is going to answer by voice. Without one the call runs on buttons.</li>
          <li>An internet connection, so replies can be turned into text.</li>
        </List>
      </DocSection>

      <DocSection id="scripts" title="The scripts">
        <P>Every script has four lines. When a call ends, your parent hears the rule in the last column.</P>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Script</TableHead>
              <TableHead>The caller wants</TableHead>
              <TableHead>Rule at the end</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SCRIPT_IDS.map((id) => (
              <TableRow key={id}>
                <TableCell className="font-medium">{SCRIPT_LABELS[id]}</TableCell>
                <TableCell className="whitespace-normal">{WANTS[id]}</TableCell>
                <TableCell className="whitespace-normal text-muted-foreground">{en.lines.tips[id]}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DocSection>

      <DocSection id="results" title="Results">
        <P>Each finished drill gets one of these results. The first four are saved to Past drills on the setup screen.</P>
        <dl className="flex flex-col divide-y divide-border border-y border-border">
          {RESULTS.map((result) => (
            <div key={result.name} className="grid gap-2 py-4 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
              <dt>
                <Badge variant={result.variant}>{result.name}</Badge>
              </dt>
              <dd className="leading-relaxed text-pretty">{result.when}</dd>
            </div>
          ))}
        </dl>
      </DocSection>

      <DocSection id="privacy" title="What it keeps">
        <List>
          <li>Audio is recorded only while the app waits for an answer, and only until your parent stops talking.</li>
          <li>
            Each reply is sent to Wispr Flow, a speech-to-text service, through the app&apos;s own server. Neither the
            audio nor the text is saved.
          </li>
          <li>Numbers in a reply are replaced with dots on screen, in case a real OTP is said by mistake.</li>
          <li>
            Past drills live in this browser&apos;s local storage under <Code>voxshield.reports</Code>: script, result,
            time and the caller&apos;s last line. The newest 50 are kept.
          </li>
        </List>
      </DocSection>

      <DocSection id="languages" title="Languages">
        <P>
          English, Hindi and Kannada scripts are in <Code>apps/web/scripts</Code>. Each file has a{" "}
          <Code>reviewed</Code> flag, and production builds list only the files a native speaker has checked. None has
          been checked yet, so for now the languages appear only when you run the app locally, marked unreviewed.
        </P>
      </DocSection>

      <NextPage href="/docs/drill" label="Next: How a drill works" />
    </>
  )
}
