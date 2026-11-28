import { bindLayer, type ChangeDetails, createChange, definePrimitive, type LayerDismissReason } from "@ui-sdk/core"

type SidebarCollapsedChangeReason = "trigger-press" | "imperative"
type SidebarOpenMobileChangeReason = "trigger-press" | "item-press" | LayerDismissReason | "breakpoint" | "imperative"

type SidebarOptions = {
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean, details: ChangeDetails<SidebarCollapsedChangeReason>) => void
  openMobile?: boolean
  defaultOpenMobile?: boolean
  onOpenMobileChange?: (open: boolean, details: ChangeDetails<SidebarOpenMobileChangeReason>) => void
  mobileBreakpoint?: number
}

type SidebarState = {
  collapsed: boolean
  openMobile: boolean
  isMobile: boolean
  ready: boolean
}

type MenuButtonProps = {
  isActive?: boolean
  tooltip?: string
  href?: string
}

const on = (value: boolean) => (value ? "" : undefined)

const shellAttrs = (state: SidebarState) => ({
  "data-collapsed": on(!state.isMobile && state.collapsed),
  "data-mobile": on(state.isMobile),
  "data-open": on(state.isMobile && state.openMobile),
})

const sidebar = definePrimitive({
  name: "sidebar",
  options: {
    collapsed: "boolean",
    defaultCollapsed: "boolean",
    onCollapsedChange: "callback",
    openMobile: "boolean",
    defaultOpenMobile: "boolean",
    onOpenMobileChange: "callback",
    mobileBreakpoint: "number",
  },
  controlled: ["collapsed", "openMobile"],
  state: (options: SidebarOptions): SidebarState => ({
    collapsed: options.collapsed ?? options.defaultCollapsed ?? false,
    openMobile: options.openMobile ?? options.defaultOpenMobile ?? false,
    isMobile: false,
    ready: false,
  }),
  sync: (options) => ({
    ...(options.collapsed === undefined ? {} : { collapsed: options.collapsed }),
    ...(options.openMobile === undefined ? {} : { openMobile: options.openMobile }),
  }),
  api: (context) => {
    const change = createChange(context)
    let remeasure: (() => void) | undefined
    let width = context.options().mobileBreakpoint
    context.onOptions((options) => {
      if (options.mobileBreakpoint === width) return
      width = options.mobileBreakpoint
      remeasure?.()
    })

    const pageTrigger = () => {
      const shell = context.element("provider")
      const aside = context.element("root")
      if (!shell) return undefined
      return [...shell.querySelectorAll<HTMLElement>('[data-slot="sidebar-trigger"]')].find((el) => !aside?.contains(el))
    }

    const setOpenMobile = (open: boolean, details: { reason?: SidebarOpenMobileChangeReason; event?: Event } = {}) => {
      const aside = context.element("root")
      const focusInside = !open && !!aside && typeof document !== "undefined" && aside.contains(document.activeElement)
      const changed = change("openMobile", open, { reason: details.reason ?? "imperative", event: details.event })
      if (changed && focusInside) pageTrigger()?.focus({ preventScroll: true })
      return changed
    }

    const setCollapsed = (collapsed: boolean, details: { reason?: SidebarCollapsedChangeReason; event?: Event } = {}) =>
      change("collapsed", collapsed, { reason: details.reason ?? "imperative", event: details.event })

    return {
      setCollapsed,
      setOpenMobile,
      toggle(event?: Event) {
        const { isMobile, openMobile, collapsed } = context.store.get()
        const reason = event ? "trigger-press" : "imperative"
        return isMobile ? setOpenMobile(!openMobile, { reason, event }) : setCollapsed(!collapsed, { reason, event })
      },
      choose(event?: Event) {
        if (context.store.get().isMobile) setOpenMobile(false, { reason: "item-press", event })
      },
      watch(el: HTMLElement) {
        const measure = () => {
          const narrow = el.clientWidth < (context.options().mobileBreakpoint ?? 640)
          if (narrow === context.store.get().isMobile) return
          context.store.set({ isMobile: narrow })
          if (!narrow && context.store.get().openMobile) setOpenMobile(false, { reason: "breakpoint" })
        }
        remeasure = measure
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(el)
        return () => {
          observer.disconnect()
          if (remeasure === measure) remeasure = undefined
        }
      },
      sheet(el: HTMLElement) {
        let unbind: (() => void) | undefined
        const update = () => {
          const { isMobile, openMobile } = context.store.get()
          const open = isMobile && openMobile
          if (open && !unbind)
            unbind = bindLayer(el, {
              contains: (target) =>
                target instanceof Element && !!target.closest('[data-slot="sidebar-trigger"]') && !!context.element("provider")?.contains(target),
              onDismiss: (reason, event) => setOpenMobile(false, { reason, event }),
            })
          else if (!open && unbind) {
            unbind()
            unbind = undefined
          }
        }
        update()
        const stop = context.store.subscribe(update)
        return () => {
          stop()
          unbind?.()
        }
      },
      settle() {
        const timer = setTimeout(() => context.store.set({ ready: true }), 60)
        return () => clearTimeout(timer)
      },
    }
  },
  slots: (slot) => ({
    provider: slot<object, { collapsed: boolean; isMobile: boolean; openMobile: boolean }>({
      state: (state) => ({ collapsed: state.collapsed, isMobile: state.isMobile, openMobile: state.openMobile }),
      attrs: shellAttrs,
      bind: (el, part) => part.api.watch(el),
    }),
    root: slot<object, { collapsed: boolean; isMobile: boolean; open: boolean }>({
      state: (state) => ({ collapsed: !state.isMobile && state.collapsed, isMobile: state.isMobile, open: state.isMobile && state.openMobile }),
      attrs: (state, part) => ({
        id: `${part.id}-sidebar`,
        ...shellAttrs(state),
        inert: on(state.isMobile && !state.openMobile),
      }),
      bind: (el, part) => part.api.sheet(el),
    }),
    scrim: slot<object, { open: boolean }>({
      present: (state) => state.isMobile,
      state: (state) => ({ open: state.openMobile }),
      attrs: (state) => ({ "aria-hidden": "true", "data-open": on(state.openMobile) }),
    }),
    trigger: slot<object, { open: boolean; isMobile: boolean }>({
      state: (state) => ({ open: state.isMobile ? state.openMobile : !state.collapsed, isMobile: state.isMobile }),
      attrs: (state, part) => {
        const open = state.isMobile ? state.openMobile : !state.collapsed
        return {
          type: "button",
          "aria-controls": `${part.id}-sidebar`,
          "aria-expanded": String(open),
          "aria-label": state.isMobile ? (open ? "Close sidebar" : "Open sidebar") : open ? "Collapse sidebar" : "Expand sidebar",
          "data-open": on(open),
        }
      },
      press: ({ api }, event) => api.toggle(event),
    }),
    header: slot({}),
    footer: slot({}),
    content: slot<object, { ready: boolean }>({
      state: (state) => ({ ready: state.ready }),
      attrs: (state) => ({ "data-ready": on(state.ready) }),
      bind: (_el, part) => part.api.settle(),
    }),
    group: slot({}),
    "group-label": slot({}),
    "group-content": slot({}),
    menu: slot({}),
    "menu-item": slot({}),
    "menu-button": slot<MenuButtonProps & { id?: string }, { active: boolean; collapsed: boolean }>({
      props: { id: "id", isActive: "boolean", tooltip: "string", href: "string" },
      state: (state, part) => ({ active: !!part.props.isActive, collapsed: !state.isMobile && state.collapsed }),
      attrs: (state, part) => ({
        id: part.props.id,
        ...(part.props.href === undefined ? { type: "button" } : { href: part.props.href }),
        "data-active": on(!!part.props.isActive),
        "aria-current": part.props.isActive ? "page" : undefined,
        title: !state.isMobile && state.collapsed ? part.props.tooltip : undefined,
      }),
      press: ({ api }, event) => api.choose(event),
    }),
    label: slot({}),
    "menu-badge": slot({}),
    inset: slot({}),
  }),
  agent: { actions: ["toggle", "setCollapsed", "setOpenMobile"] },
})

export {
  sidebar,
  type MenuButtonProps as SidebarMenuButtonOptions,
  type SidebarCollapsedChangeReason,
  type SidebarOpenMobileChangeReason,
  type SidebarOptions,
  type SidebarState,
}
