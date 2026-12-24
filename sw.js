// sw.js: keeps a copy of the whole game, so it also works offline. Online, the newest files always win.
const FILES = [
  ".", "style.css", "game.js", "app.js", "sound.js", "manifest.json", "icon.svg", "wordmark.svg",
  "data/machines.json", "data/en.json", "data/fr.json", "data/ar.json",
  "fonts/belleza.woff2", "fonts/ysabeau.woff2", "fonts/el-messiri.woff2",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
];
const COPY = "eureka";

self.addEventListener("install", event => {
  event.waitUntil(caches.open(COPY).then(copy => copy.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const isOurs = new URL(event.request.url).origin === location.origin;
  if (isOurs && event.request.method === "GET") event.respondWith(newestOrCopy(event.request));
});

async function newestOrCopy(request) {
  const copy = await caches.open(COPY);
  try {
    const answer = await fetch(request);
    if (answer.ok) await copy.put(request, answer.clone());
    return answer;
  } catch {
    return await copy.match(request, { ignoreSearch: true }) ?? Response.error();
  }
}
