import * as React from "react"
import { createPortal } from "react-dom"

const DOC = "<!doctype html><html class=\"dark font-sans antialiased\"><head></head><body></body></html>"

type Frame = { element: HTMLIFrameElement; loaded: Promise<void> }
const frames = new Map<string, Frame>()

const MARKER = "--film-sheet"

function ours(node: HTMLLinkElement | HTMLStyleElement): boolean {
  if (node instanceof HTMLLinkElement) return node.href.endsWith("film.css")
  return node.textContent?.includes(MARKER) ?? false
}

function copyStyles(target: Document): Promise<void>[] {
  return [...document.querySelectorAll<HTMLLinkElement | HTMLStyleElement>("link[rel=stylesheet], style")].filter(ours).map((node) => {
    if (node instanceof HTMLLinkElement) {
      const link = target.createElement("link")
      link.rel = "stylesheet"
      link.href = node.href
      target.head.append(link)
      return new Promise<void>((resolve) => {
        link.onload = () => resolve()
        link.onerror = () => resolve()
      })
    }
    const style = target.createElement("style")
    style.textContent = node.textContent
    target.head.append(style)
    return Promise.resolve()
  })
}

function prepare(element: HTMLIFrameElement): Promise<void> {
  return new Promise((resolve) => {
    const setup = () => {
      const doc = element.contentDocument
      if (!doc || doc.URL !== "about:srcdoc" || doc.readyState !== "complete" || doc.head.dataset.ready) return
      doc.head.dataset.ready = "true"
      void Promise.all(copyStyles(doc)).then(() => resolve())
    }
    element.addEventListener("load", setup)
    setup()
  })
}

export function documentOf(name: string): Document | null {
  return frames.get(name)?.element.contentDocument ?? null
}

export function frameOf(name: string): HTMLIFrameElement | null {
  return frames.get(name)?.element ?? null
}

export type Scroll = { anchor: string; offset: number } | number

function scrollTop(doc: Document, scroll: Scroll): number {
  if (typeof scroll === "number") return scroll
  const target = doc.querySelector(scroll.anchor)
  if (!target) return 0
  return target.getBoundingClientRect().top + (doc.defaultView?.scrollY ?? 0) + scroll.offset
}

export function Screen({
  name,
  width,
  height,
  scroll = 0,
  className,
  style,
  children,
}: {
  name: string
  width: number
  height: number
  scroll?: Scroll | { from: Scroll; to: Scroll; progress: number }
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  const [body, setBody] = React.useState<HTMLElement | null>(null)

  const attach = React.useCallback(
    (element: HTMLIFrameElement | null) => {
      if (!element || frames.get(name)?.element === element) return
      const loaded = prepare(element).then(() => setBody(element.contentDocument?.body ?? null))
      frames.set(name, { element, loaded })
    },
    [name],
  )

  React.useLayoutEffect(() => {
    const doc = documentOf(name)
    const view = doc?.defaultView
    if (!doc || !view || !body) return
    const top =
      typeof scroll === "object" && "progress" in scroll
        ? scrollTop(doc, scroll.from) + (scrollTop(doc, scroll.to) - scrollTop(doc, scroll.from)) * scroll.progress
        : scrollTop(doc, scroll)
    view.scrollTo(0, Math.max(0, Math.round(top)))
  })

  return (
    <iframe
      ref={attach}
      title={name}
      srcDoc={DOC}
      width={width}
      height={height}
      scrolling="no"
      className={className}
      style={{ border: 0, display: "block", width, height, colorScheme: "dark", ...style }}
    >
      {body ? createPortal(children, body) : null}
    </iframe>
  )
}

export async function ready(): Promise<void> {
  await Promise.all([...frames.values()].map((frame) => frame.loaded))
  await Promise.all(
    [...frames.values()].map(async ({ element }) => {
      const doc = element.contentDocument
      if (!doc) return
      await Promise.all(
        ['400 16px "Geist Variable"', '600 16px "Geist Variable"', '400 16px "Geist Mono Variable"', '400 16px "Instrument Serif"'].map(
          (font) => doc.fonts.load(font),
        ),
      )
      await doc.fonts.ready
    }),
  )
  await document.fonts.ready
}

export function freeze(seconds: number) {
  for (const { element } of frames.values()) {
    const doc = element.contentDocument
    if (!doc) continue
    for (const animation of doc.getAnimations()) {
      const iterations = animation.effect?.getComputedTiming().iterations
      if (iterations === Infinity) {
        animation.pause()
        animation.currentTime = seconds * 1000
      } else {
        animation.finish()
      }
    }
  }
}
