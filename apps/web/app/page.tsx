import { SiteFooter } from "@workspace/blocks/footer"
import { SiteHeader } from "@workspace/blocks/header"
import { Hero } from "@workspace/blocks/hero"
import {
  CallSection,
  FactsSection,
  HowSection,
  ProblemSection,
  RulesSection,
  ScriptsSection,
  StartSection,
} from "@workspace/blocks/home"

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-col gap-28 pb-28 sm:gap-36 sm:pb-36">
        <Hero />
        <ProblemSection />
        <HowSection />
        <CallSection />
        <ScriptsSection />
        <RulesSection />
        <FactsSection />
        <StartSection />
      </main>
      <SiteFooter />
    </>
  )
}
