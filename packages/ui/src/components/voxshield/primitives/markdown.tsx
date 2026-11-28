"use client"

import { createParts } from "@ui-sdk/react/primitive"
import * as React from "react"

import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@workspace/ui/components/voxshield/primitives/code-block"
import type { CodeBlockLanguage } from "@workspace/ui/components/voxshield/core/code-block-core"
import { markdown, parseMarkdown, type MarkdownBlock, type MarkdownInline } from "@workspace/ui/components/voxshield/core/markdown-core"
import { withClass } from "@workspace/ui/lib/class-name"
import { cn } from "@workspace/ui/lib/utils"

const parts = createParts(markdown, { root: "div", caret: "span" })

type MarkdownCodeBlockProps = {
  code: string
  language: CodeBlockLanguage
  info: string
  complete: boolean
}

const elements = [
  "p", "h1", "h2", "h3", "h4", "h5", "h6", "a", "strong", "em", "del", "code", "br",
  "ul", "ol", "li", "blockquote", "hr", "table", "thead", "tbody", "tr", "th", "td",
] as const

type MarkdownElement = (typeof elements)[number]

type MarkdownComponents = Partial<Record<MarkdownElement, React.ElementType>> & {
  codeBlock?: React.ComponentType<MarkdownCodeBlockProps>
}

const keyframes = [
  "@keyframes vs-markdown-rise{from{opacity:0;translate:0 calc(6px*var(--vs-flourish,1));filter:blur(calc(3px*var(--vs-flourish,1)))}}",
  "@keyframes vs-markdown-caret{50%{opacity:0.2}}",
].join("")

function DefaultCodeBlock({ code, language, info, complete }: MarkdownCodeBlockProps) {
  return (
    <CodeBlock code={code} language={language} data-writing={complete ? undefined : ""}>
      <CodeBlockHeader>
        <CodeBlockTitle>{info || "code"}</CodeBlockTitle>
        <CodeBlockCopyButton />
      </CodeBlockHeader>
      <CodeBlockContent />
    </CodeBlock>
  )
}

type Ctx = {
  tags: Record<MarkdownElement, React.ElementType>
  codeBlock: React.ComponentType<MarkdownCodeBlockProps>
}

const resolve = (components: MarkdownComponents): Ctx => ({
  tags: Object.fromEntries(elements.map((tag) => [tag, components[tag] ?? tag])) as Ctx["tags"],
  codeBlock: components.codeBlock ?? DefaultCodeBlock,
})

function Inlines({ nodes, ctx }: { nodes: MarkdownInline[]; ctx: Ctx }) {
  return nodes.map((node, i) => {
    switch (node.type) {
      case "text":
        return <React.Fragment key={i}>{node.text}</React.Fragment>
      case "break": {
        const Br = ctx.tags.br
        return <Br key={i} />
      }
      case "code": {
        const Code = ctx.tags.code
        return (
          <Code key={i} data-slot="markdown-code">
            {node.text}
          </Code>
        )
      }
      case "strong":
      case "em":
      case "del": {
        const Tag = ctx.tags[node.type]
        return (
          <Tag key={i} data-slot={`markdown-${node.type}`}>
            <Inlines nodes={node.children} ctx={ctx} />
          </Tag>
        )
      }
      case "link": {
        const A = ctx.tags.a
        const external = node.href ? /^(?:https?:)?\/\//i.test(node.href) : false
        return (
          <A
            key={i}
            data-slot="markdown-link"
            data-pending={node.href ? undefined : ""}
            href={node.href}
            title={node.title}
            rel="noreferrer"
            target={external ? "_blank" : undefined}
          >
            <Inlines nodes={node.children} ctx={ctx} />
          </A>
        )
      }
    }
  })
}

