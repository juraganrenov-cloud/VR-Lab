const PRECACHE = 'precache-v1';
const RUNTIME = 'runtime';

// Precache configuration - add your core assets here
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/css/style.css',
  '/js/app.js',
  '/offline.html',
  '/public/data/models.json',
  '/public/models/sample-model.glb',
  '/public/images/placeholder-model.png'
];

// Runtime cache configuration
const RUNTIME_CONFIG = {
  images: {
    CACHE_NAME: 'images-cache-v1',
    PATTERN: /\.(png|jpg|jpeg|svg|gif|webp|avif)$/,
    STRATEGY: 'cache-first' // Cache first for better performance
  },
  media: {
    CACHE_NAME: 'media-cache-v1',
    PATTERN: /\.(mp4|webm|ogg|mp3|wav|flac|aac)$/,
    STRATEGY: 'cache-first'
  },
  models: {
    CACHE_NAME: 'models-cache-v1',
    PATTERN: /\.(glb|gltf|obj|fbx|dae|stl)$/,
    STRATEGY: 'cache-first'
  }
};

// Install event - precache core assets
self.addEventListener('install', (event) => {
  console.log('[SW] Install event');
  
  event.waitUntil(
    caches.open(PRECACHE)
      .then((cache) => {
        console.log('[SW] Pre-caching core assets');
        return cache.addAll(PRECACHE_URLS);
      })
      .then(() => {
        console.log('[SW] Skip waiting');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('[SW] Pre-cache failed:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activate event');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== PRECACHE && cacheName !== RUNTIME) {
              if (!Object.values(RUNTIME_CONFIG).some(config => config.CACHE_NAME === cacheName)) {
                console.log('[SW] Deleting old cache:', cacheName);
                return caches.delete(cacheName);
              }
            }
          })
        );
      })
      .then(() => {
        console.log('[SW] Claiming clients');
        return self.clients.claim();
      })
  );
});

// Fetch event - handle requests with different strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip chrome-extension requests
  if (url.protocol === 'chrome-extension:') {
    return;
  }
  
  // Handle different types of requests
  if (isPrecacheRequest(request)) {
    event.respondWith(handlePrecache(request));
  } else if (isRuntimeRequest(request)) {
    event.respondWith(handleRuntime(request));
  } else {
    event.respondWith(handleNetwork(request));
  }
});

function isPrecacheRequest(request) {
  const url = new URL(request.url);
  return PRECACHE_URLS.some(cacheUrl => {
    if (cacheUrl === '/') {
      return url.pathname === '/' || url.pathname === '/index.html';
    }
    return url.pathname === cacheUrl || url.pathname.endsWith(cacheUrl);
  });
}

function isRuntimeRequest(request) {
  const url = new URL(request.url);
  return Object.values(RUNTIME_CONFIG).some(config => 
    config.PATTERN.test(url.pathname)
  );
}

async function handlePrecache(request) {
  console.log('[SW] Handling precache request:', request.url);
  
  try {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // If not in cache, try network and cache
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(PRECACHE);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.log('[SW] Precaching failed, trying offline fallback');
    return handleOfflineFallback(request);
  }
}

async function handleRuntime(request) {
  const url = new URL(request.url);
  
  for (const [type, config] of Object.entries(RUNTIME_CONFIG)) {
    if (config.PATTERN.test(url.pathname)) {
      console.log(`[SW] Handling ${type} request:`, request.url);
      
      if (config.STRATEGY === 'cache-first') {
        return handleCacheFirst(request, config.CACHE_NAME);
      } else if (config.STRATEGY === 'network-first') {
        return handleNetworkFirst(request, config.CACHE_NAME);
      }
    }
  }
  
  return handleNetwork(request);
}

async function handleCacheFirst(request, cacheName) {
  try {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.log('[SW] Cache-first failed:', error);
    return handleOfflineFallback(request);
  }
}

async function handleNetworkFirst(request, cacheName) {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    console.log('[SW] Network-first falling back to cache');
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    return handleOfflineFallback(request);
  }
}

async function handleNetwork(request) {
  try {
    return await fetch(request);
  } catch (error) {
    return handleOfflineFallback(request);
  }
}

async function handleOfflineFallback(request) {
  console.log('[SW] Handling offline fallback for:', request.url);
  
  // If request is for HTML, show offline page
  if (request.headers.get('accept')?.includes('text/html')) {
    const offlineResponse = await caches.match('/offline.html');
    if (offlineResponse) {
      return offlineResponse;
    }
    return new Response(
      '<h1>Offline</h1><p>You are currently offline. Please check your internet connection.</p>',
      { 
        headers: { 'Content-Type': 'text/html' },
        status: 503
      }
    );
  }
  
  // For other requests, return a generic offline response
  return new Response('Offline', { status: 503 });
}

// Handle messages from the main thread
self.addEventListener('message', (event) => {
  console.log('[SW] Received message:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'GET_CACHE_STATUS') {
    getCacheStatus().then(status => {
      event.ports[0].postMessage({ type: 'CACHE_STATUS', status });
    });
  }
  
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    clearAllCaches().then(() => {
      event.ports[0].postMessage({ type: 'CACHE_CLEARED' });
    });
  }
});

async function getCacheStatus() {
  const cacheNames = await caches.keys();
  const status = {};
  
  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    status[cacheName] = keys.length;
  }
  
  return status;
}

async function clearAllCaches() {
  const cacheNames = await caches.keys();
  return Promise.all(cacheNames.map(name => caches.delete(name)));
}
