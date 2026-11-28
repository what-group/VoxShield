import { Badge } from "@workspace/ui/components/voxshield/badge"

import { RESULT_BADGES, RESULT_LABELS, SCRIPT_LABELS } from "@/lib/drill/labels"
import type { Report } from "@/lib/drill/types"

const dates = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" })

export function Reports({ reports }: { reports: Report[] }) {
  return (
    <section aria-labelledby="reports" className="flex flex-col gap-3">
      <h2 id="reports" className="text-lg font-semibold">
        Past drills
      </h2>
      {reports.length === 0 ? (
        <p className="text-sm text-muted-foreground">Finished drills appear here.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {reports.map((report) => (
            <li key={report.date} className="flex flex-col gap-1 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{SCRIPT_LABELS[report.script]}</span>
                <Badge variant={RESULT_BADGES[report.result]}>{RESULT_LABELS[report.result]}</Badge>
              </div>
              <span className="text-sm text-muted-foreground">{dates.format(new Date(report.date))}</span>
              {report.lastLine && <span className="text-sm">Last line: {report.lastLine}</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
