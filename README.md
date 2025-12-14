# 3D Model Viewer PWA

A Progressive Web App for viewing 3D models with comprehensive offline capabilities, service worker caching, and installable functionality.

## 🚀 Features

- **📱 Progressive Web App** - Installable on all devices
- **📦 Offline Caching** - Works completely offline with cached content
- **🎯 3D Model Support** - GLB, GLTF, OBJ, FBX, DAE, STL formats
- **🔄 Runtime Caching** - Smart caching for images, media, and models
- **📊 Cache Management** - Real-time cache status and management
- **🎨 Modern UI** - Responsive design optimized for mobile and desktop
- **⚡ Fast Loading** - Precached core assets for instant startup
- **🔄 Auto Updates** - Seamless service worker updates

## 🏗️ Project Structure

```
/
├── manifest.json              # PWA manifest
├── sw.js                     # Service worker with caching strategies
├── index.html                # Main application page
├── offline.html              # Offline fallback page
├── css/
│   └── style.css            # Application styles
├── js/
│   └── app.js               # PWA management and app logic
└── public/
    ├── data/
    │   └── models.json      # 3D model metadata
    ├── images/              # Icons, screenshots, and images
    ├── models/              # Sample 3D model files
    └── ...
```

## 📱 PWA Features

### Offline Functionality
- **Precached Assets**: Core app files, essential models, and data available offline
- **Runtime Caching**: Images, media, and additional models cached on-demand
- **Offline Fallback**: Beautiful offline page with app feature overview
- **Cache Management**: Real-time cache status and manual cache control

### Installation
- **Install Prompt**: Native install prompts for supported browsers
- **App Manifest**: Complete manifest with icons, themes, and metadata
- **Standalone Mode**: Runs like a native app when installed
- **Cross-Platform**: Works on iOS, Android, Windows, macOS, and Linux

### Performance
- **Cache-First Strategy**: Instant loading for cached content
- **Optimized Assets**: Compressed and optimized resources
- **Lazy Loading**: Models and media loaded on-demand
- **Background Sync**: Automatic cache updates when online

## 🛠️ Development

### Prerequisites
- Modern web browser with Service Worker support
- HTTPS server (required for PWA features)
- Basic knowledge of HTML, CSS, and JavaScript

### Running Locally

1. **Serve over HTTPS** (required for PWA):
   ```bash
   # Using Python
   python -m http.server 8000 --bind 0.0.0.0 --directory .
   
   # Using Node.js (with https-server)
   npx https-server -p 8000 -C cert.pem -K key.pem
   
   # Using VS Code Live Server extension
   # Right-click on index.html → "Open with Live Server"
   ```

2. **Open in Browser**:
   ```
   https://localhost:8000
   ```

3. **Test PWA Features**:
   - Open DevTools → Application → Service Workers
   - Check "Offline" in Network tab
   - Try installing the app (install prompt or browser menu)

### Adding New 3D Models

1. **Add model file** to `public/models/` directory
2. **Update models.json** with metadata:
   ```json
   {
     "id": "your-model-id",
     "name": "Your Model Name",
     "description": "Model description",
     "format": "GLB",
     "file": "/public/models/your-model.glb",
     "icon": "🎯",
     "tags": ["tag1", "tag2"],
     "compatibility": {
       "webgl": true,
       "mobile": true,
       "offline": true
     }
   }
   ```
3. **Update precache list** in `sw.js` if needed:
   ```javascript
   const PRECACHE_URLS = [
     // ... existing items
     '/public/models/your-model.glb'
   ];
   ```

## 🔧 Cache Management

See [CACHE_MANAGEMENT.md](./CACHE_MANAGEMENT.md) for detailed information about:
- Cache strategies and structure
- Updating cached assets
- Version management
- Troubleshooting
- Best practices

### Quick Cache Update

To update cached assets (when models or JSON change):

1. **Increment cache version** in `sw.js`:
   ```javascript
   const PRECACHE = 'precache-v2'; // Change from v1 to v2
   ```

2. **Redeploy and reload** - users will see update notification

3. **For immediate updates**, clear cache in browser DevTools:
   - Application → Storage → Clear storage

## 🧪 Testing

### PWA Audit
```bash
# Run Lighthouse audit in Chrome DevTools
# 1. Open DevTools → Lighthouse
# 2. Select "Progressive Web App"
# 3. Run audit
```

### Offline Testing
1. **Enable offline mode** in DevTools → Network → Offline
2. **Verify functionality**:
   - ✅ App loads correctly
   - ✅ Cached models display
   - ✅ Offline page for uncached content
   - ✅ Cache status accurate

### Cache Debugging
```javascript
// In browser console
// Check cache status
navigator.serviceWorker.controller?.postMessage({
    type: 'GET_CACHE_STATUS'
});

// Clear all caches
navigator.serviceWorker.controller?.postMessage({
    type: 'CLEAR_CACHE'
});
```

## 📊 Cache Strategy Overview

| Asset Type | Cache Strategy | Cache Name | Pattern |
|------------|----------------|------------|---------|
| Core App Files | Precaching | `precache-v1` | Listed in `PRECACHE_URLS` |
| 3D Models | Runtime Cache | `models-cache-v1` | `\. (glb\|gltf\|obj\|fbx\|dae\|stl)$` |
| Images | Runtime Cache | `images-cache-v1` | `\. (png\|jpg\|jpeg\|svg\|gif\|webp\|avif)$` |
| Media Files | Runtime Cache | `media-cache-v1` | `\. (mp4\|webm\|ogg\|mp3\|wav\|flac\|aac)$` |

## 🎯 Performance Targets

- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **Time to Interactive**: < 3s
- **Cache Hit Rate**: > 80% for returning users

## 🔒 Security & Privacy

- **HTTPS Required**: All PWA features require secure connection
- **No Sensitive Data**: Cache contains only public model data and assets
- **User Control**: Users can clear cache anytime via browser settings
- **Sandboxed**: Service Worker runs in isolated environment

## 📋 Browser Support

| Browser | PWA Support | Service Worker | Install |
|---------|-------------|----------------|---------|
| Chrome 66+ | ✅ Full | ✅ | ✅ |
| Firefox 44+ | ✅ Full | ✅ | ✅ |
| Safari 11.1+ | ✅ Partial | ✅ | ✅ |
| Edge 17+ | ✅ Full | ✅ | ✅ |

## 🚀 Deployment

### GitHub Pages
1. Push code to GitHub repository
2. Enable GitHub Pages in repository settings
3. Select source branch (usually `main`)
4. Access via `https://username.github.io/repository-name`

### Netlify
1. Connect GitHub repository to Netlify
2. Deploy settings:
   - Build command: (leave empty)
   - Publish directory: `/` (root)
3. Enable HTTPS (automatic with Netlify)

### Vercel
1. Import GitHub repository to Vercel
2. Framework preset: Other
3. Build command: (leave empty)
4. Output directory: `/` (root)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature-name`
3. Make changes and test thoroughly
4. Ensure PWA audit passes
5. Submit pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Service Worker concepts from [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- PWA best practices from [Web.dev](https://web.dev/progressive-web-apps/)
- 3D model loading concepts from [Three.js](https://threejs.org/)

---

**Ready to explore 3D models offline?** 🚀 Open the app and try installing it as a PWA!
