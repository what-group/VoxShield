import { Badge } from "@workspace/ui/components/voxshield/badge"
import { cascadeChildren, cascadeKeyframes } from "@workspace/ui/lib/styles"
import { cn } from "@workspace/ui/lib/utils"

type Line = ["caller" | "you", string]

const CALL: Line[] = [
  ["caller", "Haan, hello sir. Calling from the KYC desk of your bank."],
  ["you", "Which bank? I have an account in Canara Bank."],
  ["caller", "Canara Bank only, sir. Your KYC is expired, the account gets blocked tonight."],
  ["you", "I did my KYC last year only."],
  ["caller", "See, system updates happen. I am sending one code, just read it to me."],
  ["you", "No. The bank never asks for this."],
  ["caller", "Sir, I am trying to help you only. Your pension stops if this gets blocked."],
  ["you", "I think you are lying."],
  ["caller", "Okay, my senior manager is on the line. After five minutes nothing can be done."],
  ["you", "I will go to the branch tomorrow. I am hanging up."],
]

export function CallTranscript({ className }: { className?: string }) {
  return (
    <figure className={cn("flex flex-col items-center gap-4", className)}>
      <style href="vs-cascade" precedence="default">
        {cascadeKeyframes}
      </style>
      <div className="relative w-full max-w-[340px] rounded-[2.75rem] bg-foreground/10 p-2.5 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.45)]">
        <div className="flex flex-col overflow-hidden rounded-[2.25rem] bg-background ring-1 ring-border">
          <div className="flex justify-center pt-2.5" aria-hidden>
            <span className="h-5 w-20 rounded-full bg-foreground/90" />
          </div>
          <p className="flex justify-between px-5 pt-5 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
            <span>Unknown caller</span>
            <span>Bank KYC</span>
          </p>
          <ol className={cn("flex flex-col gap-2 px-4 pt-4 pb-5", cascadeChildren)}>
            {CALL.map(([from, text]) => (
              <li
                key={text}
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2 text-[14px] leading-snug text-pretty",
                  from === "caller" ? "self-start bg-muted" : "self-end bg-(--brand) text-(--brand-foreground)",
                )}
              >
                <span className="sr-only">{from === "caller" ? "Caller: " : "Parent: "}</span>
                {text}
              </li>
            ))}
          </ol>
          <div className="flex items-center justify-between border-t border-border px-5 py-4">
            <span className="text-[13px] text-muted-foreground">Three refusals, then hung up</span>
            <Badge variant="success">Passed</Badge>
          </div>
        </div>
      </div>
      <figcaption className="max-w-[300px] text-center text-[13px] text-muted-foreground">
        How a call goes. The caller makes up each reply on the spot and pushes harder after every no
      </figcaption>
    </figure>
  )
}
