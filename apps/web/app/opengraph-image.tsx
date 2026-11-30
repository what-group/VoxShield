import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

export const alt = "VoxShield: this call is fake. Surprise scam calls that teach parents to say no"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const fonts = join(process.cwd(), "node_modules/@fontsource/geist/files")

const BG = "#0a0a0a"
const FG = "#fafafa"
const MUTED = "#a4a4a4"
const BRAND = "#c0f447"
const INK = "#121212"

export default async function Image() {
  const [medium, black] = await Promise.all([
    readFile(join(fonts, "geist-latin-500-normal.woff")),
    readFile(join(fonts, "geist-latin-900-normal.woff")),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: BG,
          color: FG,
          fontFamily: "Geist",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="56" height="56" viewBox="0 0 40 40">
            <path
              d="M9 3.5h22a6 6 0 0 1 6 6v11c0 8.4-7.6 14.6-17 18-2.6-.9-5-2.1-7.1-3.5L5 37.5l2.2-6.6C4.6 28 3 24.5 3 20.5v-11a6 6 0 0 1 6-6Z"
              fill={BRAND}
            />
            <path d="M12.2 18.2l5.6 6.4L28.6 11.6" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontSize: 40, fontWeight: 900, letterSpacing: "-0.03em" }}>voxshield</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <span style={{ fontSize: 132, fontWeight: 900, lineHeight: 0.9, letterSpacing: "-0.055em" }}>THIS CALL</span>
          <span
            style={{
              marginTop: 18,
              padding: "6px 24px 14px 18px",
              background: BRAND,
              color: INK,
              fontSize: 132,
              fontWeight: 900,
              lineHeight: 0.9,
              letterSpacing: "-0.055em",
              transform: "rotate(-2deg)",
            }}
          >
            IS FAKE
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 48 }}>
          <span style={{ fontSize: 36, fontWeight: 500, lineHeight: 1.2, maxWidth: 760 }}>
            Surprise scam calls that teach your parents to say no
          </span>
          <span style={{ fontSize: 26, fontWeight: 500, color: MUTED, flexShrink: 0, whiteSpace: "nowrap" }}>English, Hindi and Kannada</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: medium, style: "normal", weight: 500 },
        { name: "Geist", data: black, style: "normal", weight: 900 },
      ],
    },
  )
}
