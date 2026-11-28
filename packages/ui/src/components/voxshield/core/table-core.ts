import { type ChangeDetails, createChange, definePrimitive, dispatch } from "@ui-sdk/core"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

type SortDirection = "ascending" | "descending" | "none"

type TableState = {
  content: string
  scrollStart: boolean
  scrollEnd: boolean
}

const table = definePrimitive({
  name: "table",
  state: (): TableState => ({ content: "", scrollStart: false, scrollEnd: false }),
  controlled: ["content", "scrollStart", "scrollEnd"],
  api: (context) => ({
    measure(el: HTMLElement) {
      const max = el.scrollWidth - el.clientWidth
      const at = Math.abs(el.scrollLeft)
      const next = { scrollStart: at > 1, scrollEnd: max - at > 1 }
      const now = context.store.get()
      if (next.scrollStart !== now.scrollStart || next.scrollEnd !== now.scrollEnd) context.store.set(next)
    },
  }),
  slots: (slot) => ({
    container: slot<object, Pick<TableState, "scrollStart" | "scrollEnd">>({
      state: (state) => ({ scrollStart: state.scrollStart, scrollEnd: state.scrollEnd }),
      attrs: (state) => ({
        "data-scroll-start": state.scrollStart ? "" : undefined,
        "data-scroll-end": state.scrollEnd ? "" : undefined,
      }),
      bind: (el, part) => {
        const measure = () => part.api.measure(el)
        measure()
        const resize = new ResizeObserver(measure)
        resize.observe(el)
        if (el.firstElementChild) resize.observe(el.firstElementChild)
        el.addEventListener("scroll", measure, { passive: true })
        return () => {
          resize.disconnect()
          el.removeEventListener("scroll", measure)
        }
      },
    }),
    root: slot({
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
    header: slot({}),
    body: slot({}),
    footer: slot({}),
    row: slot<{ selected?: boolean }, { selected: boolean }>({
      props: { selected: "boolean" },
      state: (_state, part) => ({ selected: part.props.selected ?? false }),
      attrs: (_state, part) => ({
        "data-selected": part.props.selected ? "" : undefined,
        "aria-selected": part.props.selected === undefined ? undefined : String(part.props.selected),
      }),
    }),
    cell: slot({}),
    caption: slot({}),
  }),
  agent: { actions: [] },
})

type TableHeadOptions = {
  sort?: SortDirection
  defaultSort?: SortDirection
  onSortChange?: (sort: SortDirection, details: ChangeDetails<"press">) => void
  onSort?: (sort: SortDirection, details: ChangeDetails<"press">) => void
}

type TableHeadState = {
  sort: SortDirection
  sortable: boolean
}

const isSortable = (options: TableHeadOptions) =>
  options.onSort !== undefined || options.onSortChange !== undefined || options.defaultSort !== undefined

const tableHead = definePrimitive({
  name: "table",
  label: "table-head",
  options: { sort: "string", defaultSort: "string", onSortChange: "callback", onSort: "callback" },
  controlled: ["sort", "sortable"],
  state: (options: TableHeadOptions): TableHeadState => ({
    sort: options.sort ?? options.defaultSort ?? "none",
    sortable: isSortable(options),
  }),
  sync: (options) => ({ ...(options.sort === undefined ? {} : { sort: options.sort }), sortable: isSortable(options) }),
  api: (context) => {
    const change = createChange(context)
    return {
      toggleSort(event?: Event) {
        const { sort, sortable } = context.store.get()
        if (!sortable) return false
        const next: SortDirection = sort === "ascending" ? "descending" : "ascending"
        if (dispatch(context, "onSort", next, { reason: "press", event })) return false
        return change("sort", next, { reason: "press", event })
      },
    }
  },
  slots: (slot) => ({
    head: slot<object, TableHeadState>({
      state: (state) => ({ sort: state.sort, sortable: state.sortable }),
      attrs: (state) => ({
        "aria-sort": state.sortable ? state.sort : undefined,
        "data-sort": state.sortable ? state.sort : undefined,
      }),
    }),
    sort: slot<object, { sort: SortDirection }>({
      present: (state) => state.sortable,
      state: (state) => ({ sort: state.sort }),
      attrs: (state) => ({ type: "button", "data-sort": state.sort }),
      press: ({ api }, event) => api.toggleSort(event),
    }),
    "sort-arrow": slot<object, { sort: SortDirection }>({
      present: (state) => state.sortable,
      state: (state) => ({ sort: state.sort }),
      attrs: (state) => ({ "aria-hidden": "true", "data-sort": state.sort }),
    }),
  }),
  agent: { actions: ["toggleSort"], shown: (state) => state.sortable },
})

export { type SortDirection, table, tableHead, type TableHeadOptions, type TableHeadState, type TableState }
