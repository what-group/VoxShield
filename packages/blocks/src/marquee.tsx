import { SCRIPT_IDS } from "@workspace/drill/types"
import { EN } from "@workspace/drill/en"

const LINES = [...new Set(SCRIPT_IDS.flatMap((id) => EN.lines.scripts[id]))]

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center gap-10 pe-10">
      {LINES.map((line) => (
        <li key={line} className="flex items-center gap-10 whitespace-nowrap">
          <span className="font-(family-name:--font-display) text-[clamp(1.75rem,3.4vw,2.75rem)] italic">{line}</span>
          <span className="size-2 shrink-0 rounded-full bg-(--alarm)" aria-hidden />
        </li>
      ))}
    </ul>
  )
}

export function Marquee() {
  return (
    <section aria-label="Lines the practice callers use" className="border-y border-border/60 py-6">
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <div className="flex w-max text-muted-foreground [animation:vs-marquee_90s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:[animation:none]">
          <Row />
          <Row hidden />
        </div>
      </div>
    </section>
  )
}
