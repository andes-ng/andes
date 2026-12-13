/** Graph rules that do not depend on ESLint, so a cycle is caught even if a lint rule is misconfigured (F4). */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment:
        'F4: no import cycles. Extract what both modules need into a folder of its own. Convention: docs/INVARIANTS.md',
      from: {},
      to: { circular: true },
    },
    {
      name: 'not-to-spec',
      severity: 'error',
      comment: 'Production code never imports a spec file.',
      from: { pathNot: '\\.(spec|stories)\\.ts$' },
      to: { path: '\\.spec\\.ts$' },
    },
    {
      name: 'not-to-dev-dependency',
      severity: 'error',
      comment: 'Code that ships never imports a devDependency.',
      from: {
        path: '^packages/[^/]+/src/',
        pathNot: '\\.(spec|stories)\\.ts$|/testing/',
      },
      to: { dependencyTypes: ['npm-dev'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: 'fixtures|out-tsc|dist|\\.storybook' },
    tsPreCompilationDeps: false,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
    },
  },
};
