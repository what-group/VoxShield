import Link from "next/link"

import { Button } from "@workspace/ui/components/voxshield/button"

import { Logo } from "@/components/site/logo"

export function SiteHeader({ cta = true }: { cta?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" aria-label="VoxShield home" className="me-auto rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Logo />
        </Link>
        <nav aria-label="Site" className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="shadow-none max-sm:hidden" render={<Link href="/#scripts" />}>
            Scripts
          </Button>
          <Button variant="ghost" size="sm" className="shadow-none max-sm:hidden" render={<Link href="/#rules" />}>
            Rules
          </Button>
          {cta && (
            <Button variant="primary" size="sm" render={<Link href="/drill" />}>
              Try a call
            </Button>
          )}
        </nav>
      </div>
    </header>
  )
}
