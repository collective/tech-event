import { defineConfig } from 'tsup';

// One module per file, so each subpath export (types/*, helpers/*) maps to
// its own file in dist/ and the bundler can keep only what a consumer uses.
export default defineConfig({
  entry: ['src/types/*.ts', 'src/helpers/*.ts', '!src/**/*.test.ts'],
  format: ['esm'],
  target: 'es2022',
  dts: true,
  bundle: false,
  clean: true,
  sourcemap: true,
  outDir: 'dist',
});
