// All paths are relative to this Pages project. Never cache Drive documents.
const scope = self.registration.scope
const prefix = 'ymhs-archive:' + scope + ':'
const cacheName = prefix + '__BUILD_ID__'
const urls = __APP_SHELL__.map(file => new URL(file, scope).href)
const index = new URL('index.html', scope).href
const archive = new URL('archive.json', scope).href

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(urls.map(url => new Request(url, {cache:'reload'})))
  ))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheName).map(k => caches.delete(k)))
    await self.clients.claim()
  })())
})

async function catalog(cache) {
  try {
    const response = await fetch(archive, {cache:'no-cache', signal:AbortSignal.timeout(6000)})
    if (response.ok) {
      const value = await response.clone().json()
      if (Array.isArray(value.years) && Array.isArray(value.files)) {
        await cache.put(archive,response.clone())
        return response
      }
    }
  } catch {}
  const saved = await cache.match(archive)
  if (!saved) return Response.error()
  return new Response(saved.body, {headers:{'Content-Type':'application/json','X-YMHS-Offline':'1'}})
}

self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(scope)) return
  const target = new URL(req.url)
  target.search = ''
  const key = target.href === scope ? index : target.href
  if (!urls.includes(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    if (key === archive) return catalog(cache)
    return (await cache.match(key)) || fetch(req)
  })())
})
