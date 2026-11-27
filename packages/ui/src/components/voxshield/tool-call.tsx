"use client"

export * from "@workspace/ui/components/voxshield/primitives/tool-call"

import * as React from "react"

import { Badge } from "@workspace/ui/components/voxshield/badge"
import { CodeBlock, CodeBlockContent } from "@workspace/ui/components/voxshield/code-block"
import {
  ToolCall as ToolCallRoot,
  ToolCallContent as ToolCallContentPrimitive,
  ToolCallDuration as ToolCallDurationPrimitive,
  ToolCallIcon as ToolCallIconPrimitive,
  ToolCallLabel as ToolCallLabelPrimitive,
  ToolCallName as ToolCallNamePrimitive,
  ToolCallSection as ToolCallSectionPrimitive,
  ToolCallStatusText as ToolCallStatusTextPrimitive,
  ToolCallTitle as ToolCallTitlePrimitive,
  ToolCallTrigger as ToolCallTriggerPrimitive,
  formatDuration,
  serialize,
  type ToolCallStatus,
} from "@workspace/ui/components/voxshield/primitives/tool-call"
import { Speed, type SpeedProps } from "@workspace/ui/lib/voxshield"
import { cn } from "@workspace/ui/lib/utils"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function useElapsed(from: number | undefined, live: boolean) {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (!live || from === undefined) return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(timer)
  }, [from, live])
  return from === undefined ? undefined : Math.max(0, now - from)
}

type ToolCallProps = React.ComponentProps<typeof ToolCallRoot> &
  SpeedProps & {
    startedAt?: number
  }

function ToolCall({ speed, className, children, startedAt, ...props }: ToolCallProps) {
  return (
    <Speed speed={speed}>
      <ToolCallRoot
        className={withClass(
          cn(
            "@container w-full min-w-0 overflow-hidden rounded-[var(--tool-call-radius,12px)] bg-[var(--tool-call-face,var(--card))] text-[length:var(--tool-call-font,13px)] text-card-foreground",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
            "has-[[data-slot=collapsible-trigger]:focus-visible]:ring-2 has-[[data-slot=collapsible-trigger]:focus-visible]:ring-ring has-[[data-slot=collapsible-trigger]:focus-visible]:ring-offset-2 has-[[data-slot=collapsible-trigger]:focus-visible]:ring-offset-background",
          ),
          className,
        )}
        {...props}
      >
        {children ?? <ToolCallCard {...props} startedAt={startedAt} />}
      </ToolCallRoot>
    </Speed>
  )
}

function ToolCallCard({
  name,
  title,
  status = "done",
  input,
  output,
  error,
  duration,
  startedAt,
}: Pick<ToolCallProps, "name" | "title" | "status" | "input" | "output" | "error" | "duration" | "startedAt">) {
  const elapsed = useElapsed(startedAt, status === "running")
  const time = status === "running" ? formatDuration(elapsed) : formatDuration(duration)
  const hasOutput = output !== undefined && output !== null && output !== ""
  return (
    <>
      <ToolCallTrigger>
        <ToolCallIcon />
        <ToolCallTitle>{title || name}</ToolCallTitle>
        {title && name && <ToolCallName>{name}</ToolCallName>}
        <span className="ms-auto flex shrink-0 items-center gap-2 ps-1">
          {status === "approval" ? (
            <Badge variant="outline"><ToolCallStatusText /></Badge>
          ) : (
            status !== "done" && status !== "running" && <ToolCallStatusText />
          )}
          {status === "running" && <span className="sr-only"><ToolCallStatusText /></span>}
          {time && (status === "done" || status === "running") && <ToolCallDuration>{time}</ToolCallDuration>}
        </span>
      </ToolCallTrigger>
      <ToolCallContent>
        {input !== undefined && (
          <ToolCallSection kind="input">
            <ToolCallLabel>Input</ToolCallLabel>
            <ToolCallValue value={input} />
          </ToolCallSection>
        )}
        {status === "error" && error ? (
          <ToolCallSection kind="error">
            <ToolCallLabel>Error</ToolCallLabel>
            <ToolCallError>{error}</ToolCallError>
          </ToolCallSection>
        ) : hasOutput ? (
          <ToolCallSection kind="output">
            <ToolCallLabel>Output</ToolCallLabel>
            <ToolCallValue value={output} />
          </ToolCallSection>
        ) : status === "running" || status === "pending" || status === "approval" ? (
          <ToolCallSection kind="output">
            <ToolCallLabel>Output</ToolCallLabel>
            <p className="text-[12.5px] text-[color:var(--tool-call-muted,var(--muted-foreground))]">
              {status === "approval" ? "Waits for your approval." : status === "pending" ? "Not started yet." : "Waiting for the tool…"}
            </p>
          </ToolCallSection>
        ) : null}
      </ToolCallContent>
    </>
  )
}

