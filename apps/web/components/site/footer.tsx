import Link from "next/link"

import { Logo } from "@/components/site/logo"

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-[13px] text-muted-foreground sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="flex max-w-sm flex-col gap-3">
          <Logo className="text-foreground" />
          <p className="text-pretty">
            Lost money to a scam call in India? Dial 1930, the national cyber fraud helpline, as soon as you can.
          </p>
        </div>
        <nav aria-label="Footer" className="flex gap-5 font-mono text-[12px]">
          <Link href="/drill" className="rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            practice call
          </Link>
          <Link href="/#scripts" className="rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            scripts
          </Link>
          <Link href="/#rules" className="rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            rules
          </Link>
        </nav>
      </div>
    </footer>
  )
}
