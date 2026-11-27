"use client"

import {
  AutocompleteClear as AutocompleteClearPart,
  AutocompleteContent as AutocompleteContentPart,
  AutocompleteItem as AutocompleteItemPart,
  AutocompleteList as AutocompleteListPart,
  AutocompleteTrigger as AutocompleteTriggerPart,
} from "@ui-sdk/react/autocomplete"
import * as React from "react"

import { withClass } from "@workspace/ui/lib/class-name"
import { listClear, listHighlight, listPopup, listRow, listTrigger } from "@workspace/ui/lib/list-popup"

export * from "@ui-sdk/react/autocomplete"

function AutocompleteContent({ className, ...props }: React.ComponentProps<typeof AutocompleteContentPart>) {
  return <AutocompleteContentPart className={withClass(listPopup, className)} {...props} />
}

function AutocompleteList({ className, ...props }: React.ComponentProps<typeof AutocompleteListPart>) {
  return <AutocompleteListPart className={withClass(listHighlight, className)} {...props} />
}

function AutocompleteItem({ className, ...props }: React.ComponentProps<typeof AutocompleteItemPart>) {
  return <AutocompleteItemPart className={withClass(listRow, className)} {...props} />
}

function AutocompleteTrigger({ className, ...props }: React.ComponentProps<typeof AutocompleteTriggerPart>) {
  return <AutocompleteTriggerPart className={withClass(listTrigger, className)} {...props} />
}

function AutocompleteClear({ className, ...props }: React.ComponentProps<typeof AutocompleteClearPart>) {
  return <AutocompleteClearPart className={withClass(listClear, className)} {...props} />
}

export { AutocompleteClear, AutocompleteContent, AutocompleteItem, AutocompleteList, AutocompleteTrigger }
