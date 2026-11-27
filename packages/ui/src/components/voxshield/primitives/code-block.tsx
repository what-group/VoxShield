"use client"

import type { StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart } from "@ui-sdk/react/primitive"
import * as React from "react"

import { codeBlock } from "@workspace/ui/components/voxshield/core/code-block-core"
import { cn } from "@workspace/ui/lib/utils"

const parts = createParts(codeBlock, { root: "div", header: "div", title: "div", actions: "div", footer: "div" })

type ClassName<S> = string | ((state: S) => string | undefined) | undefined
function withClass<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = [
  "@keyframes vs-code-line{from{opacity:0;translate:-10px 0;filter:blur(3px)}}",
  "@keyframes vs-code-tick{from{stroke-dashoffset:1}}",
].join("")

function CodeBlock({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return (
    <>
      <style href="vs-code-block" precedence="default">
        {keyframes}
      </style>
      <parts.Root className={withClass("group/code-block relative", className)} {...props} />
    </>
  )
}

const CodeBlockHeader = parts.Header
const CodeBlockTitle = parts.Title
const CodeBlockActions = parts.Actions
const CodeBlockFooter = parts.Footer

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <rect x="5.25" y="5.25" width="8" height="8" rx="2" />
      <path d="M10.75 5.25V4.5a1.75 1.75 0 0 0-1.75-1.75H4.5A1.75 1.75 0 0 0 2.75 4.5V9c0 .97.78 1.75 1.75 1.75h.75" />
    </svg>
  )
}

const swapIn = "transition-[opacity,scale,filter] duration-[calc(420ms*var(--vs-speed,1))] ease-pop motion-reduce:transition-none!"
const swapOut = "transition-[opacity,scale,filter] duration-[calc(160ms*var(--vs-speed,1))] ease-house motion-reduce:transition-none!"

function CodeBlockCopyButton({
  className,
  children,
  ...props
}: PartProps<"button", StateOf<typeof codeBlock, "copy">>) {
  return usePart(
    codeBlock,
    "copy",
    {},
    {
      ...props,
      className: withClass(
        "relative transition-[scale] duration-[calc(260ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.08*var(--vs-flourish,1))] active:duration-[calc(90ms*var(--vs-speed,1))] motion-reduce:transition-none!",
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            <span className="grid place-items-center *:[grid-area:1/1]">
              <CopyIcon className={cn("size-4", state.copied ? cn(swapOut, "scale-[calc(1-0.5*var(--vs-flourish,1))] opacity-0 blur-[calc(3px*var(--vs-flourish,1))]") : swapIn)} />
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className={cn("size-4", state.copied ? swapIn : cn(swapOut, "scale-[calc(1-0.4*var(--vs-flourish,1))] opacity-0"))}
              >
                {state.copied && (
                  <path
                    d="M3.5 8.5 6.5 11.5 12.5 4.75"
                    pathLength={1}
                    className="[stroke-dasharray:1] animate-[vs-code-tick_calc(300ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_calc(80ms*var(--vs-speed,1)*var(--vs-flourish,1))_backwards] motion-reduce:animate-none"
                  />
                )}
              </svg>
            </span>
          </>
        )),
    },
    "button",
  )
}

function CodeBlockLine({
  value,
  className,
  children,
  ...props
}: { value: string } & Omit<PartProps<"span", StateOf<typeof codeBlock, "line">>, "value">) {
  return usePart(
    codeBlock,
    "line",
    { value },
    {
      ...props,
      className: withClass(
        cn(
          "relative block",
          "animate-[vs-code-line_calc(460ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-spring)_backwards]",
          "[animation-delay:calc((min(var(--code-line-index,0),16)*calc(22ms*var(--vs-speed,1))+calc(60ms*var(--vs-speed,1)))*var(--vs-flourish,1))]",
          "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_7%,transparent)]",
          "before:transition-[scale] before:duration-[calc(180ms*var(--vs-speed,1))] before:ease-house",
          "data-[variant=highlighted]:before:scale-x-100 data-[variant=added]:before:scale-x-100 data-[variant=removed]:before:scale-x-100",
          "data-[variant=highlighted]:before:duration-[calc(560ms*var(--vs-speed,1))] data-[variant=highlighted]:before:ease-spring",
          "data-[variant=highlighted]:before:[transition-delay:calc(min(var(--code-line-index,0),16)*calc(18ms*var(--vs-speed,1))*var(--vs-flourish,1))]",
          "motion-reduce:animate-none! motion-reduce:before:transition-none!",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            {state.lineNumbers && (
              <span data-slot="code-block-line-number" aria-hidden className="select-none">
                {state.number}
              </span>
            )}
            <span data-slot="code-block-line-content">
              {state.tokens.length === 0
                ? "\n"
                : state.tokens.map((token, index) => (
                    <span key={index} data-token={token.kind}>
                      {token.text}
                    </span>
                  ))}
            </span>
          </>
        )),
    },
    "span",
  )
}

function CodeBlockContent({
  className,
  children,
  ...props
}: PartProps<"pre", StateOf<typeof codeBlock, "content">>) {
  return usePart(
    codeBlock,
    "content",
    {},
    {
      ...props,
      className: withClass("isolate", className),
      children:
        children ??
        ((state) => (
          <code data-slot="code-block-code" className="block min-w-max in-data-wrap:min-w-0">
            {state.numbers.map((number) => (
              <CodeBlockLine key={number} value={number} />
            ))}
          </code>
        )),
    },
    "pre",
  )
}

export {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
}
export { tokenize, type CodeBlockLanguage, type CodeToken, type CodeTokenKind } from "@workspace/ui/components/voxshield/core/code-block-core"
