import Link from "next/link"

import { Button } from "@workspace/ui/components/voxshield/button"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" className="me-auto rounded-md text-[15px] font-semibold tracking-tight outline-none focus-visible:ring-2 focus-visible:ring-ring">
          voxshield
        </Link>
        <nav aria-label="Site" className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="max-sm:hidden" render={<Link href="/docs/drill" />}>
            How it works
          </Button>
          <Button variant="ghost" size="sm" render={<Link href="/docs" />}>
            Docs
          </Button>
          <Button variant="primary" size="sm" render={<Link href="/drill" />}>
            Try a call
          </Button>
        </nav>
      </div>
    </header>
  )
}
