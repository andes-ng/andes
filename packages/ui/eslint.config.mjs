import nx from '@nx/eslint-plugin';
import baseConfig from '../../eslint.config.mjs';
import { andesArchitecture } from '../../tools/eslint-rules/index.mjs';

export default [
  ...nx.configs['flat/angular'],
  ...nx.configs['flat/angular-template'],
  ...baseConfig,
  {
    files: ['**/*.json'],
    rules: {
      '@nx/dependency-checks': [
        'error',
        {
          ignoredDependencies: [
            // Relied on only through --andes-* CSS custom properties, never a TS import.
            '@andes-ng/tokens',
            // Not used by any component yet.
            '@angular/cdk',
            '@angular/common',
            '@angular/forms',
            'rxjs',
          ],
          ignoredFiles: [
            '{projectRoot}/eslint.config.{js,cjs,mjs,ts,cts,mts}',
            // Helpers for the stories and specs: not part of the library build (tsconfig.lib.json).
            '{projectRoot}/src/testing/**',
            // The story audit (test-a11y): test tooling installed at the root, never published.
            '{projectRoot}/vitest.storybook.config.mts',
            '{projectRoot}/.storybook-vitest/**',
          ],
        },
      ],
    },
    languageOptions: {
      parser: await import('jsonc-eslint-parser'),
    },
  },
  {
    files: ['**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'andes', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'andes', style: 'kebab-case' },
      ],
    },
  },
  {
    // Table cells must stay native <th>/<td> elements to keep the table's
    // semantics, so the header cell and the data cell are components on an attribute selector.
    files: ['src/lib/table/table-head.ts', 'src/lib/table/table-cell.ts'],
    rules: {
      '@angular-eslint/component-selector': [
        'error',
        { type: 'attribute', prefix: 'andes', style: 'camelCase' },
      ],
    },
  },
  { files: ['**/*.html'], rules: {} },
  ...andesArchitecture('ui'),
];
