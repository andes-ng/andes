import componentStyles from './tools/stylelint-rules/component-styles-syntax.mjs';
import andes from './tools/stylelint-rules/index.mjs';

/**
 * The rules of the styles the packages publish. Each one is proven in `tools/architecture` and listed in
 * docs/INVARIANTS.md. An exception belongs to the rule, with its reason: disable comments are ignored.
 */
export default {
  plugins: andes,
  ignoreDisables: true,
  // Stories, specs and the shared test helpers are never published: their CSS is demo code.
  ignoreFiles: ['**/*.stories.ts', '**/*.spec.ts', '**/src/testing/**'],
  overrides: [{ files: ['**/*.ts'], customSyntax: componentStyles }],
  rules: Object.fromEntries(andes.map((plugin) => [plugin.ruleName, true])),
};
