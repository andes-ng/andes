# Acknowledgments — Andes NG

Andes NG thanks the people, tools, and open-source projects that make it possible.

## Technologies and Frameworks

| Project                                                                                                                                                                                                                                                | Use in Andes NG                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| [Angular](https://angular.dev)                                                                                                                                                                                                                         | Application framework, Angular Package Format for published libraries |
| [Nx](https://nx.dev)                                                                                                                                                                                                                                   | Monorepo tooling — task caching, generators, independent releases     |
| [ng-packagr](https://github.com/ng-packagr/ng-packagr)                                                                                                                                                                                                 | Builds `@andes-ng/*` packages to the Angular Package Format           |
| [Angular CDK](https://material.angular.dev/cdk)                                                                                                                                                                                                        | Low-level building blocks: overlay, focus management, accessibility   |
| [Storybook](https://storybook.js.org)                                                                                                                                                                                                                  | Component development and visual documentation                        |
| [Vitest](https://vitest.dev)                                                                                                                                                                                                                           | Unit test runner                                                      |
| [ESLint](https://eslint.org) (`@nx/eslint-plugin`)                                                                                                                                                                                                     | Linting and module-boundary enforcement                               |
| [Prettier](https://prettier.io)                                                                                                                                                                                                                        | Code formatting                                                       |
| [Verdaccio](https://verdaccio.org)                                                                                                                                                                                                                     | Local npm registry for testing the release/publish flow               |
| [TypeScript](https://www.typescriptlang.org)                                                                                                                                                                                                           | Language                                                              |
| [dependency-cruiser](https://github.com/sverweij/dependency-cruiser), [knip](https://knip.dev), [publint](https://publint.dev), [Are the types wrong?](https://github.com/arethetypeswrong/arethetypeswrong.github.io), [PostCSS](https://postcss.org) | Import graph, unused code, package checks and the CSS check           |

Note: this list reflects tooling actually adopted so far. It will grow as the workspace does —
entries are added only once a decision is real, not in anticipation of one.

## Agent skills

The skills in `.apm/skills` (`grilling`, `plan-task`, `implement-phase`, `create-rule`) are adapted from open-source agent skill collections published under the MIT License by Codely (agent-harness) and Matt Pocock (skills); their copyright notices apply to the adapted text.

`apm install` also fetches, at the commit `apm.yml` pins, skills that are not committed here: `emil-design-eng`, `animate`,
`review-animations` and `break-ui` by Emil Kowalski (MIT License), and `impeccable` by Paul Bakaus (Apache License 2.0).

## Reference Methodologies

- [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)
- [Semantic Versioning](https://semver.org/)
