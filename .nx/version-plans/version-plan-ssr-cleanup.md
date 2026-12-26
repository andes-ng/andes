---
ui: patch
primitives: patch
---

Fix what broke or outlived a component outside the ordinary browser flow. A popover no longer fails to render on a server: the components read the window through their own document, not through browser globals, and the primitives' media queries, breakpoints and resize observer do the same. Work that was still pending when a component was destroyed is now cancelled: the deferred cleanup of an `AndesDialogService` dialog (its `afterClose` no longer runs after the application is torn down), the focus of the last item of a dropdown menu, the re-framing of an organization chart after entering full screen, a form's submit verdict while an async validator is pending, and the fallback timer of the chart's print.
