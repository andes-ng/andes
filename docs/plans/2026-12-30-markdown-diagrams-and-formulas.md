# Markdown diagrams and formulas

Context: `andes-markdown` reads fenced code and dollar formulas but draws neither diagrams nor formulas. Applications
that need them should get an Andes adapter they opt into, and applications that do not should install and download
nothing more.

Decisions (agreed with the owner on 2026-12-30):

- Each extra is a secondary entry point of `@andes-ng/ui`: `@andes-ng/ui/mermaid` and `@andes-ng/ui/katex`. The library
  behind it is an optional peer dependency the application installs.
- An application turns an extra on once, with a provider (`provideAndesMarkdownMermaid()`,
  `provideAndesMarkdownKatex()`).
- Mermaid starts at version 13. If it does not work with Angular, ask the owner before going down to 12.
- A new ADR records the entry-point boundary that ADR 0007 left open.
- One phase at a time, with a review between them.

Invariants in play: A1, A2, A3, P1, S1, F4, C1 to C9, V1, T1, V2, X2. ADR 0004, 0007, 0011.

Risk: the diagram library has many dependencies, and `pnpm audit` is a required check that already fails on `main`.

## Phase 1 - Diagrams

Contracts:

- `ui` core: an injection token and its types through which a renderer is registered for a fenced-code language. No
  change for applications that register none. A renderer given with `andesMarkdownRenderer="code"` still wins.
- `@andes-ng/ui/mermaid`: `provideAndesMarkdownMermaid()`. No options until an application needs one.
- `package.json` of `ui`: `mermaid` as an optional peer dependency.
- Public API snapshot, version plan.

To do:

- [x] Spike the packaging: a secondary entry point that builds and is seen by the architecture checks.
- [ ] Consume it from the playground. Blocked: the playground is a placeholder that cannot yet build against `ui`
      (TypeScript `rootDir`, and style budgets smaller than existing component styles). Needs its own task.
- [x] ADR 0015: optional extras as secondary entry points.
- [x] Extension point by language in markdown, test first.
- [x] Adapter: loaded only when a diagram appears; source shown while the block is still being written; source kept when
      the diagram is invalid; colors from the tokens, following light and dark; the strict security level of the library;
      a name for the drawing and a way to read its source.
- [x] Stories.
- [x] Public API snapshot and version plan.

Proof: specs of the extension point and the adapter; `architecture`; `lint`, `typecheck` and `build` of `ui`; `knip`;
accessibility audit of the new stories; `pnpm audit --audit-level=high` adds no finding; the build of an application
without the provider downloads nothing of the library.

## Phase 2 - Formulas

Contracts:

- `@andes-ng/ui/katex`: `provideAndesMarkdownKatex()`, for block and inline formulas. No options until an application
  needs one.
- `package.json` of `ui`: `katex` as an optional peer dependency, from 0.19.1 (the newest release old enough for the
  `minimumReleaseAge` of the workspace).
- `ui` core: `ANDES_MARKDOWN_FORMULAS` and `AndesMarkdownFormula`, beside the drawings by language of phase 1. With it
  provided, `math` is on unless set to `false`, so the extra is turned on once. A `math` block says whether it is
  `closed`. New label `formula`. Public API snapshot, version plan.

To do:

- [x] Adapter for block and inline formulas, test first: loaded only when a formula appears; source kept when it is
      invalid or incomplete; untrusted commands disabled.
- [x] Styles and fonts of the library: how the application includes them, documented in the `ui` README and the provider.
- [ ] Show the styles in the playground. Blocked, as in phase 1.
- [x] Stories, public API snapshot and version plan.

Proof: the same set as phase 1.

## Next step

Both phases are written. The owner accepted the `knip` entry for `katex` on 2026-12-30, as for `mermaid`. The
playground needs its own task.
