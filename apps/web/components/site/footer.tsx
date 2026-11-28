import Link from "next/link"

import { Separator } from "@workspace/ui/components/voxshield/separator"

const links = [
  { href: "/drill", label: "Practice call" },
  { href: "/docs", label: "Docs" },
  { href: "/docs/local", label: "Run it locally" },
]

export function SiteFooter() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
      <Separator />
      <div className="flex flex-col gap-4 pt-6 text-[13px] text-muted-foreground sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-md text-pretty">
          VoxShield is a hackathon project. If you or a parent has lost money to a scam call, dial 1930, the national cyber
          fraud helpline.
        </p>
        <nav aria-label="Footer" className="flex gap-4">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-sm underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
