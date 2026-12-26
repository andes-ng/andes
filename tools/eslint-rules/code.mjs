// Code rules for the library (F4-F19, L1 and N1/N2 of docs/INVARIANTS.md). One entry per rule family.
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import importX from 'eslint-plugin-import-x';
import { fixedHostIdSelectors } from './a11y.mjs';
import { bypassSanitizerSelector } from './security.mjs';
import { HOW, scopes } from './scopes.mjs';

/** `angular` is false for `tokens`, which is framework-agnostic and loads no Angular plugin. */
export const codeConfigs = (root, tsconfig, angular = true) => {
  const { production, productionIgnores, templates } = scopes(root);

  const angularConfigs = [
    // N1: Angular conventions (signals, inject()).
    {
      files: production,
      ignores: productionIgnores,
      rules: {
        '@angular-eslint/prefer-inject': 'error',
        '@angular-eslint/prefer-signals': 'error',
        '@angular-eslint/prefer-output-readonly': 'error',
        '@angular-eslint/prefer-standalone': 'error',
      },
    },

    // N2: templates. `no-call-expression` is left out on purpose: a signal is read by calling it, so the rule
    // would flag every template.
    {
      files: templates,
      // Stories and specs write throwaway templates inline; only what ships is held to the template rules.
      ignores: [
        `${root}src/**/*.stories.ts/**`,
        `${root}src/**/*.spec.ts/**`,
        `${root}src/testing/**`,
      ],
      rules: {
        '@angular-eslint/template/prefer-control-flow': 'error',
        '@angular-eslint/template/no-inline-styles': [
          'error',
          { allowBindToStyle: true },
        ],
        '@angular-eslint/template/no-any': 'error',
      },
    },
  ];

  return [
    // F4: no import cycles.
    {
      files: production,
      plugins: { 'import-x': importX },
      settings: {
        // import-x must know how to parse the .ts files it follows, or no-cycle sees no imports.
        'import-x/extensions': ['.ts', '.mts', '.js', '.mjs'],
        'import-x/parsers': { '@typescript-eslint/parser': ['.ts', '.mts'] },
        'import-x/resolver-next': [
          createTypeScriptImportResolver({
            alwaysTryTypes: true,
            project: [tsconfig],
          }),
        ],
      },
      rules: {
        'import-x/no-cycle': [
          'error',
          { maxDepth: Infinity, ignoreExternal: true },
        ],
      },
    },

    // F11: no technical names. F17 and F19: no escape hatches from the type system.
    {
      files: production,
      ignores: productionIgnores,
      rules: {
        '@typescript-eslint/naming-convention': [
          'error',
          {
            selector: [
              'class',
              'interface',
              'typeAlias',
              'function',
              'variable',
              'enum',
            ],
            format: null,
            custom: {
              regex: '(Manager|Helper|Util|Utils|Impl)$',
              match: false,
            },
          },
        ],
        '@typescript-eslint/ban-ts-comment': [
          'error',
          {
            'ts-ignore': true,
            'ts-nocheck': true,
            'ts-expect-error': 'allow-with-description',
            minimumDescriptionLength: 10,
          },
        ],
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/no-non-null-assertion': 'error',
        '@typescript-eslint/consistent-type-assertions': [
          'error',
          { assertionStyle: 'as', objectLiteralTypeAssertions: 'never' },
        ],
      },
    },

    // N1: a component opts out of nothing. Angular 22 made OnPush the default, so the rule that asked for it
    // has no object left; what remains is to forbid opting out. F20 shares the entry: one rule, one list.
    {
      files: production,
      ignores: productionIgnores,
      rules: {
        'no-restricted-syntax': [
          'error',
          bypassSanitizerSelector,
          ...fixedHostIdSelectors,
          {
            selector:
              "MemberExpression[object.name='ChangeDetectionStrategy'][property.name=/^(Default|Eager)$/]",
            message: `N1: a component is OnPush; Angular 22 already defaults to it, so never opt out. ${HOW}`,
          },
        ],
      },
    },

    // F16 and L1: a failure is handled, and no deferred work or debugging is left in the code.
    {
      files: production,
      ignores: productionIgnores,
      rules: {
        'no-empty': ['error', { allowEmptyCatch: false }],
        'no-console': ['error', { allow: ['warn', 'error'] }],
        'no-debugger': 'error',
        'no-warning-comments': [
          'error',
          { terms: ['todo', 'fixme'], location: 'anywhere' },
        ],
      },
    },

    ...(angular ? angularConfigs : []),
  ];
};
