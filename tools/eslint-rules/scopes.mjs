// Which files a rule family applies to. Globs are relative to the config that uses them.
export const scopes = (root) => ({
  /** Code that ships in a package: not specs, not stories, not the helpers the specs share. */
  production: [`${root}src/**/*.ts`],
  productionIgnores: [
    `${root}src/**/*.spec.ts`,
    `${root}src/**/*.stories.ts`,
    `${root}src/testing/**`,
  ],
  specs: [`${root}src/**/*.spec.ts`],
  templates: [`${root}src/**/*.html`],
});

export const HOW = 'Convention: docs/INVARIANTS.md';
