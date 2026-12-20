const shell = "restnote-shell-v25";
const files = [
  "./", "./index.html", "./style.css?v=25", "./app.js?v=25", "./monitor.js?v=25", "./manifest.webmanifest", "./icon.png",
  "./restnote-touch-180.png", "./restnote-app-192.png", "./restnote-app-512.png"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(shell).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith("restnote-shell-") && key !== shell)
    .map(key => caches.delete(key)))));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin ||
      !files.some(file => new URL(file, self.registration.scope).href === url.href)) return;
  event.respondWith(fetch(event.request).catch(() => caches.match(event.request)));
});
self.addEventListener("push", event => {
  event.waitUntil(self.registration.showNotification("RestNote", {
    body: "في نشاط جديد على ويندوز. افتح RestNote للتفاصيل.",
    icon: "./icon.png"
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(self.registration.scope));
});