function ToolCallTrigger({ className, ...props }: React.ComponentProps<typeof ToolCallTriggerPrimitive>) {
  return (
    <ToolCallTriggerPrimitive
      className={withClass(
        cn(
          "flex h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 ps-3 pe-3 text-start outline-none select-none",
          "hover:bg-[color-mix(in_oklab,var(--foreground)_3%,transparent)] active:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]",
          "*:data-[slot=tool-call-chevron]:text-[color:var(--tool-call-muted,var(--muted-foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToolCallIcon({ className, ...props }: React.ComponentProps<typeof ToolCallIconPrimitive>) {
  return (
    <ToolCallIconPrimitive
      className={withClass(
        cn(
          "grid size-4 shrink-0 place-items-center text-[color:var(--tool-call-ink,var(--foreground))] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          "[&_[data-mark=done]]:text-[color:var(--tool-call-success,oklch(0.62_0.16_150))]",
          "[&_[data-mark=error]]:text-[color:var(--tool-call-error,var(--destructive))]",
          "[&_[data-mark=denied]]:text-[color:var(--tool-call-muted,var(--muted-foreground))] [&_[data-mark=pending]]:text-[color:var(--tool-call-muted,var(--muted-foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToolCallTitle({ className, ...props }: React.ComponentProps<typeof ToolCallTitlePrimitive>) {
  return (
    <ToolCallTitlePrimitive
      className={withClass(
        cn(
          "min-w-0 truncate leading-[1.35] font-medium text-[color:var(--tool-call-ink,var(--foreground))]",
          "group-data-[status=pending]/tool-call:text-[color:var(--tool-call-muted,var(--muted-foreground))] group-data-[status=denied]/tool-call:text-[color:var(--tool-call-muted,var(--muted-foreground))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToolCallName({ className, ...props }: React.ComponentProps<typeof ToolCallNamePrimitive>) {
  return (
    <ToolCallNamePrimitive
      className={withClass(
        "min-w-0 shrink-[2] truncate rounded-[5px] @max-[24rem]:hidden bg-[color-mix(in_oklab,var(--muted)_80%,transparent)] px-1.5 py-[3px] font-mono text-[11px] leading-none text-[color:var(--tool-call-muted,var(--muted-foreground))]",
        className,
      )}
      {...props}
    />
  )
}

function ToolCallStatusText({ className, ...props }: React.ComponentProps<typeof ToolCallStatusTextPrimitive>) {
  return (
    <ToolCallStatusTextPrimitive
      className={withClass(
        cn(
          "text-[12px] leading-none font-medium whitespace-nowrap text-[color:var(--tool-call-muted,var(--muted-foreground))]",
          "data-[status=error]:text-[color:var(--tool-call-error,var(--destructive))]",
          "in-data-[slot=badge]:text-[length:inherit] in-data-[slot=badge]:text-[color:inherit]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToolCallDuration({ className, ...props }: React.ComponentProps<typeof ToolCallDurationPrimitive>) {
  return (
    <ToolCallDurationPrimitive
      className={withClass("text-[12px] leading-none whitespace-nowrap text-[color:var(--tool-call-muted,var(--muted-foreground))] tabular-nums", className)}
      {...props}
    />
  )
}

function ToolCallContent({ className, ...props }: React.ComponentProps<typeof ToolCallContentPrimitive>) {
  return (
    <ToolCallContentPrimitive
      className={withClass(
        cn(
          "min-w-0 shadow-[inset_0_1px_0_rgb(0_0_0/0.06)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.07)]",
          "flex flex-col gap-3 *:first:mt-3 *:last:mb-3",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ToolCallSection({ className, ...props }: React.ComponentProps<typeof ToolCallSectionPrimitive>) {
  return <ToolCallSectionPrimitive className={withClass("flex min-w-0 flex-col gap-1.5 px-3", className)} {...props} />
}

function ToolCallLabel({ className, ...props }: React.ComponentProps<typeof ToolCallLabelPrimitive>) {
  return (
    <ToolCallLabelPrimitive
      className={withClass("text-[11.5px] leading-none font-medium text-[color:var(--tool-call-muted,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

function ToolCallValue({ value, className }: { value: unknown; className?: string }) {
  const code = serialize(value)
  return (
    <CodeBlock code={code} language={typeof value === "string" ? "text" : "json"} wrap size="sm" className={cn("shadow-[0_0_0_1px_rgb(0_0_0/0.06)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07)]", className)}>
      <CodeBlockContent className="max-h-[var(--tool-call-code-height,220px)]" />
    </CodeBlock>
  )
}

function ToolCallError({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="tool-call-error"
      className={cn(
        "rounded-[10px] px-3 py-2 text-[12.5px] leading-relaxed text-[color:var(--tool-call-error,var(--destructive))]",
        "bg-[color-mix(in_oklab,var(--tool-call-error,var(--destructive))_7%,transparent)] dark:bg-[color-mix(in_oklab,var(--tool-call-error,var(--destructive))_12%,transparent)]",
        className,
      )}
      {...props}
    />
  )
}

export {
  ToolCall,
  ToolCallContent,
  ToolCallDuration,
  ToolCallError,
  ToolCallTrigger,
  ToolCallIcon,
  ToolCallLabel,
  ToolCallName,
  ToolCallSection,
  ToolCallStatusText,
  ToolCallTitle,
  ToolCallValue,
}
export type { ToolCallStatus }
