/* Offline app shell. API and other-origin requests are never cached. */
const CACHE = 'stockvision-shell-v1'

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const res = await fetch('/index.html', { cache: 'reload' })
    const html = await res.clone().text()
    await cache.put('/index.html', res)
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1])
    await cache.addAll(assets)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  const isPage = request.mode === 'navigate'
  if (!isPage && !url.pathname.startsWith('/assets/') && !url.pathname.startsWith('/icons/')) return

  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const key = isPage ? '/index.html' : request
    try {
      const res = await fetch(request)
      if (res.ok) await cache.put(key, res.clone())
      return res
    } catch (err) {
      const hit = await cache.match(key)
      if (hit) return hit
      throw err
    }
  })())
})
