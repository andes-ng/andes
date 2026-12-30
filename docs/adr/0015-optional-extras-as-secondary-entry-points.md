# 15. Ship optional extras as secondary entry points of `@andes-ng/ui`

## Status

Proposed

## Context

Some abilities of a component need a large third-party engine that most applications do not want: drawing a diagram
written in a Markdown fence is the first. ADR 0007 keeps such engines out of the root entry point and leaves the
package or entry-point boundary to a later decision.

## Decision

An extra is a folder of `packages/ui` with its own `ng-package.json`, published as `@andes-ng/ui/<name>`. The engine is
an optional peer dependency that the application installs, loaded with a dynamic import the first time it is needed.

The root entry point declares only a neutral extension point (`ANDES_MARKDOWN_DRAWINGS`) and never imports an engine.
The extra exports only Andes names; no type of the engine reaches the public API.

## Consequences

- An application that does not opt in installs and downloads nothing of the engine.
- Extras are released with `ui`, so they add no package to publish.
- The public API snapshot covers every secondary entry point.
- The supported range of each engine becomes part of what `ui` maintains.
