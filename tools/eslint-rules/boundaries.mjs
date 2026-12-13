// A1: the packages depend in one direction, tokens <- primitives <- ui <- testing, and an application
// consumes ui and tokens (ADR 0002). `@nx/enforce-module-boundaries` checks the same on the Nx project
// graph; this one reads the import itself, so it can be proven on a fixture.
import { HOW } from './scopes.mjs';

const NEVER = {
  tokens: ['@andes-ng/*', '@angular/*'],
  primitives: ['@andes-ng/*'],
  ui: ['@andes-ng/testing'],
  testing: ['@andes-ng/primitives'],
  app: ['@andes-ng/primitives', '@andes-ng/testing'],
};

const WHY = {
  tokens:
    'tokens is framework-agnostic and imports nothing from Andes or Angular',
  primitives:
    'primitives are the lowest Andes layer and import nothing from another Andes package',
  ui: 'ui never imports the test helpers, which depend on ui',
  testing: "the test helpers build on ui's public API, never on primitives",
  app: 'an application consumes ui and tokens only',
};

export const boundaryConfigs = (pkg, root) => [
  {
    files: [`${root}src/**/*.ts`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: NEVER[pkg],
              message: `A1: ${WHY[pkg]} (ADR 0002). ${HOW}`,
            },
          ],
        },
      ],
    },
  },
];
