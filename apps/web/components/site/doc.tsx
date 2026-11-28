import Link from "next/link"
import type * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/button"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@workspace/ui/components/voxshield/code-block"
import { cn } from "@workspace/ui/lib/utils"

export function DocHeader({ title, lead }: { title: string; lead: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-3 pb-2">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
      <p className="text-[17px] leading-relaxed text-pretty text-muted-foreground">{lead}</p>
    </header>
  )
}

export function DocSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex scroll-mt-20 flex-col gap-4">
      <h2 id={id} className="text-xl font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  )
}

export function P({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("leading-relaxed text-pretty", className)} {...props} />
}

export function Code({ className, ...props }: React.ComponentProps<"code">) {
  return <code className={cn("rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]", className)} {...props} />
}

export function List({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul className={cn("flex list-disc flex-col gap-2 ps-5 leading-relaxed marker:text-muted-foreground", className)} {...props} />
}

export function Command({ title, code }: { title: string; code: string }) {
  return (
    <CodeBlock code={code} language="bash">
      <CodeBlockHeader>
        <CodeBlockTitle>{title}</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton aria-label={`Copy ${title}`} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent />
    </CodeBlock>
  )
}

export function NextPage({ href, label }: { href: string; label: string }) {
  return (
    <div className="flex justify-end border-t border-border pt-6">
      <Button render={<Link href={href} />}>{label}</Button>
    </div>
  )
}
