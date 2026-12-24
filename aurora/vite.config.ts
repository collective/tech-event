import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import { PloneAuroraVitePlugin } from '@plone/aurora/vite';

export default defineConfig({
  // `PloneAuroraVitePlugin()` goes before `reactRouter()`.
  plugins: [PloneAuroraVitePlugin(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
    // `../packages/techevent` is shared with the Volto app in `../volto`, and
    // its `node_modules` holds the React of the last app installed. Always use
    // the React of this app.
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 3100,
  },
});
