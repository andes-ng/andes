# result

## Use it for

The outcome of an operation or of a page: a submitted form, a finished payment, a failed import, a missing or forbidden page. It shows a status mark, a title, a sub title, follow-up actions and optional detail, centred as one block.

## Not for

- A message about content that stays on the page: `andes-alert`.
- Brief feedback that goes away by itself: `AndesToastService`.
- A place with nothing to show: `andes-empty`.
- Content that is still loading: `andes-skeleton`.

## Import

```ts
import { AndesResult } from '@andes-ng/ui';
```

## Example

```html
<andes-result
  status="error"
  title="Submission failed"
  subTitle="Review the details and try again."
>
  <span slot="extra">
    <andes-button (click)="retry()">Try again</andes-button>
    <andes-button variant="outline">Contact support</andes-button>
  </span>
  <ul>
    <li>The document number was already used.</li>
  </ul>
</andes-result>
```

## API

### `AndesResult`

Selector: `andes-result`

Outcome of an operation or a page: a status glyph (or an illustration for 403 / 404 / 500), a
title, a sub title, an optional body block and a row of follow-up actions.

`icon` takes a template that replaces the visual, or `false` for none. `classNames` and
`styles` reach each part.

Slots: `[slot=title]`, `[slot=subtitle]`, `[slot=extra]` (actions) and the default slot for
the body. Each text input wins over its slot.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `status` | input | `AndesResultStatus` | `'info'` | — |
| `title` | input | `AndesResultContent` | `undefined` | — |
| `subTitle` | input | `AndesResultContent` | `undefined` | — |
| `icon` | input | `false \| TemplateRef<AndesResultTemplateContext> \| undefined` | `undefined` | A template replaces the built-in glyph or illustration; `false` draws no visual. |
| `role` | input | `AndesResultRole \| undefined` | `undefined` | Overrides the role derived from the status. |
| `titleLevel` | input | `AndesResultTitleLevel` | `2` | The title is exposed as a heading of this level. |
| `compact` | input | `boolean` | `false` | Tighter padding, for a result placed inside a card or a panel. |
| `classNames` | input | `AndesResultClassNamesInput \| undefined` | `undefined` | Classes for each part (`root`, `icon`, `title`, `subtitle`, `extra`, `body`), as an object or a function of `{ props }`. They add to the classes the parts already have. |
| `styles` | input | `AndesResultStylesInput \| undefined` | `undefined` | Inline styles for each part, as an object or a function of `{ props }`. |

Content slots: `[slot=title]`, `[slot=subtitle]`, `[slot=extra]`, `default`

## Types

```ts
type AndesResultClassNames = Partial<Record<AndesResultPart, string>>;

type AndesResultClassNamesInput =
  | AndesResultClassNames
  | ((info: AndesResultStyleInfo) => AndesResultClassNames);

type AndesResultContent =
  string | TemplateRef<AndesResultTemplateContext> | null | undefined;

type AndesResultPart =
  'root' | 'icon' | 'title' | 'subtitle' | 'extra' | 'body';

type AndesResultRole = 'alert' | 'status';

type AndesResultStatus =
  | 'success'
  | 'error'
  | 'info'
  | 'warning'
  | 'processing'
  | '403'
  | '404'
  | '500';

interface AndesResultStyleInfo {
  readonly props: {
    readonly status: AndesResultStatus;
    readonly compact: boolean;
  };
}

type AndesResultStyles = Partial<Record<AndesResultPart, AndesStyleMap>>;

type AndesResultStylesInput =
  AndesResultStyles | ((info: AndesResultStyleInfo) => AndesResultStyles);

interface AndesResultTemplateContext {
  $implicit: AndesResultStatus;
  status: AndesResultStatus;
}

type AndesResultTitleLevel = 1 | 2 | 3 | 4 | 5 | 6;
```

## Tokens it reads

`--andes-color-background`, `--andes-color-danger`, `--andes-color-foreground`, `--andes-color-ghost`, `--andes-color-info`, `--andes-color-info-text`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-success`, `--andes-color-warning`, `--andes-font-family`, `--andes-font-size-2xl`, `--andes-font-size-xl`, `--andes-font-weight-semibold`, `--andes-line-height-2xl`, `--andes-line-height-xl`, `--andes-motion-duration-cycle`, `--andes-radius-md`, `--andes-result-accent`, `--andes-result-glyph-color`, `--andes-result-glyph-size`, `--andes-result-glyph-stroke`, `--andes-result-icon-size`, `--andes-result-line`, `--andes-result-soft`, `--andes-result-tint`, `--andes-size-12`, `--andes-size-14`, `--andes-size-144`, `--andes-size-18`, `--andes-size-4`, `--andes-size-6`, `--andes-size-60`, `--andes-size-8`, `--andes-space-1`, `--andes-space-3`, `--andes-text-font-size`, `--andes-text-line-height`
