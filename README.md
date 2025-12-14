# PWA App

A Progressive Web Application built with Vite, React, and TypeScript.

## Features

- ⚡️ **Vite** - Fast build tool and dev server
- ⚛️ **React 19** - Latest React with TypeScript
- 🎨 **PWA Ready** - Service worker and manifest configured
- 🧭 **React Router** - Client-side routing
- 📦 **Modular Architecture** - Well-organized folder structure
- 🎯 **TypeScript** - Type-safe code
- 💅 **ESLint & Prettier** - Code quality and formatting
- 📱 **Offline First** - Works without internet connection
- 🔄 **State Management** - React Context API setup

## Project Structure

```
src/
├── assets/          # Static assets (images, fonts, etc.)
├── config/          # App configuration and routes
├── data/            # Static data and constants
├── modules/         # Feature modules
│   ├── home/        # Home page module
│   └── about/       # About page module
├── services/        # API and external services
├── store/           # State management
│   ├── hooks/       # Custom state hooks
│   └── slices/      # State slices (for future Redux integration)
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
├── App.tsx          # Main App component
├── App.css          # App styles
├── index.css        # Global styles
└── main.tsx         # Application entry point
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Copy the environment variables:

```bash
cp .env.example .env
```

### Development

Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Building for Production

Build the app:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run type-check` - Run TypeScript type checking
- `npm run generate-icons` - Generate PWA icons

## PWA Features

### Service Worker

The app uses Vite PWA plugin with Workbox for service worker generation. It provides:

- Automatic asset caching
- Offline functionality
- Background sync capabilities
- Auto-updates when new versions are available

### Web App Manifest

The manifest is auto-generated with the following features:

- Custom app name and description
- App icons in multiple sizes (192x192, 512x512)
- Standalone display mode
- Custom theme colors

### Icons

PWA icons are located in the `public` folder:

- `pwa-192x192.png` - Standard icon
- `pwa-512x512.png` - Large icon
- `apple-touch-icon.png` - Apple devices

To regenerate icons, run:

```bash
npm run generate-icons
```

## State Management

The app uses React Context API for state management with a modular approach:

- `AppContext` - Global app state
- Custom hooks in `store/hooks/` for specific functionality
- Easy to extend or migrate to Redux/Zustand if needed

## Adding New Features

### Creating a New Module

1. Create a new folder in `src/modules/`
2. Add component files and styles
3. Export from `index.ts`
4. Add route in `src/config/routes.tsx`

Example:

```typescript
// src/modules/profile/Profile.tsx
export function Profile() {
  return <div>Profile Page</div>;
}

// src/modules/profile/index.ts
export { Profile } from './Profile';

// src/config/routes.tsx
import { Profile } from '../modules/profile';

export const routes = [
  // ... other routes
  {
    path: '/profile',
    element: <Profile />,
  },
];
```

### Adding API Services

Add new API functions in `src/services/api.ts` or create new service files.

### Custom Hooks

Add reusable hooks in `src/store/hooks/` for state management or side effects.

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers with PWA support

## License

MIT
