import { definePrimitive } from "@ui-sdk/core"

import { bindAgentContent } from "@workspace/ui/components/voxshield/core/agent-content-core"

const breadcrumb = definePrimitive({
  name: "breadcrumb",
  state: () => ({ content: "" }),
  controlled: ["content"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot({
      role: "navigation",
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
    list: slot({ role: "list" }),
    item: slot({ role: "listitem" }),
    link: slot({}),
    page: slot({
      role: "link",
      focus: { none: "The current page is the end of the trail, not somewhere to go." },
      press: { none: "The current page does nothing when pressed." },
      attrs: () => ({ "aria-disabled": "true", "aria-current": "page" }),
    }),
    separator: slot({
      role: "presentation",
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    ellipsis: slot({
      role: "presentation",
      attrs: () => ({ "aria-hidden": "true" }),
    }),
  }),
  agent: { actions: [] },
})

export { breadcrumb }
