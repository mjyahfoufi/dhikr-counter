// Keeps the page working without the internet. Every file of it is kept here, and the kept
// copy is used when the network does not answer. Online, the network is asked first, so a
// change reaches everyone on their next visit, and the copy is renewed each time.
// Listening still needs the internet: the speech service is Google's.

const CACHE = 'dhikr-counter';
const FILES = [
  './',
  'style.css',
  'app.js',
  'listener.js',
  'ear.js',
  'segmenter.js',
  'matcher.js',
  'counts.js',
  'suggestions.js',
  'texts.js',
  'icon.svg',
  'manifest.webmanifest',
];
const WAIT = 3000; // ms for the network before the kept copy is used

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE)
    .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

/** The one page is kept as './', however it was asked for. */
function keyOf(request) {
  const url = new URL(request.mode === 'navigate' ? './' : request.url, self.location.href);
  url.search = '';
  url.hash = '';
  return url.href;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  let keep;
  event.waitUntil(new Promise((resolve) => { keep = resolve; }));
  const fromNetwork = fetch(new Request(request, { cache: 'no-cache' })).then((response) => {
    const copy = response.ok ? response.clone() : null;
    keep(copy && caches.open(CACHE).then((cache) => cache.put(keyOf(request), copy)));
    return response;
  }, (error) => {
    keep();
    throw error;
  });
  event.respondWith(answer(request, fromNetwork));
});

async function answer(request, fromNetwork) {
  const late = new Promise((resolve) => { setTimeout(resolve, WAIT, null); });
  const response = await Promise.race([fromNetwork.catch(() => null), late]);
  if (response) return response;
  // No answer, or not soon enough: the kept copy, else whatever the network does in the end.
  return (await caches.match(keyOf(request), { ignoreSearch: true })) ?? fromNetwork;
}
