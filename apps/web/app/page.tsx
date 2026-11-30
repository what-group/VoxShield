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

import { SITE, siteUrl } from "@/lib/site"

const structured = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE.name,
  url: siteUrl(),
  description: SITE.description,
  applicationCategory: "SecurityApplication",
  operatingSystem: "Web",
  inLanguage: ["en", "hi", "kn"],
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
}

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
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