function BlockView({ block, ctx, caret }: { block: MarkdownBlock; ctx: Ctx; caret?: React.ReactNode }) {
  switch (block.type) {
    case "paragraph": {
      const P = ctx.tags.p
      return (
        <P data-slot="markdown-paragraph">
          <Inlines nodes={block.children} ctx={ctx} />
          {caret}
        </P>
      )
    }
    case "heading": {
      const H = ctx.tags[`h${block.level}`]
      return (
        <H data-slot="markdown-heading" data-level={block.level}>
          <Inlines nodes={block.children} ctx={ctx} />
          {caret}
        </H>
      )
    }
    case "rule": {
      const Hr = ctx.tags.hr
      return <Hr data-slot="markdown-rule" />
    }
    case "quote": {
      const Quote = ctx.tags.blockquote
      return (
        <Quote data-slot="markdown-quote">
          <Blocks blocks={block.children} ctx={ctx} caret={caret} />
        </Quote>
      )
    }
    case "code": {
      const Code = ctx.codeBlock
      return (
        <div data-slot="markdown-code-block" data-writing={block.complete ? undefined : ""}>
          <Code code={block.code} language={block.language} info={block.info} complete={block.complete} />
        </div>
      )
    }
    case "list": {
      const List = block.ordered ? ctx.tags.ol : ctx.tags.ul
      const Li = ctx.tags.li
      const tasks = block.items.some((item) => item.checked !== undefined)
      return (
        <List
          data-slot="markdown-list"
          data-ordered={block.ordered ? "" : undefined}
          data-tasks={tasks ? "" : undefined}
          start={block.ordered && block.start !== 1 ? block.start : undefined}
        >
          {block.items.map((item, n) => {
            const end = n === block.items.length - 1 ? caret : undefined
            const only = item.children.length === 1 && item.children[0].type === "paragraph" ? item.children[0] : undefined
            return (
              <Li
                key={n}
                data-slot="markdown-item"
                data-task={item.checked === undefined ? undefined : ""}
                data-checked={item.checked ? "" : undefined}
              >
                {item.checked !== undefined && <TaskMark checked={item.checked} />}
                {only && only.type === "paragraph" ? (
                  <>
                    <Inlines nodes={only.children} ctx={ctx} />
                    {end}
                  </>
                ) : (
                  <Blocks blocks={item.children} ctx={ctx} caret={end} />
                )}
              </Li>
            )
          })}
        </List>
      )
    }
    case "table": {
      const Table = ctx.tags.table
      const Thead = ctx.tags.thead
      const Tbody = ctx.tags.tbody
      const Tr = ctx.tags.tr
      const Th = ctx.tags.th
      const Td = ctx.tags.td
      const align = (n: number) => (block.align[n] ? { textAlign: block.align[n] } : undefined)
      const lastRow = block.rows[block.rows.length - 1]
      const caretCell = lastRow ? Math.max(0, lastRow.findLastIndex((cell) => cell.length > 0)) : -1
      return (
        <div data-slot="markdown-table">
          <Table>
            <Thead>
              <Tr>
                {block.head.map((cell, n) => (
                  <Th key={n} scope="col" style={align(n)} data-align={block.align[n]}>
                    <Inlines nodes={cell} ctx={ctx} />
                  </Th>
                ))}
              </Tr>
            </Thead>
            {block.rows.length > 0 && (
              <Tbody>
                {block.rows.map((row, r) => (
                  <Tr key={r}>
                    {row.map((cell, n) => (
                      <Td key={n} style={align(n)} data-align={block.align[n]}>
                        <Inlines nodes={cell} ctx={ctx} />
                        {r === block.rows.length - 1 && n === caretCell ? caret : undefined}
                      </Td>
                    ))}
                  </Tr>
                ))}
              </Tbody>
            )}
          </Table>
        </div>
      )
    }
  }
}

function TaskMark({ checked }: { checked: boolean }) {
  return (
    <span data-slot="markdown-checkbox" data-checked={checked ? "" : undefined} role="img" aria-label={checked ? "Done" : "To do"}>
      {checked && (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 8.5 6.75 11 12 5.25" />
        </svg>
      )}
    </span>
  )
}

const Block = React.memo(
  BlockView,
  (a, b) => a.block.source === b.block.source && a.block.live === b.block.live && a.block.type === b.block.type && a.ctx === b.ctx && a.caret === b.caret,
)

function Blocks({ blocks, ctx, caret }: { blocks: MarkdownBlock[]; ctx: Ctx; caret?: React.ReactNode }) {
  return blocks.map((block, i) => <Block key={i} block={block} ctx={ctx} caret={i === blocks.length - 1 ? caret : undefined} />)
}

type MarkdownProps = Omit<React.ComponentProps<typeof parts.Root>, "children" | "content"> & {
  children?: string | null
  content?: string | null
  streaming?: boolean
  caret?: boolean
  components?: MarkdownComponents
}

const none: MarkdownComponents = {}

function Markdown({ children, content, streaming = false, caret = true, components = none, className, ...props }: MarkdownProps) {
  const source = children ?? content ?? ""
  const blocks = React.useMemo(() => parseMarkdown(source, { streaming }), [source, streaming])
  const ctx = React.useMemo(() => resolve(components), [components])
  const mark = streaming && caret ? <MarkdownCaret /> : undefined
  return (
    <>
      <style href="vs-markdown" precedence="default">
        {keyframes}
      </style>
      <parts.Root
        streaming={streaming}
        className={withClass(
          cn(
            "*:animate-[vs-markdown-rise_calc(380ms*var(--vs-speed,1)*var(--vs-flourish,1))_var(--ease-house)_backwards]",
            "[&_[data-slot=code-block-line]]:[animation-delay:0ms]",
            "motion-reduce:*:animate-none!",
          ),
          className,
        )}
        {...props}
      >
        <Blocks blocks={blocks} ctx={ctx} caret={mark} />
        {mark && !blocks.length && <p data-slot="markdown-paragraph">{mark}</p>}
      </parts.Root>
    </>
  )
}

function MarkdownCaret({ className, ...props }: React.ComponentProps<typeof parts.Caret>) {
  return (
    <parts.Caret
      className={withClass(
        "animate-[vs-markdown-caret_calc(1000ms*var(--vs-speed,1))_var(--ease-house)_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  )
}

export { Markdown, MarkdownCaret }
export type { MarkdownCodeBlockProps, MarkdownComponents, MarkdownElement, MarkdownProps }
export { parseMarkdown, type MarkdownBlock, type MarkdownInline } from "@workspace/ui/components/voxshield/core/markdown-core"
