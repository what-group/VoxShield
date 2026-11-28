import { Badge } from "@workspace/ui/components/voxshield/badge"

import { RESULT_BADGES, RESULT_LABELS, SCRIPT_LABELS } from "@workspace/drill/labels"
import type { Report } from "@workspace/drill/types"

const dates = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" })

export function Reports({ reports }: { reports: Report[] }) {
  return (
    <section aria-labelledby="reports" className="flex flex-col gap-3">
      <h2 id="reports" className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">
        Past drills
      </h2>
      {reports.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-4 text-[14px] text-muted-foreground">
          Finished drills appear here, with how far the caller got.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-2xl bg-card ring-1 ring-border">
          {reports.map((report) => (
            <li key={report.date} className="flex flex-col gap-1.5 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">{SCRIPT_LABELS[report.script]}</span>
                <Badge variant={RESULT_BADGES[report.result]}>{RESULT_LABELS[report.result]}</Badge>
              </div>
              <span className="text-[13px] text-muted-foreground">{dates.format(new Date(report.date))}</span>
              {report.lastLine && <span className="text-[14px]">Last line: {report.lastLine}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
