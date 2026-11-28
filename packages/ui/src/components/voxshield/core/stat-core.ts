import { definePrimitive } from "@ui-sdk/core"

type StatTrend = "up" | "down" | "flat"
type StatTone = "positive" | "negative" | "neutral"
type StatValueFormatter = (value: number) => string
type StatDeltaFormatter = (delta: number) => string

type StatOptions = {
  label?: string
  value?: number | null
  formatValue?: StatValueFormatter
  delta?: number | null
  formatDelta?: StatDeltaFormatter
  downIsGood?: boolean
  flatThreshold?: number
  loading?: boolean
}

type StatState = {
  label: string
  value: number | null
  valueText: string
  delta: number | null
  deltaText: string
  trend: StatTrend
  tone: StatTone
  loading: boolean
  downIsGood: boolean
}

const groupFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })
const defaultFormatValue: StatValueFormatter = (value) => groupFormat.format(value)
const defaultFormatDelta: StatDeltaFormatter = (delta) => {
  const value = Math.abs(delta) * 100
  return `${value < 10 ? (Math.round(value * 10) / 10).toFixed(1) : Math.round(value)}%`
}

function stateOf(options: StatOptions): StatState {
  const value = typeof options.value === "number" && Number.isFinite(options.value) ? options.value : null
  const delta = typeof options.delta === "number" && Number.isFinite(options.delta) ? options.delta : null
  const threshold = options.flatThreshold ?? 0.0005
  const downIsGood = options.downIsGood ?? false
  const trend: StatTrend = delta === null || Math.abs(delta) <= threshold ? "flat" : delta > 0 ? "up" : "down"
  const tone: StatTone = trend === "flat" ? "neutral" : (trend === "up") !== downIsGood ? "positive" : "negative"
  const format = options.formatValue ?? defaultFormatValue
  return {
    label: options.label ?? "",
    value,
    valueText: value === null ? "—" : format(value),
    delta,
    deltaText: delta === null ? "" : (options.formatDelta ?? defaultFormatDelta)(delta),
    trend,
    tone,
    loading: options.loading ?? false,
    downIsGood,
  }
}

function deltaWords(state: Pick<StatState, "trend" | "deltaText" | "delta">) {
  if (state.delta === null) return ""
  return state.trend === "flat" ? "no change" : `${state.trend} ${state.deltaText}`
}

const stat = definePrimitive({
  name: "stat",
  options: {
    label: "string",
    value: "value",
    formatValue: "value",
    delta: "value",
    formatDelta: "value",
    downIsGood: "boolean",
    flatThreshold: "number",
    loading: "boolean",
  },
  controlled: ["label", "value", "valueText", "delta", "deltaText", "trend", "tone", "loading"],
  state: (options: StatOptions): StatState => stateOf(options),
  sync: (options) => stateOf(options),
  api: () => ({}),
  slots: (slot) => ({
    root: slot<object, { label: string; trend: StatTrend; tone: StatTone; loading: boolean }>({
      role: "group",
      state: (state) => ({ label: state.label, trend: state.trend, tone: state.tone, loading: state.loading }),
      attrs: (state) => ({
        "aria-label": state.label || undefined,
        "aria-busy": state.loading ? "true" : undefined,
        "data-trend": state.trend,
        "data-tone": state.tone,
        "data-loading": state.loading ? "" : undefined,
      }),
    }),
    label: slot<object, { label: string }>({
      state: (state) => ({ label: state.label }),
      attrs: (state) => ({ "data-loading": state.loading ? "" : undefined }),
    }),
    value: slot<object, { text: string; value: number | null }>({
      state: (state) => ({ text: state.valueText, value: state.value }),
      attrs: (state) => ({ "data-loading": state.loading ? "" : undefined }),
    }),
    delta: slot<object, { text: string; words: string; trend: StatTrend; tone: StatTone }>({
      present: (state) => state.delta !== null || state.loading,
      state: (state) => ({ text: state.deltaText, words: deltaWords(state), trend: state.trend, tone: state.tone }),
      attrs: (state) => ({
        "data-trend": state.trend,
        "data-tone": state.tone,
        "data-loading": state.loading ? "" : undefined,
      }),
    }),
    comparison: slot({
      attrs: (state) => ({ "data-loading": state.loading ? "" : undefined }),
    }),
    icon: slot({
      attrs: (state) => ({ "aria-hidden": "true", "data-loading": state.loading ? "" : undefined }),
    }),
    chart: slot<object, { trend: StatTrend; tone: StatTone }>({
      state: (state) => ({ trend: state.trend, tone: state.tone }),
      attrs: (state) => ({ "data-tone": state.tone, "data-loading": state.loading ? "" : undefined }),
    }),
  }),
  agent: { actions: [] },
})

const statGroup = definePrimitive({
  name: "stat-group",
  state: () => ({}),
  api: () => ({}),
  slots: (slot) => ({
    root: slot({ role: "group" }),
    grid: slot({}),
  }),
  agent: { actions: [] },
})

export {
  defaultFormatDelta,
  deltaWords,
  stat,
  type StatDeltaFormatter,
  statGroup,
  type StatOptions,
  type StatState,
  type StatTone,
  type StatTrend,
  type StatValueFormatter,
}
