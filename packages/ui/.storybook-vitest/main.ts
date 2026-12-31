import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/angular-vite';

/**
 * Only the story tests read this configuration: it adds the Vitest addon and the accessibility proof. The published
 * Storybook keeps `../.storybook`, and both share its preview.
 */
const config: StorybookConfig = {
  // The proof run audits one broken story instead: see `.github/scripts/a11y-gate-proof.sh`.
  stories: process.env['ANDES_A11Y_PROOF']
    ? ['./proof/*.stories.ts']
    : [
        '../src/**/*.stories.ts',
        '../mermaid/**/*.stories.ts',
        '../katex/**/*.stories.ts',
      ],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/angular-vite',
    options: {
      tsconfig: fileURLToPath(
        new URL('../.storybook/tsconfig.json', import.meta.url),
      ),
    },
  },
};

export default config;
