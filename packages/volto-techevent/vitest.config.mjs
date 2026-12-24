import { defineConfig } from 'vitest/config';
// The Volto checkout is managed by mrs-developer in ../../volto/core.
import voltoVitestConfig from '../../volto/core/packages/volto/vitest.config.mjs';
import path from 'path';
import { fileURLToPath } from 'url';

const packageDir = path.dirname(fileURLToPath(import.meta.url));

// Vite serves only files under its workspace root: the Volto checkout lives
// beside the add-on, under the repository root, so allow that root.
const repositoryRoot = path.resolve(packageDir, '../..');

const addonAlias = {
  '@plone-collective/volto-techevent': path.resolve(packageDir, 'src'),
  // The core is built to dist/ for the bundle; tests read its source.
  '@plone-collective/techevent': path.resolve(packageDir, '../techevent/src'),
  '@plone/volto': path.resolve(packageDir, '../../volto/core/packages/volto/src'),
  // Volto resolves an addon's name to its `src` at build time; tests need the
  // same mapping for the social media components this add-on imports.
  '@plonegovbr/volto-social-media': path.resolve(
    packageDir,
    'node_modules/@plonegovbr/volto-social-media/src',
  ),
};

// `test.projects` each carry their own `resolve`, and a project's aliases win
// over the top-level ones -- so the add-on alias has to be merged into every
// project, not just the root config.
const projects = (voltoVitestConfig.test?.projects ?? []).map((project) => ({
  ...project,
  server: {
    ...project.server,
    fs: { ...project.server?.fs, allow: [repositoryRoot] },
  },
  resolve: {
    ...project.resolve,
    alias: {
      ...(project.resolve?.alias ?? {}),
      ...addonAlias,
    },
  },
}));

export default defineConfig({
  ...voltoVitestConfig,
  server: {
    ...voltoVitestConfig.server,
    fs: { ...voltoVitestConfig.server?.fs, allow: [repositoryRoot] },
  },
  resolve: {
    alias: {
      ...(voltoVitestConfig.resolve?.alias ?? {}),
      ...addonAlias,
    },
  },
  test: {
    ...voltoVitestConfig.test,
    projects,
  },
});
