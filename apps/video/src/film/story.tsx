import { LINES_PER_SCRIPT } from "@workspace/drill/constants"
import { SCRIPT_LABELS } from "@workspace/drill/labels"
import { SCRIPT_IDS } from "@workspace/drill/types"

import { MARKS as M, pack } from "../score/score"
import { clamp, easeInOut, easeOut, mix, progress } from "./motion"

const EN = pack("en")

function Kicker({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-4 font-mono text-[28px] tracking-widest text-muted-foreground uppercase">
      <span className="text-(--brand)">{index}</span>
      <span className="h-px w-14 bg-border" />
      {children}
    </p>
  )
}

function Source({ children, opacity }: { children: React.ReactNode; opacity: number }) {
  return (
    <p className="font-mono text-[28px] text-muted-foreground" style={{ opacity }}>
      {children}
    </p>
  )
}

function lakh(t: number) {
  const value = mix(0, 28.15, progress(t, M.whyNumber, 0.9, easeOut))
  return value.toFixed(2)
}

function Why({ t }: { t: number }) {
  const out = progress(t, M.different - 0.35, 0.35, easeInOut)
  const numbers = progress(t, M.whyNumber - 0.2, 0.5, easeOut)
  const scripts = 1 - progress(t, M.whyNumber - 0.5, 0.4, easeInOut)
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-10" style={{ opacity: 1 - out }}>
      <Kicker index="01">why</Kicker>
      <div className="relative min-h-[520px]">
        <ol className="absolute inset-0 flex flex-col gap-7" style={{ opacity: scripts }}>
          {SCRIPT_IDS.map((id, index) => {
            const show = progress(t, M.why + 0.6 + index * 0.75, 0.5, easeOut)
            return (
              <li key={id} className="flex flex-col gap-2" style={{ clipPath: `inset(0 ${(1 - show) * 100}% 0 0)` }}>
                <span className="font-mono text-[28px] tracking-widest text-(--alarm) uppercase">{SCRIPT_LABELS[id]}</span>
                <span className="font-(family-name:--font-display) text-[64px] leading-[1.02] text-balance">
                  &quot;{EN.lines.scripts[id][LINES_PER_SCRIPT - 1]}&quot;
                </span>
              </li>
            )
          })}
        </ol>
        <div className="absolute inset-0 flex flex-col gap-6" style={{ opacity: numbers }}>
          <p className="font-(family-name:--font-display) text-[200px] leading-[0.85] text-(--brand) tabular-nums">
            {lakh(t)} lakh
          </p>
          <p className="max-w-[24ch] text-[40px] leading-tight text-balance">cyber fraud cases reported in India in 2025</p>
          <p className="text-[40px] leading-tight text-muted-foreground" style={{ opacity: progress(t, M.whyNumber + 1.4, 0.5) }}>
            ₹22,495 crore lost
          </p>
          <Source opacity={progress(t, M.whyNumber + 2, 0.5)}>Ministry of Home Affairs data, reported by ThePrint</Source>
        </div>
      </div>
    </div>
  )
}

function Different({ t }: { t: number }) {
  const enter = progress(t, M.different - 0.1, 0.45, easeOut)
  const strike = progress(t, M.differentTrain - 0.2, 0.5, easeInOut)
  const train = progress(t, M.differentTrain, 0.5, easeOut)
  const study = progress(t, M.differentStudy, 0.6, easeOut)
  const out = progress(t, M.setup - 0.4, 0.4, easeInOut)
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-12" style={{ opacity: enter * (1 - out) }}>
      <Kicker index="02">what is different</Kicker>
      <div className="flex flex-col gap-4">
        <p className="relative w-fit font-(family-name:--font-display) text-[84px] leading-none text-muted-foreground">
          Detectors warn
          <span className="absolute top-[54%] left-0 h-[5px] bg-(--alarm)" style={{ width: `${strike * 100}%` }} />
        </p>
        <p
          className="font-(family-name:--font-display) text-[110px] leading-[0.95] text-(--brand)"
          style={{ clipPath: `inset(0 ${(1 - train) * 100}% 0 0)` }}
        >
          VoxShield trains the answer
        </p>
      </div>
      <div className="flex flex-col gap-4 border-t border-border pt-8" style={{ opacity: study }}>
        <p className="text-[40px] leading-tight text-balance">
          <span className="font-semibold">1,000+ people:</span> practice on fake scams helped them spot scams, reading tips did not
        </p>
        <Source opacity={clamp(study)}>Robb and Wendel, Center for Retirement Research at Boston College</Source>
      </div>
    </div>
  )
}

export function Hook({ t }: { t: number }) {
  if (t >= M.rewind + 0.4) return null
  const first = 1 - progress(t, M.firstStop - 0.35, 0.3, easeInOut)
  const second = progress(t, M.firstStop + 0.35, 0.5, easeOut) * (1 - progress(t, M.rewind - 0.1, 0.4, easeInOut))
  return (
    <div className="absolute top-0 bottom-0 left-[110px] flex w-[470px] flex-col justify-center">
      <p
        className="absolute font-(family-name:--font-display) text-[76px] leading-[1.02] text-balance"
        style={{ opacity: first, clipPath: `inset(0 ${(1 - first) * 100}% 0 0)` }}
      >
        Your parent is on a scam call
      </p>
      <p
        className="absolute font-(family-name:--font-display) text-[76px] leading-[1.02] text-balance text-(--brand)"
        style={{ opacity: second, clipPath: `inset(0 ${(1 - second) * 100}% 0 0)` }}
      >
        This one is a drill
      </p>
    </div>
  )
}

export function Story({ t }: { t: number }) {
  if (t < M.why - 0.2 || t >= M.setup) return null
  const slide = progress(t, M.why - 0.2, 0.7, easeOut)
  return (
    <div className="absolute top-0 bottom-0 w-[860px]" style={{ left: mix(1200, 960, slide), opacity: slide }}>
      {t < M.different ? <Why t={t} /> : <Different t={t} />}
    </div>
  )
}
