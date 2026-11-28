import { DocsNav } from "@/components/site/docs-nav"
import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-8 pb-20 sm:px-6 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-12 md:pt-14">
        <aside className="md:sticky md:top-24 md:self-start">
          <DocsNav />
        </aside>
        <main className="flex max-w-2xl min-w-0 flex-col gap-12">{children}</main>
      </div>
      <SiteFooter />
    </>
  )
}
