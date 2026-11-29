export const SEED_LANGS = ["en", "hi", "kn"] as const
export const HELPLINES = ["1930", "112", "100"]
export const LINES_PER_SCRIPT = 4
export const DICTIONARY = ["OTP", "KYC", "PIN", "1930"]

export const RING_BURST_MS = 2000
export const RING_MAX_MS = 30000
export const NO_SPEECH_MS = 10000
export const RECORD_MAX_MS = 30000
export const TRANSCRIBE_TIMEOUT_MS = 8000
export const MAX_SILENT_LINES = 3
export const MAX_REPEATS = 2
export const MAX_CALLER_TURNS = 8
export const COACH_TIMEOUT_MS = 12000
export const MAX_FAILURES = 2
export const MAX_REPORTS = 50
export const MAX_BODY_BYTES = 1.5 * 1024 * 1024
export const REPORTS_KEY = "voxshield.reports"
export const NEGATION_WINDOW = 3

export const listenMs = (slow: boolean) => (slow ? 6000 : 4000)
export const endSilenceMs = (slow: boolean) => (slow ? 4500 : 3000)
export const speechRate = (slow: boolean) => (slow ? 0.8 : 1)
export const SLOW_RATE = 0.8
