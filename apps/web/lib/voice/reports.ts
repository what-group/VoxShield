import { MAX_REPORTS, REPORTS_KEY } from "@workspace/drill/constants"
import { SCRIPT_IDS, type Report } from "@workspace/drill/types"

type Store = Pick<Storage, "getItem" | "setItem">

const RESULTS = ["pass", "stop", "partial", "incomplete"]
const listeners = new Set<() => void>()

function isReport(value: unknown): value is Report {
  if (typeof value !== "object" || value === null) return false
  const report = value as Record<string, unknown>
  return (
    typeof report.date === "string" &&
    typeof report.lastLine === "string" &&
    (SCRIPT_IDS as readonly unknown[]).includes(report.script) &&
    RESULTS.includes(String(report.result))
  )
}

export function parseReports(raw: string | null): Report[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]")
    return Array.isArray(parsed) ? parsed.filter(isReport) : []
  } catch {
    return []
  }
}

export function withReport(reports: Report[], report: Report): Report[] {
  return [report, ...reports].slice(0, MAX_REPORTS)
}

export function saveReport(store: Store, report: Report) {
  store.setItem(REPORTS_KEY, JSON.stringify(withReport(parseReports(store.getItem(REPORTS_KEY)), report)))
  listeners.forEach((listener) => listener())
}

export function subscribeReports(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

export const readReports = () => localStorage.getItem(REPORTS_KEY) ?? "[]"
export const readNoReports = () => "[]"
