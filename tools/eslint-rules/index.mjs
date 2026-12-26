// The architecture and convention rules, one list per package. A project's own eslint.config.mjs spreads
// `andesArchitecture('<package>')`; the rule proofs (src/lint-case.ts) build the same lists rooted at
// `packages/<package>/` so a fixture can sit in a throwaway tree shaped like the repository.
import { a11yConfigs } from './a11y.mjs';
import { boundaryConfigs } from './boundaries.mjs';
import { codeConfigs } from './code.mjs';
import { lifecycleConfigs } from './lifecycle.mjs';
import { securityConfigs } from './security.mjs';
import { testConfigs } from './tests.mjs';

export const PACKAGES = ['tokens', 'primitives', 'ui', 'testing', 'app'];

/**
 * @param {'tokens' | 'primitives' | 'ui' | 'testing' | 'app'} pkg
 * @param {{ root?: string, tsconfig?: string }} [options] `root` prefixes every glob and ends with a slash
 *   (empty when the config sits inside the package); `tsconfig` is what the import resolver reads.
 */
export function andesArchitecture(pkg, options = {}) {
  const root = options.root ?? '';
  const tsconfig = options.tsconfig ?? '../../tsconfig.base.json';
  return [
    ...boundaryConfigs(pkg, root),
    ...codeConfigs(root, tsconfig, pkg !== 'tokens'),
    ...securityConfigs(root),
    ...(pkg === 'tokens' ? [] : a11yConfigs(root)),
    ...lifecycleConfigs(root),
    ...testConfigs(root),
  ];
}
