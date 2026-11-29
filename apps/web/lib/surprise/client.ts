import type { Enrolled, Subscription } from "@/lib/surprise/types"

const KEY = "voxshield.surprise"
const listeners = new Set<() => void>()

export const pushSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window

function base64Url(buffer: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

async function register(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
  return navigator.serviceWorker.ready
}

export async function subscribePush(publicKey: string): Promise<Subscription> {
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error("Notifications are blocked, so allow them in this browser's settings and try again")
  }
  const { pushManager } = await register()
  const existing = await pushManager.getSubscription()
  const usedKey = existing?.options.applicationServerKey
  const stale = existing && usedKey && base64Url(usedKey) !== publicKey
  if (stale) await existing.unsubscribe()
  const subscription =
    existing && !stale ? existing : await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })
  return subscription.toJSON() as Subscription
}

export async function api<T = { status: string }>(path: string, body: unknown, method = "POST"): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  })
  if (response.status === 404) throw new Error("These surprise calls have ended, so set them up again")
  if (response.status === 429) throw new Error("Too many tries, so wait a minute and try again")
  if (!response.ok) throw new Error("Surprise calls are not available right now")
  return (await response.json()) as T
}

export const readSurprise = () => localStorage.getItem(KEY) ?? ""
export const readNoSurprise = () => ""

export function parseSurprise(stored: string): Enrolled | null {
  const [id, invite] = stored.split(" ")
  return id && invite ? { id, invite } : null
}

export function saveSurprise(surprise: Enrolled | null) {
  if (surprise) localStorage.setItem(KEY, `${surprise.id} ${surprise.invite}`)
  else localStorage.removeItem(KEY)
  listeners.forEach((listener) => listener())
}

export function subscribeSurprise(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}
