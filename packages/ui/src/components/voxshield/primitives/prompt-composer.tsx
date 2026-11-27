"use client"

import { Button } from "@workspace/ui/components/voxshield/primitives/button"
import { FileInputDropzone } from "@ui-sdk/react/file-input"
import { createParts } from "@ui-sdk/react/primitive"
import { Textarea } from "@ui-sdk/react/textarea"
import { TriggerMenuInput } from "@ui-sdk/react/trigger-menu"
import * as React from "react"

import { promptComposer } from "@workspace/ui/components/voxshield/core/prompt-composer-core"
import { cn } from "@workspace/ui/lib/utils"

const parts = createParts(promptComposer, { root: "div", attachments: "div", toolbar: "div", drop: "div", count: "span" })

type ClassName<S> = string | ((state: S) => string | undefined) | undefined
function withClass<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function PromptComposer({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return <parts.Root className={withClass("group/prompt-composer relative", className)} {...props} />
}

function PromptComposerDropzone({ className, ...props }: React.ComponentProps<typeof FileInputDropzone>) {
  return (
    <FileInputDropzone
      data-composer-part="box"
      className={withClass(
        cn(
          "group/prompt-composer-box relative isolate",
          "[transition:scale_calc(420ms*var(--vs-speed,1))_var(--ease-spring),box-shadow_calc(180ms*var(--vs-speed,1))_var(--ease-house),background-color_calc(180ms*var(--vs-speed,1))_var(--ease-house)]",
          "data-dragging:scale-[calc(1+0.012*var(--vs-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function PromptComposerDrop({ className, ...props }: React.ComponentProps<typeof parts.Drop>) {
  return (
    <parts.Drop
      className={withClass(
        cn(
          "pointer-events-none absolute inset-0 z-20 opacity-0",
          "transition-opacity duration-[calc(160ms*var(--vs-speed,1))] ease-house",
          "group-data-dragging/prompt-composer-box:opacity-100 group-data-dragging/prompt-composer-box:duration-[calc(220ms*var(--vs-speed,1))]",
          "*:translate-y-[calc(0.375rem*var(--vs-flourish,1))] *:transition-[translate] *:duration-[calc(420ms*var(--vs-speed,1))] *:ease-spring",
          "group-data-dragging/prompt-composer-box:*:translate-y-0",
          "motion-reduce:transition-none! motion-reduce:*:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function PromptComposerAttachments({ className, children, ...props }: React.ComponentProps<typeof parts.Attachments>) {
  return (
    <parts.Attachments
      className={withClass(
        cn(
          "grid grid-rows-[0fr] [transition:grid-template-rows_calc(320ms*var(--vs-speed,1))_var(--ease-house)]",
          "has-[[data-slot=attachment]:not([data-removing])]:grid-rows-[1fr] has-[[data-slot=attachment]:not([data-removing])]:[transition-duration:calc(380ms*var(--vs-speed,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    >
      {(state) => <div className="min-h-0 overflow-hidden">{typeof children === "function" ? children(state) : children}</div>}
    </parts.Attachments>
  )
}

const PromptComposerToolbar = parts.Toolbar

function PromptComposerInput({
  className,
  ...props
}: React.ComponentProps<typeof Textarea>) {
  const { value, defaultValue, onValueChange, autoResize = true, controller, ...rest } = props
  return (
    <TriggerMenuInput
      {...(rest as React.ComponentProps<typeof TriggerMenuInput>)}
      data-slot="prompt-composer-input"
      render={<Textarea autoResize={autoResize} value={value} defaultValue={defaultValue} onValueChange={onValueChange} controller={controller} />}
      className={withClass("transition-[color] duration-[calc(150ms*var(--vs-speed,1))] ease-house motion-reduce:transition-none!", className as ClassName<unknown>)}
    />
  )
}

const glyph = cn(
  "absolute inset-0 grid place-items-center",
  "opacity-(--vs-glyph) [scale:calc(1-(1-var(--vs-glyph))*(0.1+0.4*var(--vs-flourish,1)))] [rotate:calc((1-var(--vs-glyph))*-45deg*var(--vs-flourish,1))] [filter:blur(calc((1-var(--vs-glyph))*3px*var(--vs-flourish,1)))]",
  "[transition-property:opacity,scale,rotate,filter] [transition-timing-function:var(--ease-house),var(--ease-pop),var(--ease-spring),var(--ease-house)]",
  "[transition-duration:calc((140ms+var(--vs-glyph)*80ms)*var(--vs-speed,1)),calc((160ms+var(--vs-glyph)*260ms)*var(--vs-speed,1)),calc((160ms+var(--vs-glyph)*260ms)*var(--vs-speed,1)),calc((140ms+var(--vs-glyph)*100ms)*var(--vs-speed,1))]",
  "[transition-delay:calc(var(--vs-glyph)*60ms*var(--vs-speed,1))]",
  "motion-reduce:[transition:none]!",
)

function SendGlyphs() {
  return (
    <>
      <span
        data-slot="prompt-composer-send-icon"
        data-icon="send"
        className={cn(glyph, "[--vs-glyph:1] group-data-[status=submitted]/prompt-composer:[--vs-glyph:0] group-data-[status=streaming]/prompt-composer:[--vs-glyph:0]")}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 13V3.5M3.75 7.5 8 3.25l4.25 4.25" />
        </svg>
      </span>
      <span data-slot="prompt-composer-send-icon" data-icon="wait" className={cn(glyph, "[--vs-glyph:0] group-data-[status=submitted]/prompt-composer:[--vs-glyph:1]")}>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="animate-spin [animation-duration:calc(800ms*var(--vs-speed,1))] motion-reduce:[animation-duration:calc(2400ms*var(--vs-speed,1))]"
        >
          <circle cx="8" cy="8" r="5.25" opacity="0.3" />
          <path d="M8 2.75A5.25 5.25 0 0 1 13.25 8" />
        </svg>
      </span>
      <span data-slot="prompt-composer-send-icon" data-icon="stop" className={cn(glyph, "[--vs-glyph:0] group-data-[status=streaming]/prompt-composer:[--vs-glyph:1]")}>
        <svg viewBox="0 0 16 16" fill="currentColor">
          <rect x="4.25" y="4.25" width="7.5" height="7.5" rx="1.75" />
        </svg>
      </span>
    </>
  )
}

function PromptComposerSend({ className, children, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button data-slot="prompt-composer-send" pendingIndicator={null} className={withClass("relative", className)} {...props}>
      {children ?? <SendGlyphs />}
    </Button>
  )
}

function PromptComposerCount({ className, ...props }: React.ComponentProps<typeof parts.Count>) {
  return (
    <parts.Count
      className={withClass("transition-[color,opacity] duration-[calc(200ms*var(--vs-speed,1))] ease-house motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

export {
  PromptComposer,
  PromptComposerAttachments,
  PromptComposerCount,
  PromptComposerDrop,
  PromptComposerDropzone,
  PromptComposerInput,
  PromptComposerSend,
  PromptComposerToolbar,
}
export type { PromptComposerStatus, PromptComposerSubmitOn } from "@workspace/ui/components/voxshield/core/prompt-composer-core"
