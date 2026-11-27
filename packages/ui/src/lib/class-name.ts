import { cn } from "@workspace/ui/lib/utils"

export type ClassName<S> = string | ((state: S) => string | undefined) | undefined

export function withClass<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}
