// Test conventions (Q1-Q5 of docs/INVARIANTS.md).
import vitest from '@vitest/eslint-plugin';
import { HOW, scopes } from './scopes.mjs';

export const testConfigs = (root) => {
  const { specs } = scopes(root);
  return [
    {
      files: specs,
      plugins: { vitest },
      rules: {
        // Q1: a title is a sentence about behavior, without "should" or "test".
        'vitest/valid-title': [
          'error',
          {
            mustNotMatch: {
              describe: [
                '^(should|test)\\b',
                `Q1: a title states the behavior, not "should"/"test". ${HOW}`,
              ],
              it: [
                '^(should|test)\\b',
                `Q1: a title states the behavior, not "should"/"test". ${HOW}`,
              ],
            },
          },
        ],
        // Q2: nothing is left focused or skipped.
        'vitest/no-focused-tests': 'error',
        'vitest/no-disabled-tests': 'error',
        // Q5: every test asserts, and a title is unique.
        'vitest/no-identical-title': 'error',
        'vitest/expect-expect': [
          'error',
          { assertFunctionNames: ['expect', 'expect*', 'assert*'] },
        ],
        'vitest/no-conditional-expect': 'error',
        // Q4: no fixed waits and no unseeded randomness.
        'no-restricted-syntax': [
          'error',
          {
            // A zero delay only yields to the event loop; any other is a guess about how long something takes.
            selector:
              "CallExpression[callee.name='setTimeout'][arguments.length>=2]:not(:has(Literal[value=0]:nth-child(2)))",
            message: `Q4: wait for a condition or use fake timers, never a fixed delay. ${HOW}`,
          },
          {
            selector:
              "CallExpression[callee.object.name='Math'][callee.property.name='random']",
            message: `Q4: a test is deterministic; pass a fixed value. ${HOW}`,
          },
        ],
      },
    },
  ];
};
