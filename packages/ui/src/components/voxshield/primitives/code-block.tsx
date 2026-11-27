"use client"

import type { StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart } from "@ui-sdk/react/primitive"
import * as React from "react"

import { codeBlock } from "@workspace/ui/components/voxshield/core/code-block-core"
import { withClass } from "@workspace/ui/lib/class-name"
import { CopyStateIcon } from "@workspace/ui/lib/icons"
import { cn } from "@workspace/ui/lib/utils"

const parts = createParts(codeBlock, { root: "div", header: "div", title: "div", actions: "div", footer: "div" })

const keyframes = "@keyframes vs-code-line{from{opacity:0;translate:-10px 0;filter:blur(3px)}}"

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
            <CopyStateIcon copied={state.copied} className="size-4" />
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
