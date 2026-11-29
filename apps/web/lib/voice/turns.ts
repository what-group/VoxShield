export function turnBuffer(emit: (text: string) => void, quietMs: number) {
  let text = ""
  let timer: ReturnType<typeof setTimeout> | undefined
  const flush = () => {
    clearTimeout(timer)
    const full = text.trim()
    text = ""
    if (full) emit(full)
  }
  return {
    add(chunk: string) {
      text += chunk
      clearTimeout(timer)
      timer = setTimeout(flush, quietMs)
    },
    flush,
    cancel() {
      clearTimeout(timer)
      text = ""
    },
  }
}
