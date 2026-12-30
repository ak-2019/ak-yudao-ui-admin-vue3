/* 投资工作台离线 Service Worker：缓存静态资源与最近的投资接口 GET 响应，弱网/离线时回退缓存 */
const CACHE_NAME = 'stock-workspace-shell-v2'
const DATA_CACHE_NAME = 'stock-workspace-api-v2'
const MAX_API_CACHE_ENTRIES = 60
const API_TIMEOUT_MS = 4000
const PRECACHE_URLS = [
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
]
const resolveUrl = (path) => new URL(path, self.registration.scope).href
const API_PATTERN = /\/(admin-api|app-api)\//
// 仅缓存投资工作台相关只读接口，避免缓存无关后台数据
const CACHEABLE_API_PATTERN = /\/admin-api\/finance\/stock/

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS.map(resolveUrl)))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME && key !== DATA_CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

const trimCache = async (cacheName, maxEntries) => {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  if (keys.length <= maxEntries) return
  await Promise.all(keys.slice(0, keys.length - maxEntries).map((key) => cache.delete(key)))
}

const fetchWithTimeout = (request, timeoutMs) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer))
}

// 接口缓存按登录凭证隔离，避免同一浏览器切换账号后命中上一用户的缓存数据
const hashToken = (value) => {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36)
}

const buildCacheRequest = (request) => {
  const authorization = request.headers.get('Authorization') || request.headers.get('authorization')
  if (!authorization) return request
  const url = new URL(request.url)
  url.searchParams.set('__sw_user', hashToken(authorization))
  return new Request(url.href, { method: 'GET' })
}

const handleApiRequest = async (request) => {
  const cache = await caches.open(DATA_CACHE_NAME)
  const cacheRequest = buildCacheRequest(request)
  try {
    const response = await fetchWithTimeout(request, API_TIMEOUT_MS)
    if (response && response.status === 200 && response.type === 'basic') {
      const copy = response.clone()
      cache.put(cacheRequest, copy).then(() => trimCache(DATA_CACHE_NAME, MAX_API_CACHE_ENTRIES))
    }
    return response
  } catch (error) {
    const cached = await cache.match(cacheRequest)
    if (cached) return cached
    throw error
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  if (API_PATTERN.test(url.pathname)) {
    if (CACHEABLE_API_PATTERN.test(url.pathname)) {
      event.respondWith(handleApiRequest(request))
    }
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(resolveUrl('index.html'), copy))
          return response
        })
        .catch(() =>
          caches.match(resolveUrl('index.html')).then((cached) => cached || Response.error())
        )
    )
    return
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(() => cached)
      return cached || network
    })
  )
})
