import type { StorybookConfig } from '@storybook/react-vite';

/**
 * The Storybook of the Aurora app of the tech event: the stories of the Aurora
 * add-on, in `packages/aurora-techevent`. The core has no UI, so it has no
 * stories. It follows the Storybook setup of Plone Aurora: Vite and React 19.
 *
 * The Volto add-on's stories are in its own Volto app, not here.
 */
const config: StorybookConfig = {
  stories: [
    {
      directory: '../../packages/aurora-techevent/components',
      // The stories give their own titles, 'Aurora add-on/<Component>'.
      files: '**/*.stories.@(ts|tsx)',
    },
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/react-vite',
    options: {
      builder: { viteConfigPath: '.storybook/vite.config.ts' },
    },
  },
};

export default config;
