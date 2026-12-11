/*
 * Learners service worker (Stage 47): shows notifications from our own server only, and opens
 * the app's page when one is tapped. It caches nothing, loads nothing from other sites and
 * tracks nothing.
 */
self.addEventListener("push", (event) => {
  let data = { title: "Learners", body: "", url: "/" };
  try {
    data = { ...data, ...event.data.json() };
  } catch {
    // not our message: show the plain default
  }
  // Only our own pages may be opened.
  const url = typeof data.url === "string" && data.url.startsWith("/") ? data.url : "/";
  event.waitUntil(
    self.registration.showNotification(String(data.title).slice(0, 60), {
      body: String(data.body).slice(0, 160),
      icon: "/icon-192.png",
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (w.url === url && "focus" in w) return w.focus();
      }
      return self.clients.openWindow(url);
    }),
  );
});
