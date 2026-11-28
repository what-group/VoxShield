"use client"

import * as React from "react"

export function useTask() {
  const [busy, setBusy] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const run = React.useCallback(async (task: () => Promise<string | void>) => {
    setBusy(true)
    setMessage("")
    try {
      setMessage((await task()) ?? "")
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong")
    } finally {
      setBusy(false)
    }
  }, [])
  return { busy, message, run }
}
