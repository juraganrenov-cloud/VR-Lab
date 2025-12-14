# Contributing Guide

Thank you for your interest in contributing to this PWA project!

## Development Setup

1. Fork and clone the repository
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Make your changes
5. Run tests and checks before committing

## Code Standards

### TypeScript

- Use TypeScript for all new code
- Use type-only imports for types: `import type { Type } from 'module'`
- Avoid using `any` - use proper types or `unknown`
- Export types from `src/types/` directory

### React

- Use functional components with hooks
- Follow the existing folder structure for modules
- Use meaningful component and variable names
- Keep components focused and small

### Styling

- Use CSS modules or scoped styles
- Follow mobile-first approach
- Ensure responsive design

### File Organization

```
src/
├── modules/        # Feature modules (pages/features)
├── store/          # State management
├── services/       # API calls and external services
├── utils/          # Helper functions
├── types/          # TypeScript type definitions
├── config/         # Configuration and routes
├── data/           # Static data and constants
└── assets/         # Images, fonts, etc.
```

## Before Committing

Run these commands to ensure code quality:

```bash
# Format code
npm run format

# Lint code
npm run lint:fix

# Type check
npm run type-check

# Build
npm run build
```

## Creating a New Feature Module

1. Create a new directory in `src/modules/your-feature`
2. Add your components, styles, and tests
3. Export from `index.ts`
4. Add routes in `src/config/routes.tsx`
5. Update documentation if needed

Example structure:

```
src/modules/my-feature/
├── MyFeature.tsx
├── MyFeature.css
├── components/
│   └── FeatureComponent.tsx
├── hooks/
│   └── useFeature.ts
└── index.ts
```

## Git Workflow

1. Create a feature branch: `git checkout -b feature/my-feature`
2. Make your changes
3. Commit with descriptive messages
4. Push to your fork
5. Create a Pull Request

## Pull Request Guidelines

- Keep PRs focused on a single feature or fix
- Include a clear description of changes
- Update documentation if needed
- Ensure all checks pass
- Add screenshots for UI changes

## Questions?

Feel free to open an issue for any questions or concerns.
