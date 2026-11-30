#import "@preview/cetz:0.5.3"

#let ink = rgb("#0d0d0d")
#let panel = rgb("#171717")
#let line-color = rgb("#333333")
#let paper = rgb("#f2f2f2")
#let muted = rgb("#a6a6a6")
#let lime = rgb("#c0f447")
#let alarm = rgb("#f4421d")

#let display = "Instrument Serif"
#let sans = "Geist"
#let mono = "Geist Mono"

#let label(body, fill: lime) = text(font: mono, size: 9.5pt, weight: 500, tracking: 0.04em, fill: fill, upper(body))

#let source(body) = text(size: 9pt, fill: muted, body)

#let theme(doc) = {
  set page(
    paper: "presentation-16-9",
    fill: ink,
    margin: (x: 48pt, top: 34pt, bottom: 40pt),
    footer: context if here().page() > 1 {
      set text(font: mono, size: 8.5pt, fill: muted)
      grid(
        columns: (1fr, auto),
        [VoxShield],
        counter(page).display("1 / 1", both: true),
      )
    },
  )
  set text(font: sans, size: 14pt, fill: paper, lang: "en", hyphenate: false)
  set par(leading: 0.6em, spacing: 0.9em)
  set smartquote(enabled: false)
  show link: it => underline(offset: 2pt, stroke: 0.5pt + muted, it)
  show heading.where(level: 1): it => block(
    below: 0pt,
    text(font: display, size: 36pt, weight: 400, bottom-edge: "descender", it.body),
  )
  doc
}

#let slide(kicker, title, body) = {
  pagebreak(weak: true)
  label(kicker)
  v(1pt)
  heading(level: 1, title)
  v(14pt)
  body
}

#let takeaway(body) = block(
  width: 100%,
  stroke: (left: 2.5pt + lime),
  inset: (left: 12pt, y: 4pt),
  text(size: 13.5pt, body),
)

#let sheet(columns: auto, header: (), size: 9.5pt, ..cells) = {
  set text(size: size)
  set par(leading: 0.42em, spacing: 0.5em)
  table(
    columns: columns,
    stroke: (x, y) => (bottom: 0.6pt + line-color),
    inset: (x: 6pt, y: 4.5pt),
    fill: (x, y) => if y == 0 { panel } else { none },
    align: left + top,
    table.header(..header.map(item => text(font: mono, size: 8pt, fill: muted, upper(item)))),
    ..cells,
  )
}

#let points(size: 12pt, gap: 9pt, ..items) = {
  set text(size: size)
  set par(leading: 0.5em)
  grid(
    columns: (12pt, 1fr),
    row-gutter: gap,
    column-gutter: 4pt,
    ..items.pos().map(item => (text(fill: lime, weight: 700)[+], item)).flatten(),
  )
}

#let phone(name, alt, width: 120pt) = box(
  width: width,
  radius: width * 0.165,
  clip: true,
  image("assets/" + name + ".png", width: width, alt: alt),
)

#let diagram(body) = cetz.canvas(length: 1pt, body)

#let entry(title, detail, color: paper) = {
  set par(leading: 0.5em, spacing: 0.55em)
  text(size: 12pt, weight: 600, fill: color, title)
  if detail != none {
    parbreak()
    text(size: 10pt, fill: muted, detail)
  }
}

#let node(x, y, w, h, body, edge: line-color, back: panel, place-at: horizon) = {
  import cetz.draw: *
  rect((x, y), (x + w, y - h), radius: 7, fill: back, stroke: 0.9pt + edge)
  content(
    (x + w / 2, y - h / 2),
    box(width: (w - 16) * 1pt, height: (h - 12) * 1pt, align(center + place-at, body)),
  )
}

#let arrow(..points, color: muted, both: false, dashed: false) = cetz.draw.line(
  ..points.pos(),
  stroke: (paint: color, thickness: 1pt, dash: if dashed { "dashed" } else { none }),
  mark: (
    end: ">",
    start: if both { ">" } else { none },
    fill: color,
    stroke: (paint: color, dash: none),
    length: 6,
    width: 5,
  ),
)

#let note(x, y, body, color: muted, anchor: "center") = cetz.draw.content(
  (x, y),
  anchor: anchor,
  text(size: 9.5pt, fill: color, body),
)
