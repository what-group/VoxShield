import type { Metadata } from "next"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/voxshield/table"

import { Code, Command, DocHeader, DocSection, List, P } from "@/components/site/doc"

export const metadata: Metadata = {
  title: "Run it locally · VoxShield docs",
  description: "Install VoxShield, set the speech key, run the tests and add a language.",
}

const ENV = [
  {
    name: "WISPR_API_KEY",
    use: "Sends replies to Wispr Flow for transcription. Without it every transcription fails and drills fall back to buttons.",
  },
  {
    name: "UPSTASH_REDIS_REST_URL",
    use: "Rate limits the transcribe route across servers. Outside production the app ignores it and counts in memory: 10 requests a minute and 300 a day for each address.",
  },
  {
    name: "UPSTASH_REDIS_REST_TOKEN",
    use: "Token for the same Redis database. In production the transcribe route refuses requests when either Upstash value is missing or the database cannot be reached.",
  },
]

const PATHS = [
  { path: "apps/web/app", holds: "Routes: this site, /drill, /check and the /api/transcribe handler" },
  { path: "apps/web/lib/drill", holds: "Text handling, the reply rules and the reducer that runs a drill. No browser or server code." },
  { path: "apps/web/lib/voice", holds: "Speech, ringing, voice detection and saved reports, run by hooks/use-drill.ts" },
  { path: "apps/web/lib/server", holds: "The Wispr Flow client and the rate limiter" },
  { path: "apps/web/scripts", holds: "One language file per language, named by its Wispr language code" },
  { path: "packages/ui", holds: "The VoxShield components and their motion tokens" },
]

export default function LocalDocsPage() {
  return (
    <>
      <DocHeader
        title="Run it locally"
        lead="VoxShield is a pnpm and Turborepo monorepo. The app is in apps/web and runs on Next.js 16. The components it uses are in packages/ui."
      />

      <DocSection id="requirements" title="Requirements">
        <List>
          <li>Node.js 20.9 or newer and pnpm 11.</li>
          <li>A Wispr Flow API key for transcription.</li>
          <li>Google Chrome, if you want to run the browser tests.</li>
        </List>
      </DocSection>

      <DocSection id="start" title="Install and start">
        <Command title="Install" code="pnpm install" />
        <P>
          Copy the example environment file and put your Wispr Flow key in <Code>WISPR_API_KEY</Code>. The Upstash
          values can stay empty on your machine.
        </P>
        <Command title="Environment" code="cp apps/web/.env.example apps/web/.env.local" />
        <Command title="Start" code="pnpm dev" />
        <P>
          The site opens on <Code>http://localhost:3000</Code> and the drill on <Code>/drill</Code>. Before each start, a
          script copies the voice detection model and its WebAssembly runtime into <Code>apps/web/public/vad</Code>.
        </P>
        <P>
          Browsers only allow the microphone on a secure page. Localhost counts as one. To try the drill on a phone, open
          it over HTTPS, for example through a tunnel.
        </P>
      </DocSection>

      <DocSection id="env" title="Environment variables">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>What it does</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ENV.map((item) => (
              <TableRow key={item.name}>
                <TableCell className="align-top">
                  <Code>{item.name}</Code>
                </TableCell>
                <TableCell className="whitespace-normal">{item.use}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DocSection>

      <DocSection id="checks" title="Checks">
        <P>Run these from the repository root. Turborepo runs each one in every package that has it.</P>
        <Command title="Lint, types, unit tests, build" code={"pnpm lint\npnpm typecheck\npnpm test\npnpm build"} />
        <P>
          The browser tests play one full drill per script in Chrome on port 3300. A recording in{" "}
          <Code>e2e/speech.wav</Code> stands in for the microphone, and the transcribe route is stubbed with fixed
          replies, so these tests need no Wispr key.
        </P>
        <Command title="Browser tests" code="pnpm --filter web test:e2e" />
        <P>
          In development, <Code>/check</Code> lists sample sentences for each language. Say one or upload a recording to
          see whether Wispr changed the digits or dropped a self-correction.
        </P>
      </DocSection>

      <DocSection id="layout" title="Where things are">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Path</TableHead>
              <TableHead>Holds</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PATHS.map((item) => (
              <TableRow key={item.path}>
                <TableCell className="align-top">
                  <Code>{item.path}</Code>
                </TableCell>
                <TableCell className="whitespace-normal">{item.holds}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DocSection>

      <DocSection id="language" title="Add a language">
        <List>
          <li>
            Copy <Code>apps/web/scripts/en.json</Code> to a new file named after a code from{" "}
            <Code>lib/drill/langs.ts</Code>, such as <Code>ta.json</Code> for Tamil.
          </li>
          <li>
            Translate the lines, then the word lists the rules read: commands, keywords, negatives, number words and
            words for an earlier time.
          </li>
          <li>
            Leave <Code>reviewed</Code> as <Code>false</Code>. The language shows up locally straight away. A native
            speaker checks the file and sets it to <Code>true</Code> before it appears in production.
          </li>
        </List>
      </DocSection>
    </>
  )
}
