"use client"

import type { StateOf } from "@ui-sdk/core"
import { type PartProps, usePart, usePrimitive, type PrimitiveHandle } from "@ui-sdk/react/primitive"
import * as React from "react"

import { Button } from "@workspace/ui/components/voxshield/primitives/button"
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "@workspace/ui/components/voxshield/primitives/checkbox"
import { Input } from "@workspace/ui/components/voxshield/primitives/input"
import { Radio, RadioGroup, RadioIndicator } from "@workspace/ui/components/voxshield/primitives/radio"
import { questionnaire, type QuestionnaireOptions } from "@workspace/ui/components/voxshield/core/questionnaire-core"
import { cn } from "@workspace/ui/lib/utils"

type ClassName<S> = string | ((state: S) => string | undefined) | undefined
function withClass<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const HandleContext = React.createContext<PrimitiveHandle<typeof questionnaire> | null>(null)
function useQuestionnaire() {
  const handle = React.use(HandleContext)
  if (!handle) throw new Error("Questionnaire parts must be inside <Questionnaire>.")
  return handle
}

const keyframes = "@keyframes vs-questionnaire-error{from{opacity:0;translate:0 -4px;filter:blur(calc(3px*var(--vs-flourish,1)))}}"

type RootProps = QuestionnaireOptions &
  Omit<PartProps<"form", StateOf<typeof questionnaire, "root">>, "defaultValue" | "onSubmit"> & {
    onSubmit?: React.FormEventHandler<HTMLFormElement>
  }

function Questionnaire({
  items,
  item,
  defaultItem,
  onItemChange,
  value,
  defaultValue,
  onValueChange,
  shortcuts,
  onComplete,
  ...props
}: RootProps) {
  const handle = usePrimitive(questionnaire, { items, item, defaultItem, onItemChange, value, defaultValue, onValueChange, shortcuts, onComplete })
  const root = usePart(handle, "root", {}, { noValidate: true, ...props }, "form")
  return (
    <HandleContext value={handle}>
      <style href="vs-questionnaire" precedence="default">
        {keyframes}
      </style>
      {root}
    </HandleContext>
  )
}

function Roll({ value }: { value: number }) {
  return (
    <span className="inline-flex h-[1lh] overflow-hidden align-top tabular-nums">
      <span className="sr-only">{value}</span>
      {String(value)
        .split("")
        .map((digit, index) => (
          <span
            key={index}
            aria-hidden
            style={{ "--d": Number(digit) } as React.CSSProperties}
            className="flex flex-col [translate:0_calc(var(--d)*-1lh)] transition-[translate] duration-[calc(520ms*var(--vs-speed,1)*var(--vs-flourish,1))] ease-spring motion-reduce:transition-none"
          >
            {Array.from({ length: 10 }, (_, d) => (
              <span key={d} className="h-[1lh]">
                {d}
              </span>
            ))}
          </span>
        ))}
    </span>
  )
}

function QuestionnaireProgress({ className, children, ...props }: PartProps<"div", StateOf<typeof questionnaire, "progress">>) {
  return usePart(
    questionnaire,
    "progress",
    {},
    {
      ...props,
      className: withClass(
        cn(
          "after:origin-left after:[scale:var(--questionnaire-progress,0)_1] rtl:after:origin-right",
          "after:transition-[scale] after:duration-[calc(620ms*var(--vs-speed,1))] after:ease-spring motion-reduce:after:transition-none",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <span className="inline-flex">
            Question&nbsp;<Roll value={state.current} />&nbsp;of {state.total}
          </span>
        )),
    },
    "div",
  )
}

function QuestionnaireItems({ className, ...props }: PartProps<"div">) {
  return usePart(questionnaire, "items", {}, { ...props, className: withClass("grid min-w-0 [&>*]:[grid-area:1/1]", className) }, "div")
}

