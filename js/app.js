// Service Worker and PWA Management

class PWAManager {
    constructor() {
        this.swRegistration = null;
        this.deferredPrompt = null;
        this.isOnline = navigator.onLine;
        this.cacheStatus = {};
        
        this.init();
    }
    
    async init() {
        console.log('🚀 Initializing PWA Manager');
        
        // Register service worker
        await this.registerServiceWorker();
        
        // Setup network status monitoring
        this.setupNetworkMonitoring();
        
        // Setup PWA install handling
        this.setupPWAInstall();
        
        // Setup cache management
        this.setupCacheManagement();
        
        // Setup UI event listeners
        this.setupEventListeners();
        
        // Load initial data
        await this.loadFeaturedModels();
        
        console.log('✅ PWA Manager initialized');
    }
    
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                this.swRegistration = await navigator.serviceWorker.register('/sw.js', {
                    scope: '/'
                });
                
                console.log('📦 Service Worker registered:', this.swRegistration);
                
                // Listen for service worker updates
                this.swRegistration.addEventListener('updatefound', () => {
                    const newWorker = this.swRegistration.installing;
                    if (newWorker) {
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                this.showUpdateAvailable();
                            }
                        });
                    }
                });
                
                // Listen for service worker messages
                navigator.serviceWorker.addEventListener('message', (event) => {
                    this.handleSWMessage(event.data);
                });
                
            } catch (error) {
                console.error('❌ Service Worker registration failed:', error);
            }
        } else {
            console.warn('⚠️ Service Worker not supported');
        }
    }
    
    setupNetworkMonitoring() {
        const updateOnlineStatus = () => {
            this.isOnline = navigator.onLine;
            const statusElement = document.getElementById('online-status');
            if (statusElement) {
                statusElement.textContent = this.isOnline ? '🟢 Online' : '🔴 Offline';
                statusElement.className = `status ${this.isOnline ? 'online' : 'offline'}`;
            }
        };
        
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        updateOnlineStatus();
    }
    
    setupPWAInstall() {
        window.addEventListener('beforeinstallprompt', (e) => {
            console.log('📱 PWA install prompt available');
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton();
        });
        
        window.addEventListener('appinstalled', () => {
            console.log('📱 PWA installed successfully');
            this.deferredPrompt = null;
            this.hideInstallButton();
        });
    }
    
    setupCacheManagement() {
        // Check cache status on load
        this.updateCacheStatus();
        
        // Update cache status periodically
        setInterval(() => {
            this.updateCacheStatus();
        }, 30000); // Every 30 seconds
    }
    
    setupEventListeners() {
        // Install button
        const installBtn = document.getElementById('install-btn');
        if (installBtn) {
            installBtn.addEventListener('click', () => this.installPWA());
        }
        
        // Cache status button
        const cacheStatusBtn = document.getElementById('cache-status-btn');
        if (cacheStatusBtn) {
            cacheStatusBtn.addEventListener('click', () => this.updateCacheStatus(true));
        }
        
        // Upload functionality
        const uploadBtn = document.getElementById('upload-btn');
        const fileInput = document.getElementById('file-input');
        
        if (uploadBtn && fileInput) {
            uploadBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        }
        
        // Drag and drop for uploads
        const uploadArea = document.getElementById('upload-area');
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('dragover');
            });
            
            uploadArea.addEventListener('dragleave', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
            });
            
            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
                this.handleFileUpload({ target: { files: e.dataTransfer.files } });
            });
        }
    }
    
    showInstallButton() {
        const installBtn = document.getElementById('install-btn');
        if (installBtn && this.deferredPrompt) {
            installBtn.style.display = 'block';
        }
    }
    
    hideInstallButton() {
        const installBtn = document.getElementById('install-btn');
        if (installBtn) {
            installBtn.style.display = 'none';
        }
    }
    
    async installPWA() {
        if (!this.deferredPrompt) {
            console.warn('Install prompt not available');
            return;
        }
        
        try {
            this.deferredPrompt.prompt();
            const { outcome } = await this.deferredPrompt.userChoice;
            
            console.log(`Install prompt outcome: ${outcome}`);
            
            if (outcome === 'accepted') {
                console.log('✅ PWA installation accepted');
            } else {
                console.log('❌ PWA installation dismissed');
            }
            
            this.deferredPrompt = null;
            this.hideInstallButton();
            
        } catch (error) {
            console.error('❌ PWA installation failed:', error);
        }
    }
    
    async updateCacheStatus(showDetails = false) {
        try {
            const messageChannel = new MessageChannel();
            
            messageChannel.port1.onmessage = (event) => {
                if (event.data.type === 'CACHE_STATUS') {
                    this.cacheStatus = event.data.status;
                    this.displayCacheStatus(showDetails);
                }
            };
            
            if (this.swRegistration && this.swRegistration.active) {
                this.swRegistration.active.postMessage(
                    { type: 'GET_CACHE_STATUS' },
                    [messageChannel.port2]
                );
            }
            
        } catch (error) {
            console.error('Failed to get cache status:', error);
        }
    }
    
    displayCacheStatus(showDetails = false) {
        const cacheDetails = document.getElementById('cache-details');
        if (!cacheDetails) return;
        
        const cacheEntries = Object.entries(this.cacheStatus);
        
        if (cacheEntries.length === 0) {
            cacheDetails.innerHTML = '<p>No cached data available</p>';
            return;
        }
        
        cacheDetails.innerHTML = cacheEntries.map(([cacheName, count]) => `
            <div class="cache-item">
                <div class="cache-item-title">${this.formatCacheName(cacheName)}</div>
                <div class="cache-item-count">${count} items cached</div>
            </div>
        `).join('');
        
        if (showDetails) {
            console.log('📦 Cache Status:', this.cacheStatus);
        }
    }
    
    formatCacheName(cacheName) {
        const nameMap = {
            'precache-v1': 'Core App',
            'images-cache-v1': 'Images',
            'media-cache-v1': 'Media Files',
            'models-cache-v1': '3D Models'
        };
        return nameMap[cacheName] || cacheName;
    }
    
    async loadFeaturedModels() {
        try {
            // Try to load from cache first, then network
            let models;
            
            if ('caches' in window) {
                const cachedResponse = await caches.match('/public/data/models.json');
                if (cachedResponse) {
                    models = await cachedResponse.json();
                }
            }
            
            if (!models) {
                // Fallback to network
                const response = await fetch('/public/data/models.json');
                if (response.ok) {
                    models = await response.json();
                }
            }
            
            // Fallback to demo data if nothing is available
            if (!models) {
                models = this.getDemoModels();
            }
            
            this.displayModels(models);
            
        } catch (error) {
            console.error('Failed to load models:', error);
            this.displayModels(this.getDemoModels());
        }
    }
    
    getDemoModels() {
        return [
            {
                id: 'cube',
                name: 'Basic Cube',
                description: 'A simple 3D cube for testing',
                format: 'GLB',
                icon: '🧊'
            },
            {
                id: 'sphere',
                name: 'Basic Sphere',
                description: 'A basic 3D sphere',
                format: 'GLTF',
                icon: '⚪'
            },
            {
                id: 'pyramid',
                name: 'Pyramid',
                description: 'A 3D pyramid model',
                format: 'OBJ',
                icon: '🔺'
            }
        ];
    }
    
    displayModels(models) {
        const modelGrid = document.getElementById('model-grid');
        if (!modelGrid) return;
        
        modelGrid.innerHTML = models.map(model => `
            <div class="model-card" data-model-id="${model.id}" onclick="pwaManager.loadModel('${model.id}')">
                <div class="model-preview">
                    ${model.icon || '🎯'}
                </div>
                <div class="model-info">
                    <div class="model-name">${model.name}</div>
                    <div class="model-description">${model.description}</div>
                    <div class="model-format">${model.format}</div>
                </div>
            </div>
        `).join('');
    }
    
    async loadModel(modelId) {
        console.log(`Loading model: ${modelId}`);
        
        // Show loading overlay
        this.showLoadingOverlay(true);
        
        try {
            // In a real implementation, this would load the actual 3D model
            // For now, we'll simulate the loading process
            
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // Try to load from cache first
            const modelPath = `/public/models/${modelId}.glb`;
            let modelLoaded = false;
            
            if ('caches' in window) {
                const cachedResponse = await caches.match(modelPath);
                if (cachedResponse) {
                    console.log(`✅ Model ${modelId} loaded from cache`);
                    modelLoaded = true;
                }
            }
            
            if (!modelLoaded) {
                // Try to fetch from network (would fail offline)
                try {
                    const response = await fetch(modelPath);
                    if (response.ok) {
                        console.log(`✅ Model ${modelId} loaded from network`);
                        modelLoaded = true;
                    }
                } catch (error) {
                    console.log(`⚠️ Model ${modelId} not available offline`);
                }
            }
            
            if (modelLoaded) {
                alert(`🎉 Model "${modelId}" loaded successfully! (This is a demo)`);
            } else {
                alert(`⚠️ Model "${modelId}" is not available offline. Please connect to the internet.`);
            }
            
        } catch (error) {
            console.error('Failed to load model:', error);
            alert('❌ Failed to load 3D model. Please try again.');
        } finally {
            this.showLoadingOverlay(false);
        }
    }
    
    handleFileUpload(event) {
        const files = event.target.files;
        if (!files || files.length === 0) return;
        
        const file = files[0];
        const fileName = file.name;
        const fileExtension = fileName.split('.').pop().toLowerCase();
        
        // Validate file type
        const supportedFormats = ['glb', 'gltf', 'obj', 'fbx', 'dae', 'stl'];
        if (!supportedFormats.includes(fileExtension)) {
            alert(`❌ Unsupported file format: ${fileExtension}. Please use: ${supportedFormats.join(', ')}`);
            return;
        }
        
        // Process the uploaded file
        console.log('📁 File uploaded:', fileName);
        alert(`🎉 File "${fileName}" uploaded successfully! (This is a demo - file processing not implemented)`);
        
        // In a real implementation, you would:
        // 1. Process the 3D model file
        // 2. Store it in IndexedDB or cache
        // 3. Add it to the models list
    }
    
    showLoadingOverlay(show) {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.style.display = show ? 'flex' : 'none';
        }
    }
    
    showUpdateAvailable() {
        const updateNotification = document.createElement('div');
        updateNotification.className = 'pwa-install-prompt show';
        updateNotification.innerHTML = `
            <div class="pwa-install-content">
                <div class="pwa-install-text">
                    <div class="pwa-install-title">🔄 Update Available</div>
                    <div class="pwa-install-description">A new version of the app is ready to install.</div>
                </div>
                <div class="pwa-install-actions">
                    <button class="pwa-install-btn primary" onclick="pwaManager.updateApp()">Update</button>
                    <button class="pwa-install-btn secondary" onclick="this.parentElement.parentElement.parentElement.remove()">Later</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(updateNotification);
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (updateNotification.parentElement) {
                updateNotification.remove();
            }
        }, 10000);
    }
    
    updateApp() {
        if (this.swRegistration && this.swRegistration.waiting) {
            this.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
            
            // Refresh the page after the new service worker takes control
            window.location.reload();
        }
    }
    
    handleSWMessage(data) {
        console.log('📨 SW Message received:', data);
        
        if (data.type === 'CACHE_STATUS') {
            this.cacheStatus = data.status;
            this.displayCacheStatus();
        }
        
        if (data.type === 'CACHE_CLEARED') {
            console.log('🗑️ Cache cleared');
            this.cacheStatus = {};
            this.displayCacheStatus();
        }
    }
    
    async clearAllCaches() {
        try {
            const messageChannel = new MessageChannel();
            
            messageChannel.port1.onmessage = (event) => {
                if (event.data.type === 'CACHE_CLEARED') {
                    console.log('🗑️ All caches cleared successfully');
                    this.updateCacheStatus();
                }
            };
            
            if (this.swRegistration && this.swRegistration.active) {
                this.swRegistration.active.postMessage(
                    { type: 'CLEAR_CACHE' },
                    [messageChannel.port2]
                );
            }
            
        } catch (error) {
            console.error('Failed to clear caches:', error);
        }
    }
}

// Initialize PWA Manager when DOM is loaded
let pwaManager;

document.addEventListener('DOMContentLoaded', () => {
    pwaManager = new PWAManager();
});

// Handle service worker updates
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        console.log('🔄 Service worker controller changed - reloading page');
        window.location.reload();
    });
}
