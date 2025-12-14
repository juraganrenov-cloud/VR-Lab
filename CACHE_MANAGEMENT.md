# PWA Cache Management Documentation

## Overview

This Progressive Web App implements a comprehensive offline caching strategy using Service Workers. The cache is divided into two main categories: **precached assets** (installed with the app) and **runtime cached assets** (cached as needed during usage).

## Cache Structure

### 1. Precache Cache (`precache-v1`)
**Purpose**: Core application assets that are available immediately upon installation
**Strategy**: Cache first with network fallback
**Contents**:
- HTML files (`/`, `/index.html`)
- CSS stylesheets (`/css/style.css`)
- JavaScript files (`/js/app.js`)
- App manifest (`/manifest.json`)
- Offline fallback page (`/offline.html`)
- Core JSON data (`/public/data/models.json`)
- Essential 3D models (listed in `PRECACHE_URLS`)

### 2. Runtime Caches
**Purpose**: Assets cached during runtime based on usage patterns
**Strategy**: Cache-first for better performance

#### Images Cache (`images-cache-v1`)
- **Pattern**: `\. (png|jpg|jpeg|svg|gif|webp|avif)$`
- **Content**: Photos, thumbnails, UI images, icons
- **Max Age**: Until manual cache clear
- **Update**: Automatic when online

#### Media Cache (`media-cache-v1`)
- **Pattern**: `\. (mp4|webm|ogg|mp3|wav|flac|aac)$`
- **Content**: Audio files, video content
- **Max Age**: Until manual cache clear
- **Update**: Automatic when online

#### Models Cache (`models-cache-v1`)
- **Pattern**: `\. (glb|gltf|obj|fbx|dae|stl)$`
- **Content**: 3D model files
- **Max Age**: Until manual cache clear
- **Update**: Automatic when online

## Updating Cached Assets

### Method 1: Service Worker Update (Recommended)

When you update core assets or JSON data, the Service Worker automatically detects changes through version increments.

1. **Update file content**
2. **Increment cache version** in `sw.js`:
   ```javascript
   const PRECACHE = 'precache-v2'; // Increment version
   ```
3. **Redeploy application**
4. **User sees update notification** and can refresh

### Method 2: Manual Cache Management

Users can manually manage cache through the app interface:

1. **Check cache status**: Click "Check Cache" button
2. **View cached items**: See what data is currently stored
3. **Clear cache**: Use browser DevTools or implement a clear button

#### Browser DevTools Cache Management

1. **Open DevTools** (F12)
2. **Go to Application/A Storage tab**
3. **View Cache Storage**
4. **Delete specific caches** or "Clear all"

### Method 3: Programmatic Cache Updates

For advanced users or automated deployments:

```javascript
// Clear all caches
async function clearAllCaches() {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));
    console.log('All caches cleared');
}

// Update specific cache
async function updateCache(cacheName, newUrls) {
    const cache = await caches.open(cacheName);
    await cache.addAll(newUrls);
    console.log(`Cache ${cacheName} updated`);
}
```

## When to Update Caches

### Update Required When:
- ✅ **3D model files change** (new models, updates, corrections)
- ✅ **JSON data structure changes** (models.json, categories, metadata)
- ✅ **Core application files update** (HTML, CSS, JS, manifest)
- ✅ **Static assets change** (icons, screenshots, offline page)

### Automatic Updates:
- 🟢 **Runtime cached items** update automatically when online
- 🟢 **Images/media** refresh when browser cache expires
- 🟢 **User uploads** stored locally until manual clear

### Manual Update Required:
- 🟡 **Precached core files** require Service Worker update
- 🟡 **Critical model data** changes require version bump
- 🟡 **App manifest changes** require Service Worker update

## Cache Version Management

### Version Strategy

1. **Semantic Versioning for Caches**:
   - `precache-v1` → `precache-v2` (major changes)
   - `images-cache-v1` → `images-cache-v2` (format changes)

2. **Content Hashing** (Advanced):
   ```javascript
   // Instead of version numbers, use content hashes
   const PRECACHE = 'precache-' + calculateContentHash();
   ```

### Update Triggers

- **App deployment**: Service Worker detects changes
- **User action**: Manual cache refresh
- **Critical errors**: Fallback to network-first strategy
- **Storage limits**: Automatic cleanup of oldest items

## Storage Quotas and Limits

### Browser Storage Limits
- **Chrome/Edge**: ~50% of available disk space
- **Firefox**: ~10% of available disk space
- **Safari**: ~1GB limit

