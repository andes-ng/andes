// Security for consumers of the library (F20 of docs/INVARIANTS.md): a component that renders unsafe markup
// is an XSS in every application that uses it.
import noUnsanitized from 'eslint-plugin-no-unsanitized';
import security from 'eslint-plugin-security';
import { HOW, scopes } from './scopes.mjs';

export const bypassSanitizerSelector = {
  selector: 'CallExpression[callee.property.name=/^bypassSecurityTrust/]',
  message: `F20: never bypass Angular's sanitizer; render the data as text. ${HOW}`,
};

export const securityConfigs = (root) => {
  const { production, productionIgnores } = scopes(root);
  return [
    {
      files: production,
      ignores: productionIgnores,
      // no-implied-eval only recognizes the timers when the globals are declared.
      languageOptions: {
        globals: {
          setTimeout: 'readonly',
          setInterval: 'readonly',
          execScript: 'readonly',
        },
      },
      plugins: { security, 'no-unsanitized': noUnsanitized },
      rules: {
        'no-eval': 'error',
        'no-implied-eval': 'error',
        'no-new-func': 'error',
        'no-unsanitized/property': 'error',
        'no-unsanitized/method': 'error',
        'security/detect-eval-with-expression': 'error',
        'security/detect-unsafe-regex': 'error',
        'security/detect-non-literal-regexp': 'error',
        'security/detect-pseudoRandomBytes': 'error',
      },
    },
  ];
};