const itemMotion = cn(
  "min-w-0 not-data-active:hidden in-data-[slot=questionnaire-items]:not-data-active:block",
  "transition-[opacity,translate,filter,visibility] duration-[calc(480ms*var(--vs-speed,1))] ease-spring",
  "data-[position=after]:invisible data-[position=after]:translate-x-[calc(2rem*var(--vs-flourish,1))] data-[position=after]:opacity-0 data-[position=after]:blur-[calc(6px*var(--vs-flourish,1))]",
  "data-[position=before]:invisible data-[position=before]:-translate-x-[calc(2rem*var(--vs-flourish,1))] data-[position=before]:opacity-0 data-[position=before]:blur-[calc(6px*var(--vs-flourish,1))]",
  "not-data-active:duration-[calc(220ms*var(--vs-speed,1))] not-data-active:ease-house",
  "rtl:data-[position=after]:-translate-x-[calc(2rem*var(--vs-flourish,1))] rtl:data-[position=before]:translate-x-[calc(2rem*var(--vs-flourish,1))]",
  "*:transition-[opacity,translate,filter] *:duration-[calc(460ms*var(--vs-speed,1))] *:ease-spring",
  "data-active:*:[transition-delay:calc(((min(sibling-index(),8)-1)*calc(45ms*var(--vs-speed,1))+calc(70ms*var(--vs-speed,1)))*var(--vs-flourish,1))]",
  "not-data-active:*:translate-y-[calc(0.5rem*var(--vs-flourish,1))] not-data-active:*:opacity-0 not-data-active:*:blur-[calc(4px*var(--vs-flourish,1))] not-data-active:*:duration-[calc(160ms*var(--vs-speed,1))]",
  "motion-reduce:transition-none! motion-reduce:*:transition-none!",
)

const ItemContext = React.createContext<string | undefined>(undefined)
function useItemName(part: string) {
  const name = React.use(ItemContext)
  if (name === undefined) throw new Error(`${part} must be inside <QuestionnaireItem>.`)
  return name
}

function QuestionnaireItem({
  name,
  className,
  ...props
}: { name: string } & Omit<PartProps<"fieldset", StateOf<typeof questionnaire, "item">>, "name">) {
  const item = usePart(questionnaire, "item", { name }, { ...props, className: withClass(itemMotion, className) }, "fieldset")
  return <ItemContext value={name}>{item}</ItemContext>
}

function QuestionnaireTitle(props: PartProps<"legend">) {
  return usePart(questionnaire, "title", { name: useItemName("QuestionnaireTitle") }, props, "legend")
}

function QuestionnaireDescription(props: PartProps<"p">) {
  return usePart(questionnaire, "description", { name: useItemName("QuestionnaireDescription") }, props, "p")
}

function QuestionnaireChoices({
  className,
  children,
  groupClassName,
  ...props
}: PartProps<"div", StateOf<typeof questionnaire, "choices">> & {
  groupClassName?: string
}) {
  const handle = useQuestionnaire()
  const name = useItemName("QuestionnaireChoices")
  return usePart(
    questionnaire,
    "choices",
    { name },
    {
      ...props,
      className,
      children: (state) => {
        const content = typeof children === "function" ? children(state) : children
        return state.multiple ? (
          <CheckboxGroup
            name={state.name}
            aria-labelledby={state.labelledBy}
            aria-invalid={state.invalid || undefined}
            value={Array.isArray(state.value) ? state.value : []}
            onValueChange={(next, details) => handle.api.answer(state.name, next as string[], details.event)}
            className={groupClassName}
          >
            {content}
          </CheckboxGroup>
        ) : (
          <RadioGroup
            name={state.name}
            aria-labelledby={state.labelledBy}
            aria-invalid={state.invalid || undefined}
            value={typeof state.value === "string" ? state.value : null}
            onValueChange={(next, details) => handle.api.answer(state.name, (next as string | null) ?? "", details.event)}
            className={cn(
              "[&_[data-slot=questionnaire-choice][data-checked]]:[anchor-name:--vs-radio] [&_[data-slot=radio]]:data-checked:[anchor-name:none]",
              groupClassName,
            )}
          >
            {content}
          </RadioGroup>
        )
      },
    },
    "div",
  )
}

function QuestionnaireChoiceControl({ value, type }: { value: string; type: "radio" | "checkbox" }) {
  return type === "checkbox" ? (
    <Checkbox value={value}>
      <CheckboxIndicator />
    </Checkbox>
  ) : (
    <Radio value={value}>
      <RadioIndicator />
    </Radio>
  )
}

