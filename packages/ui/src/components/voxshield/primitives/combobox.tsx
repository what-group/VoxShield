"use client"

import {
  ComboboxChip as ComboboxChipPart,
  ComboboxChipRemove as ComboboxChipRemovePart,
  ComboboxClear as ComboboxClearPart,
  ComboboxContent as ComboboxContentPart,
  ComboboxCreate as ComboboxCreatePart,
  ComboboxItem as ComboboxItemPart,
  ComboboxList as ComboboxListPart,
  ComboboxSelectAll as ComboboxSelectAllPart,
  ComboboxTrigger as ComboboxTriggerPart,
} from "@ui-sdk/react/combobox"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"
import { listClear, listHighlight, listPopup, listPress, listRow, listTrigger } from "@workspace/ui/lib/list-popup"

export * from "@ui-sdk/react/combobox"

function ComboboxContent({ className, ...props }: React.ComponentProps<typeof ComboboxContentPart>) {
  return <ComboboxContentPart className={withClass(listPopup, className)} {...props} />
}

function ComboboxList({ className, ...props }: React.ComponentProps<typeof ComboboxListPart>) {
  return <ComboboxListPart className={withClass(listHighlight, className)} {...props} />
}

function ComboboxItem<T = string>({ className, ...props }: React.ComponentProps<typeof ComboboxItemPart<T>>) {
  return <ComboboxItemPart<T> className={withClass(listRow, className)} {...props} />
}

function ComboboxCreate({ className, ...props }: React.ComponentProps<typeof ComboboxCreatePart>) {
  return <ComboboxCreatePart className={withClass(listRow, className)} {...props} />
}

function ComboboxSelectAll({ className, ...props }: React.ComponentProps<typeof ComboboxSelectAllPart>) {
  return <ComboboxSelectAllPart className={withClass(listRow, className)} {...props} />
}

function ComboboxTrigger({ className, ...props }: React.ComponentProps<typeof ComboboxTriggerPart>) {
  return <ComboboxTriggerPart className={withClass(listTrigger, className)} {...props} />
}

function ComboboxClear({ className, ...props }: React.ComponentProps<typeof ComboboxClearPart>) {
  return <ComboboxClearPart className={withClass(listClear, className)} {...props} />
}

function ComboboxChip<T = string>({ className, ...props }: React.ComponentProps<typeof ComboboxChipPart<T>>) {
  return (
    <ComboboxChipPart<T>
      className={withClass("transition-[scale,opacity] duration-[calc(380ms*var(--vs-speed,1))] ease-pop starting:scale-[calc(1-0.5*var(--vs-flourish,1))] starting:opacity-0 motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

function ComboboxChipRemove({ className, ...props }: React.ComponentProps<typeof ComboboxChipRemovePart>) {
  return <ComboboxChipRemovePart className={withClass(listPress, className)} {...props} />
}

export {
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxClear,
  ComboboxContent,
  ComboboxCreate,
  ComboboxItem,
  ComboboxList,
  ComboboxSelectAll,
  ComboboxTrigger,
}
