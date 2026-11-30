import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"

import "@workspace/ui/globals.css"
import "@workspace/blocks/site.css"
import { cn } from "@workspace/ui/lib/utils"

import { NextLinkProvider } from "@/components/link-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { SITE, siteUrl } from "@/lib/site"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontDisplay = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "scam call practice",
    "OTP scam",
    "digital arrest scam",
    "KYC scam",
    "cyber fraud India",
    "elderly parents",
    "scam awareness",
    "voice AI",
    "Hindi",
    "Kannada",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "en_IN",
    title: SITE.title,
    description: SITE.description,
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={cn(
        "scroll-smooth antialiased motion-reduce:scroll-auto",
        fontMono.variable,
        fontDisplay.variable,
        "font-sans",
        geist.variable,
      )}
    >
      <body>
        <ThemeProvider>
          <NextLinkProvider>{children}</NextLinkProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
