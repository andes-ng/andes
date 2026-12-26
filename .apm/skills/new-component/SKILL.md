---
name: new-component
description: Add a component to `@andes-ng/ui`, with its barrel, its exports, stories, specs and version plan, following the architecture rules. Use for any new public component or a new part of one.
---

# Add a component

Read `docs/COMPONENT_PLAYBOOK.md` first: it is the file-by-file recipe. If the name, the public API or the behavior is not
settled, run `grilling` before writing code.

## Steps

1. **Start from the nearest shipped component** (`tag` for a small one, `select` for one that opens an overlay, `form-field`
   for one that joins a form); copy its shape, do not invent a new one.
2. **Create the folder** `packages/ui/src/lib/<name>/` with `<name>.ts`, `<name>.html` and `<name>.css` (CSS only from
   `var(--andes-*)` tokens, no `margin` of its own), and a barrel `index.ts` that exports only the public names.
3. **Name everything `Andes…`**: class `AndesName`, selector `andes-name` (or the attribute form), types, injection tokens
   and `provideAndes…` functions. A public name without `Andes` fails `source-checks.spec.ts`.
4. **Reach other components through their barrel** (`import { AndesButton } from '../button'`), never a file inside them.
   If two components need the same internal, put it in a folder of its own with a barrel.
5. **Survive a server and clean up.** No browser global: the document comes from `inject(DOCUMENT)` or
   `element.ownerDocument`, the rest from its `defaultView`, and browser-only work starts in `afterNextRender` (R1).
   Whatever you start (timer, frame, listener, observer, subscription) is closed in `onCleanup` or
   `DestroyRef.onDestroy` (R2). A button has a `type` and no `id` is fixed (V2). Add the component to the trees of
   `packages/ui/src/ssr.spec.ts`; it fails until every exported component renders without a window.
6. **Test first.** `<name>.spec.ts` beside the code, titles that state behavior, the keyboard and accessibility behavior
   where it applies. A value a spec knows exists comes from `must()` (`src/testing/must.ts`), never `!`.
7. **Stories.** `<name>.stories.ts` (more files for a large component), one story per capability; library parts only,
   icons through `ng-icon`. The title follows `Group/Name/Topic`.
8. **Publish it.** Replace the `// @slot <name>` placeholder in `packages/ui/src/index.ts` with
   `export * from './lib/<name>';`.
9. **Version plan.** `pnpm nx release plan` (`ui: minor` for a new component) with a sentence on what it is.
10. **Run** `pnpm nx run architecture:architecture`, `pnpm nx affected -t lint typecheck test`, then `finish-task`.

## Never

- Import `@andes-ng/testing`, or a file inside another component, or a third-party behavior package without an adapter
  (ADR 0004).
- Hard-code a color or a spacing value that has a token, or give the component a `margin`.
- Name another UI library, design system or product as a reference or a comparison, anywhere (`reference-names.spec.ts`).
- Opt out of OnPush, inject by constructor, use `@Input()`/`@Output()`, or write `any`.
