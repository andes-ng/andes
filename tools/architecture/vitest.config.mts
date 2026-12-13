import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/tools/architecture',
  test: {
    name: 'architecture',
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    exclude: ['fixtures/**'],
    testTimeout: 120_000,
    reporters: ['default'],
  },
});
