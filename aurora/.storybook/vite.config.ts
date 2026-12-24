import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

/**
 * The Vite configuration of the Storybook, instead of the app's
 * `vite.config.ts`: the app's plugins build a React Router app, which a
 * Storybook isn't.
 */
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: {
    // The add-on's stories are in `../packages`, which doesn't install
    // Storybook or React: this app does, so they resolve from here, and the
    // stories use the one React of the app.
    dedupe: ['react', 'react-dom', 'storybook', '@storybook/addon-docs'],
  },
});
