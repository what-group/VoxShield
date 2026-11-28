import { SiteFooter } from "@workspace/blocks/footer"
import { SiteHeader } from "@workspace/blocks/header"
import { Hero } from "@workspace/blocks/hero"
import {
  CallSection,
  DrillSection,
  FactsSection,
  RulesSection,
  ScriptsSection,
  StartSection,
} from "@workspace/blocks/home"
import { Marquee } from "@workspace/blocks/marquee"

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col gap-32 pb-32">
        <div className="flex flex-col gap-16">
          <Hero />
          <Marquee />
        </div>
        <ScriptsSection />
        <CallSection />
        <RulesSection />
        <DrillSection />
        <FactsSection />
        <StartSection />
      </main>
      <SiteFooter />
    </>
  )
}
