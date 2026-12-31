import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/angular-vite';

const config: StorybookConfig = {
  stories: ['../**/*.@(mdx|stories.@(js|jsx|ts|tsx))'],
  addons: ['@storybook/addon-a11y'],
  framework: {
    name: '@storybook/angular-vite',
    options: {
      tsconfig: fileURLToPath(new URL('./tsconfig.json', import.meta.url)),
    },
  },
};

export default config;
