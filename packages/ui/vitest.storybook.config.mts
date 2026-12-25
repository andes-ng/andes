import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { storybookAngularVitest } from '@storybook/angular-vite/vitest';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const fromHere = (path: string): string =>
  fileURLToPath(new URL(path, import.meta.url));

/** Every story runs in a real browser and axe audits it: a violation fails the run. */
export default defineConfig({
  plugins: [
    storybookAngularVitest({
      zoneless: true,
      styles: [
        fromHere('../tokens/src/fonts.css'),
        fromHere('../tokens/src/theme.css'),
        fromHere('../../node_modules/@angular/cdk/a11y-prebuilt.css'),
      ],
    }),
    storybookTest({ configDir: fromHere('./.storybook-vitest') }),
  ],
  resolve: {
    alias: {
      '@storybook/angular': '@storybook/angular-vite',
    },
  },
  test: {
    name: 'ui-stories',
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
