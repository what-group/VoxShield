"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { Button } from "@workspace/ui/components/voxshield/button"
import { cn } from "@workspace/ui/lib/utils"

export const DOCS = [
  { href: "/docs", label: "Overview" },
  { href: "/docs/drill", label: "How a drill works" },
  { href: "/docs/local", label: "Run it locally" },
]

export function DocsNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Docs" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {DOCS.map((page) => {
        const current = pathname === page.href
        return (
          <Button
            key={page.href}
            variant="ghost"
            size="sm"
            aria-current={current ? "page" : undefined}
            className={cn("shrink-0 justify-start shadow-none", current ? "bg-accent text-foreground" : "text-muted-foreground")}
            render={<Link href={page.href} />}
          >
            {page.label}
          </Button>
        )
      })}
    </nav>
  )
}
