import { animateIn, type ChangeDetails, createChange, css, definePrimitive, elements } from "@ui-sdk/core"

type MessageScrollerScroller = {
  scrollToEnd(options?: { behavior?: "instant" | "smooth" }): void
  isAtEnd(): boolean
  isSticking(): boolean
}

type MessageScrollerUnreadReason = "item-arrived" | "scroll-to-end" | "scroll"

type MessageScrollerOptions = {
  scroller?: MessageScrollerScroller
  unread?: number
  defaultUnread?: number
  onUnreadChange?: (unread: number, details: ChangeDetails<MessageScrollerUnreadReason>) => void
}

type MessageScrollerState = {
  unread: number
  ready: boolean
  history: string[]
}

const entered = new WeakSet<HTMLElement>()

function enter(el: HTMLElement) {
  if (entered.has(el)) return
  entered.add(el)
  if (el.closest("[data-history]")) return
  animateIn(el)
}

const messageScroller = definePrimitive({
  name: "message-scroller",
  options: { scroller: "value", unread: "number", defaultUnread: "number", onUnreadChange: "callback" },
  controlled: ["unread"],
  state: (options: MessageScrollerOptions): MessageScrollerState => ({
    unread: options.unread ?? options.defaultUnread ?? 0,
    ready: false,
    history: [],
  }),
  sync: (options) => (options.unread === undefined ? {} : { unread: options.unread }),
  api: (context) => {
    const change = createChange(context)
    const arrived = new Set<string>()
    const scroller = () => context.options().scroller
    const following = () => {
      const s = scroller()
      return s ? s.isSticking() || s.isAtEnd() : true
    }

    return {
      scrollToEnd(event?: Event) {
        scroller()?.scrollToEnd({ behavior: "smooth" })
        if (context.store.get().unread) change("unread", 0, { reason: "scroll-to-end", event })
      },
      watch(el: HTMLElement) {
        const frame = requestAnimationFrame(() => {
          context.store.set({ ready: true, history: elements(context, "item").map((item) => item.key) })
        })
        const onScroll = (event: Event) => {
          if (context.store.get().unread && scroller()?.isAtEnd()) change("unread", 0, { reason: "scroll", event })
        }
        el.addEventListener("scroll", onScroll, { capture: true, passive: true })
        return () => {
          cancelAnimationFrame(frame)
          el.removeEventListener("scroll", onScroll, { capture: true })
        }
      },
      arrive(el: HTMLElement, key: string, follow: boolean | undefined) {
        if (!context.store.get().ready) {
          arrived.add(key)
          entered.add(el)
        } else if (!arrived.has(key)) {
          arrived.add(key)
          if (follow) scroller()?.scrollToEnd({ behavior: "smooth" })
          else if (!following()) change("unread", context.store.get().unread + 1, { reason: "item-arrived" })
        }
        enter(el)
        return () => {
          requestAnimationFrame(() => {
            if (!el.isConnected) arrived.delete(key)
          })
        }
      },
    }
  },
  slots: (slot) => ({
    root: slot<object, { unread: number }>({
      state: (state) => ({ unread: state.unread }),
      attrs: (state) => ({
        "data-unread": state.unread ? String(state.unread) : undefined,
        style: css({ "--message-scroller-unread": String(state.unread) }),
      }),
      bind: (el, part) => part.api.watch(el),
    }),
    item: slot<{ value: string; follow?: boolean }, { history: boolean }>({
      props: { value: "string", follow: "boolean" },
      state: (state, part) => ({ history: !state.ready || state.history.includes(part.key) }),
      attrs: (state, part) => ({
        "data-history": !state.ready || state.history.includes(part.key) ? "" : undefined,
      }),
      bind: (el, part) => part.api.arrive(el, part.key, part.props.follow),
    }),
    label: slot<object, { unread: number }>({
      state: (state) => ({ unread: state.unread }),
      attrs: (state) => ({ "data-unread": state.unread ? String(state.unread) : undefined }),
    }),
  }),
  agent: { actions: ["scrollToEnd"] },
})

export {
  enter,
  messageScroller,
  type MessageScrollerOptions,
  type MessageScrollerScroller,
  type MessageScrollerUnreadReason,
}