### Recommended Limits
- **Total cache size**: Keep under 50MB for optimal performance
- **Individual model files**: Prefer files under 10MB
- **Images**: Compress and optimize for web

### Handling Storage Limits
```javascript
// Implement cache size monitoring
async function getCacheSize() {
    let totalSize = 0;
    const cacheNames = await caches.keys();
    
    for (const cacheName of cacheNames) {
        const cache = await caches.open(cacheName);
        const requests = await cache.keys();
        
        for (const request of requests) {
            const response = await cache.match(request);
            const blob = await response.blob();
            totalSize += blob.size;
        }
    }
    
    return totalSize;
}
```

## Offline-First vs Network-First Strategy

### Offline-First (Cache-First)
**Used for**: Static assets, core functionality, 3D models
```javascript
// Service Worker strategy
if (config.STRATEGY === 'cache-first') {
    return handleCacheFirst(request, config.CACHE_NAME);
}
```

**Benefits**:
- ⚡ Instant loading when cached
- 🔄 Works completely offline
- 💾 Reduces bandwidth usage

**Drawbacks**:
- ⏱️ Updates not immediate
- 💽 Uses storage space

### Network-First
**Used for**: Dynamic content, real-time data
```javascript
if (config.STRATEGY === 'network-first') {
    return handleNetworkFirst(request, config.CACHE_NAME);
}
```

**Benefits**:
- 📊 Always latest data
- 🔄 Real-time updates
- 💽 Minimal storage usage

**Drawbacks**:
- 🐌 Slower initial load
- 📵 Fails when offline

## Troubleshooting Cache Issues

### Common Problems

1. **"Stale content" after updates**
   - Solution: Increment cache version in Service Worker
   - Alternative: Use content hashing for automatic detection

2. **"Cache quota exceeded" errors**
   - Solution: Implement cache cleanup strategy
   - Monitor: Regular cache size audits

3. **"Model won't load offline"**
   - Check: Model is in correct cache type
   - Verify: File path matches cache pattern
   - Test: Offline mode in DevTools

4. **"Update not showing"**
   - Ensure: Service Worker has update permission
   - Check: Cache version increment
   - Refresh: Force page reload

### Debug Commands

```javascript
// Check cache status
navigator.serviceWorker.controller.postMessage({
    type: 'GET_CACHE_STATUS'
});

// Clear all caches
navigator.serviceWorker.controller.postMessage({
    type: 'CLEAR_CACHE'
});

// Force update
navigator.serviceWorker.controller.postMessage({
    type: 'SKIP_WAITING'
});
```

## Best Practices

### ✅ Do's
- Use semantic versioning for cache names
- Implement cache size monitoring
- Provide user control over cache management
- Test offline functionality regularly
- Compress and optimize 3D models
- Use appropriate cache strategies per content type

### ❌ Don'ts
- Don't cache sensitive or private data
- Don't rely solely on client-side caching
- Don't ignore storage quota warnings
- Don't cache very large files (>50MB)
- Don't forget to handle cache updates properly
- Don't skip testing offline scenarios

## Testing Offline Functionality

### Manual Testing
1. **Open DevTools** → **Network tab**
2. **Select "Offline"** mode
3. **Refresh page** and verify:
   - ✅ App loads correctly
   - ✅ Cached models display
   - ✅ Offline page appears for uncached content
   - ✅ Cache status shows available data

### Automated Testing
```javascript
// Test offline functionality
async function testOfflineMode() {
    // Simulate offline
    const online = navigator.onLine;
    Object.defineProperty(navigator, 'onLine', { value: false });
    
    try {
        // Test cache retrieval
        const response = await fetch('/public/models/sample-cube.glb');
        console.log('Cache test:', response.status);
    } catch (error) {
        console.log('Expected offline error:', error);
    }
    
    // Restore online status
    Object.defineProperty(navigator, 'onLine', { value: online });
}
```

## Lighthouse PWA Audit Checklist

### Performance
- ✅ First Contentful Paint < 1.5s
- ✅ Largest Contentful Paint < 2.5s
- ✅ Cumulative Layout Shift < 0.1

### PWA Criteria
- ✅ Served over HTTPS
- ✅ Responsive design
- ✅ Valid web app manifest
- ✅ Service worker registered
- ✅ Installable (meets all criteria)

### Offline Functionality
- ✅ Offline page provided
- ✅ Cached assets available
- ✅ Appropriate caching strategy
- ✅ Cache management interface

Run `Lighthouse` audit in DevTools to verify all PWA criteria are met.

---

*Last Updated: 2024-01-01*
*Cache Version: v1.0*
