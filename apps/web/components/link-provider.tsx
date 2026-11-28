"use client"

import NextLink from "next/link"

import { LinkProvider } from "@workspace/blocks/link"

export function NextLinkProvider({ children }: { children: React.ReactNode }) {
  return <LinkProvider component={NextLink}>{children}</LinkProvider>
}
