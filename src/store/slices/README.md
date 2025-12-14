# Store Slices

This directory is reserved for state slices if you decide to use Redux Toolkit or a similar state management solution.

For now, the app uses React Context API with reducers defined in `AppContext.tsx`.

## Migration to Redux

If you need more advanced state management, you can:

1. Install Redux Toolkit:

   ```bash
   npm install @reduxjs/toolkit react-redux
   ```

2. Create slices here following Redux Toolkit patterns

3. Replace the AppContext with Redux Provider