function QuestionnaireChoiceLabel(props: PartProps<"span">) {
  return usePart(questionnaire, "choice-label", {}, props, "span")
}

function QuestionnaireChoiceShortcut({
  value,
  className,
  children,
  ...props
}: { value: string } & Omit<PartProps<"kbd", StateOf<typeof questionnaire, "choice-shortcut">>, "value">) {
  return usePart(
    questionnaire,
    "choice-shortcut",
    { value, name: useItemName("QuestionnaireChoiceShortcut") },
    { ...props, className, children: children ?? ((state) => state.shortcut) },
    "kbd",
  )
}

function QuestionnaireChoice({
  value,
  control,
  className,
  children,
  ...props
}: { value: string; control?: (state: StateOf<typeof questionnaire, "choice">) => React.ReactNode } & Omit<
  PartProps<"label", StateOf<typeof questionnaire, "choice">>,
  "value"
>) {
  return usePart(
    questionnaire,
    "choice",
    { value, name: useItemName("QuestionnaireChoice") },
    {
      ...props,
      className: withClass(
        "transition-[scale] duration-[calc(240ms*var(--vs-speed,1))] ease-pop active:scale-[calc(1-0.015*var(--vs-flourish,1))] motion-reduce:transition-none!",
        className,
      ),
      children: (state) => (
        <>
          {control ? control(state) : <QuestionnaireChoiceControl value={value} type={state.type} />}
          <QuestionnaireChoiceLabel>{typeof children === "function" ? children(state) : children}</QuestionnaireChoiceLabel>
          <QuestionnaireChoiceShortcut value={value} />
        </>
      ),
    },
    "label",
  )
}

function QuestionnaireInput({
  className,
  inputClassName,
  control: Control = Input,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onValueChange" | "name" | "className"> & {
  className?: string
  inputClassName?: string
  control?: React.ComponentType<React.ComponentProps<typeof Input>>
}) {
  const handle = useQuestionnaire()
  return usePart(
    questionnaire,
    "input",
    { name: useItemName("QuestionnaireInput") },
    {
      className,
      children: (state) => (
        <Control
          {...props}
          value={state.value}
          aria-invalid={state.invalid || undefined}
          onValueChange={(next, details) => handle.api.answer(state.name, next, details.event, "input-change")}
          className={inputClassName}
        />
      ),
    },
    "div",
  )
}

function QuestionnaireError({ className, children, ...props }: PartProps<"p", StateOf<typeof questionnaire, "error">>) {
  return usePart(
    questionnaire,
    "error",
    { name: useItemName("QuestionnaireError") },
    {
      ...props,
      className: withClass(
        "animate-[vs-questionnaire-error_calc(380ms*var(--vs-speed,1))_var(--ease-spring)_backwards] motion-reduce:animate-none",
        className,
      ),
      children: children ?? "Choose an answer to continue.",
    },
    "p",
  )
}

function QuestionnaireActions(props: PartProps<"div">) {
  return usePart(questionnaire, "actions", {}, props, "div")
}

type ActionProps = PartProps<"span", StateOf<typeof questionnaire, "next">> & {
  buttonProps?: React.ComponentProps<typeof Button>
}

function action(slot: "previous" | "skip" | "next" | "submit", label: string) {
  return function QuestionnaireAction({ className, children, buttonProps, ...props }: ActionProps) {
    return usePart(
      questionnaire,
      slot,
      {},
      {
        ...props,
        className: withClass("contents data-hidden:hidden", className),
        children:
          typeof children === "function"
            ? children
            : (children ?? (
                <Button type={slot === "submit" ? "submit" : "button"} {...buttonProps}>
                  {label}
                </Button>
              )),
      },
      "span",
    )
  }
}

const QuestionnairePrevious = action("previous", "Previous")
const QuestionnaireSkip = action("skip", "Skip")
const QuestionnaireNext = action("next", "Next")
const QuestionnaireSubmit = action("submit", "Submit")

export {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceControl,
  QuestionnaireChoiceLabel,
  QuestionnaireChoiceShortcut,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireItems,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
}
export type {
  QuestionnaireAnswer,
  QuestionnaireItemDefinition,
  QuestionnaireItemStatus,
  QuestionnaireValue,
} from "@workspace/ui/components/voxshield/core/questionnaire-core"
