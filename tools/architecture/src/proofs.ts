/**
 * One entry per invariant that an ESLint rule enforces. `bad/<case>` breaks the rule and must be
 * reported under every `ruleIds` entry; `good/<case>` follows it and must stay quiet.
 * A rule configured in `tools/architecture/eslint/*.mjs` with no entry here fails `completeness.spec.ts`.
 */
export interface Proof {
  readonly invariant: string;
  readonly case: string;
  readonly ruleIds: readonly string[];
}

export const proofs: readonly Proof[] = [
  {
    invariant: 'A1',
    case: 'a1-upward-import',
    ruleIds: ['no-restricted-imports'],
  },
  { invariant: 'F4', case: 'f4-import-cycle', ruleIds: ['import-x/no-cycle'] },
  {
    invariant: 'F11',
    case: 'f11-technical-name',
    ruleIds: ['@typescript-eslint/naming-convention'],
  },
  {
    invariant: 'F17',
    case: 'f17-ts-ignore',
    ruleIds: ['@typescript-eslint/ban-ts-comment'],
  },
  {
    invariant: 'F19',
    case: 'f19-escape-hatches',
    ruleIds: [
      '@typescript-eslint/no-explicit-any',
      '@typescript-eslint/no-non-null-assertion',
      '@typescript-eslint/consistent-type-assertions',
    ],
  },
  {
    invariant: 'F20',
    case: 'f20-unsafe-dom',
    ruleIds: [
      'no-restricted-syntax',
      'no-unsanitized/property',
      'no-unsanitized/method',
      'security/detect-eval-with-expression',
      'security/detect-pseudoRandomBytes',
      'no-eval',
      'no-new-func',
      'no-implied-eval',
      'security/detect-unsafe-regex',
      'security/detect-non-literal-regexp',
    ],
  },
  { invariant: 'F16', case: 'f16-swallowed-error', ruleIds: ['no-empty'] },
  {
    invariant: 'L1',
    case: 'l1-deferred-work',
    ruleIds: ['no-warning-comments', 'no-console', 'no-debugger'],
  },
  {
    invariant: 'N1',
    case: 'n1-component-conventions',
    ruleIds: [
      'no-restricted-syntax',
      '@angular-eslint/prefer-inject',
      '@angular-eslint/prefer-signals',
      '@angular-eslint/prefer-output-readonly',
      '@angular-eslint/prefer-standalone',
      '@angular-eslint/use-injectable-provided-in',
    ],
  },
  {
    invariant: 'N2',
    case: 'n2-template-conventions',
    ruleIds: [
      '@angular-eslint/template/prefer-control-flow',
      '@angular-eslint/template/no-inline-styles',
      '@angular-eslint/template/no-any',
    ],
  },
  { invariant: 'Q1', case: 'q1-test-title', ruleIds: ['vitest/valid-title'] },
  {
    invariant: 'Q2',
    case: 'q2-focused-or-disabled-test',
    ruleIds: ['vitest/no-focused-tests', 'vitest/no-disabled-tests'],
  },
  { invariant: 'Q4', case: 'q4-flaky-test', ruleIds: ['no-restricted-syntax'] },
  {
    invariant: 'Q5',
    case: 'q5-test-without-assertion',
    ruleIds: [
      'vitest/expect-expect',
      'vitest/no-identical-title',
      'vitest/no-conditional-expect',
    ],
  },
];
