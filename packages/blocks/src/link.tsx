"use client"

import * as React from "react"

export type LinkProps = React.ComponentProps<"a"> & { href: string }

function Anchor(props: LinkProps) {
  return <a {...props} />
}

const LinkContext = React.createContext<React.ComponentType<LinkProps>>(Anchor)

export function LinkProvider({ component, children }: { component: React.ComponentType<LinkProps>; children: React.ReactNode }) {
  return <LinkContext value={component}>{children}</LinkContext>
}

export function Link(props: LinkProps) {
  const Component = React.use(LinkContext)
  return <Component {...props} />
}
