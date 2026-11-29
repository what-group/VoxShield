const ICON = "/icon-192.png"

const drillUrl = ({ id, drill, script, lang, slow }) =>
  `/drill?${new URLSearchParams({ surprise: id, call: drill, script, lang, slow: slow ? "1" : "0" })}`

const decline = ({ id, drill }) =>
  fetch("/api/surprise/result", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, drill, result: "pass", passReason: "declined" }),
  })

self.addEventListener("install", () => self.skipWaiting())

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()))

async function openPage() {
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true })
  return windows.find((client) => client.visibilityState === "visible" && new URL(client.url).pathname === "/drill")
}

async function deliver(data) {
  const family = data.kind === "family"
  const page = family ? null : await openPage()
  if (page) return page.postMessage({ kind: "ring", ring: data })
  return self.registration.showNotification(family ? data.title : "Incoming call", {
    body: family ? data.body : "Unknown number",
    icon: ICON,
    data,
    ...(family
      ? {}
      : {
          tag: data.drill,
          requireInteraction: true,
          vibrate: [800, 400, 800, 400, 800, 400, 800],
          actions: [
            { action: "answer", title: "Answer" },
            { action: "decline", title: "Decline" },
          ],
        }),
  })
}

self.addEventListener("push", (event) => {
  const data = event.data?.json()
  if (data) event.waitUntil(deliver(data))
})

self.addEventListener("notificationclick", (event) => {
  const { data } = event.notification
  event.notification.close()
  if (data.kind === "family") return event.waitUntil(self.clients.openWindow("/"))
  event.waitUntil(event.action === "decline" ? decline(data) : self.clients.openWindow(drillUrl(data)))
})
