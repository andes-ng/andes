---
name: use-andes-ng
description: Build UI with @andes-ng/ui from the component pages of the installed version. Use before writing or changing a screen, form, table, dialog, menu or style in an app that depends on @andes-ng/ui.
---

# Build with Andes NG

The installed package is the source of truth: its pages live in `node_modules/@andes-ng/ui/docs/` and match the version
in this app. Take selectors, inputs and outputs from them, not from memory.

1. **Read `docs/index.md`.** If there is no `docs/` folder, the installed version predates the pages: say so and ask
   whether to upgrade before writing templates.
2. **Map the screen.** List every piece it needs and pick a component for each by "Use it for" and "Not for". Done when
   every piece has a component or is listed as a gap.
3. **Read each page before writing its template**, `docs/<name>.md`. When it lists parts, read the pages under
   `docs/<name>/` of the parts you are going to write. An input or output that is not on a page does not exist.
4. **Write it.** Import from `@andes-ng/ui`. Colors, sizes, spacing and durations are `var(--andes-*)` properties from
   `docs/tokens.md`. Components carry no margin of their own: the screen sets the space between them.
5. **Compile with strict templates.** A TypeScript error can hide the template errors, so compile again after each fix.
   Done when the app's type check or build passes; say whether you also saw the screen running.

**Gaps.** When no component fits, report it and propose the smallest own piece built from HTML and tokens, marked as a
candidate for the library.
