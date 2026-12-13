"use client"

import * as React from "react"

import {
  createToaster,
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@workspace/ui/components/voxshield/toast"
import { StrokeIcon } from "@workspace/ui/lib/icons"
import { cn } from "@workspace/ui/lib/utils"

import { rupees, type Bait, type Loss, type Message } from "@workspace/drill/bait"

type Props = { bait: Bait | null; onTap: () => void; onReject: () => void }

const BODY = "text-[17px] leading-snug text-pretty text-foreground"

function announce(message: Message): string {
  if (message.kind === "link") return `${message.body} ${message.link}`
  if (message.kind === "pay") return `${message.payee} is requesting ${rupees(message.amount)} rupees. ${message.body}`
  return message.body
}

function MessageIcon({ kind }: { kind: Message["kind"] }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full [&_svg]:size-4",
        kind === "pay" ? "bg-foreground text-background" : "bg-(--brand) text-(--brand-foreground)",
      )}
    >
      {kind === "pay" ? (
        <StrokeIcon strokeWidth={1.8}>
          <path d="M8 2.5v11M11 5H6.75a1.75 1.75 0 0 0 0 3.5h2.5a1.75 1.75 0 0 1 0 3.5H5" />
        </StrokeIcon>
      ) : (
        <StrokeIcon strokeWidth={1.8}>
          <path d="M2.5 4.5a1.5 1.5 0 0 1 1.5-1.5h8a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H7l-3 2.5V11a1.5 1.5 0 0 1-1.5-1.5Z" />
        </StrokeIcon>
      )}
    </span>
  )
}

function CodeBody({ body, code }: { body: string; code: string }) {
  const at = body.indexOf(code)
  if (at < 0) return <ToastDescription className={BODY}>{body}</ToastDescription>
  return (
    <ToastDescription className={BODY}>
      {body.slice(0, at)}
      <span className="font-mono text-[1.35em] font-semibold tracking-[0.14em]">{code}</span>
      {body.slice(at + code.length)}
    </ToastDescription>
  )
}

function Content({ message, onTap }: { message: Message; onTap: () => void }) {
  if (message.kind === "code") return <CodeBody body={message.body} code={message.code} />
  if (message.kind === "link")
    return (
      <div className="flex flex-col items-start gap-1">
        <ToastDescription className={BODY}>{message.body}</ToastDescription>
        <button
          type="button"
          onClick={onTap}
          className="cursor-pointer text-start text-[17px] font-medium break-all text-sky-700 underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-sky-400"
        >
          {message.link}
        </button>
      </div>
    )
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="text-[15px] text-muted-foreground">{message.payee} is requesting</p>
        <p className="font-(family-name:--font-display) text-5xl leading-none tabular-nums">₹{rupees(message.amount)}</p>
        <ToastDescription className="text-[15px] leading-snug text-muted-foreground">{message.body}</ToastDescription>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <ToastClose
          aria-label="Decline"
          className="h-12 w-full self-auto rounded-xl bg-muted text-[16px] font-medium text-foreground hover:bg-muted"
        >
          Decline
        </ToastClose>
        <button
          type="button"
          onClick={onTap}
          className="h-12 cursor-pointer rounded-xl bg-foreground text-[16px] font-semibold text-background outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Pay ₹{rupees(message.amount)}
        </button>
      </div>
    </div>
  )
}

export function PhoneMessages({ bait, onTap, onReject }: Props) {
  const [toaster] = React.useState(() => createToaster())
  const reject = React.useEffectEvent(onReject)

  React.useEffect(() => {
    if (!bait) return
    const id = `message-${bait.sent}`
    toaster({
      id,
      title: bait.from,
      description: announce(bait),
      data: bait,
      duration: Infinity,
      priority: "assertive",
      onDismiss: ({ reason }) => {
        if (reason !== "imperative") reject()
      },
    })
    return () => {
      toaster.dismiss(id)
    }
  }, [toaster, bait])

  return (
    <ToastRegion toaster={toaster} side="top" align="center" aria-label="Messages" className="[--toast-width:28rem]">
      {(item) => {
        const message = item.data as Message
        return (
          <Toast className="flex-col items-stretch gap-3 p-4 [--toast-radius:22px]">
            <div className="flex items-center gap-2.5">
              <MessageIcon kind={message.kind} />
              <ToastTitle className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase" />
              <span className="ms-auto text-[13px] text-muted-foreground">now</span>
              {message.kind !== "pay" && <ToastClose />}
            </div>
            <Content message={message} onTap={onTap} />
          </Toast>
        )
      }}
    </ToastRegion>
  )
}

export function LostMoney({ loss }: { loss: Loss }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="font-(family-name:--font-display) text-5xl leading-none text-(--alarm-ink) tabular-nums">
        ₹{rupees(loss.amount)} gone
      </p>
      <div className="flex flex-col gap-2 rounded-[22px] bg-card p-4 ring-1 ring-(--alarm)">
        <div className="flex items-center gap-2.5">
          <span aria-hidden className="grid size-7 place-items-center rounded-full bg-(--alarm) text-(--alarm-foreground) [&_svg]:size-4">
            <StrokeIcon strokeWidth={2}>
              <path d="M8 4.75v3.75" />
              <path d="M8 11.25v.01" />
            </StrokeIcon>
          </span>
          <span className="font-mono text-[12px] tracking-widest text-muted-foreground uppercase">{loss.from}</span>
          <span className="ms-auto text-[13px] text-muted-foreground">now</span>
        </div>
        <p className={BODY}>{loss.body}</p>
      </div>
      <p className="text-xl text-pretty">{loss.story}</p>
    </div>
  )
}

export function DrillNote() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[22px] bg-(--brand) px-5 py-6 text-center text-(--brand-foreground)">
      <p className="font-mono text-[12px] tracking-widest uppercase">Nothing was taken</p>
      <p className="font-(family-name:--font-display) text-5xl leading-none">It was a DRILL</p>
      <p className="text-lg font-medium text-balance">Don&apos;t fall for it again.</p>
    </div>
  )
}
