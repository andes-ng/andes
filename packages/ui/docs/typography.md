# typography

## Use it for

Text with the library styles: headings (`andes-title`), body copy (`andes-paragraph`), inline fragments (`andes-text`) and links (`andes-link`), with truncation, copying and in-place editing. The components carry no spacing of their own: the screen spaces them, for example with a flex `gap`.

An `a[andesLinkAnchor]` inside `andes-link` is the anchor the link draws, so the application's router drives it; the address then belongs to that anchor, not to `href`, `target`, `rel`, `download` or `external` on the link.

With `editable`, `validate` checks a changed draft before it is saved and may return a promise; `openOnDoubleClick` adds a double click on the text to the other triggers.

A cut text with `ellipsis.tooltip` takes the focus, and its popup is an `andes-tooltip`: Escape closes it and the pointer can move onto it.

## Not for

- An action that looks like a button: `andes-button`.
- A short status or category label: `andes-tag` or `andes-badge`.
- A form field: `andes-input` or `andes-textarea` inside `andes-form-field`.

## Import

```ts
import { AndesLink, AndesLinkAnchor, AndesParagraph, AndesText, AndesTitle } from '@andes-ng/ui';
```

## Example

```html
<andes-title [level]="2">Invoices</andes-title>
<andes-paragraph [ellipsis]="{ rows: 2 }">{{ summary }}</andes-paragraph>
<andes-text type="secondary" size="sm" copyable>F001-000123</andes-text>
<andes-text editable [(text)]="name" (save)="rename($event)"
  >Q3 report</andes-text
>
<andes-link href="https://example.com/help" external>Help</andes-link>
<andes-link><a andesLinkAnchor routerLink="/invoices">Invoices</a></andes-link>
```

## API

### `AndesLink`

Selector: `andes-link`

An anchor with the typography treatment: link colour, external-link affordance, a disabled
state, and the same truncation and copy button as `andes-text` (the label is an `andes-text`
inside, so they behave identically). An `a[andesLinkAnchor]` inside replaces the anchor it
draws, for navigation inside the application.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | input | `string \| undefined` | `undefined` | — |
| `target` | input | `string \| undefined` | `undefined` | — |
| `rel` | input | `string \| undefined` | `undefined` | — |
| `download` | input | `string \| boolean \| undefined` | `undefined` | — |
| `external` | input | `boolean` | `false` | Opens in a new tab with `noopener noreferrer` and shows an arrow glyph. An explicit `target` or `rel` still wins. |
| `externalLabel` | input | `string` | `'(opens in a new tab)'` | Announced for external links, in the user's language. |
| `disabled` | input | `boolean` | `false` | — |
| `type` | input | `AndesTypographyType \| undefined` | `undefined` | — |
| `size` | input | `AndesTypographySize` | `'md'` | — |
| `ellipsis` | input | `AndesTypographyFeature<AndesTypographyEllipsisConfig>` | `false` | — |
| `expanded` | two-way | `boolean` | `false` | — |
| `copyable` | input | `AndesTypographyFeature<AndesTypographyCopyConfig>` | `false` | — |
| `copied` | output | `string` | — | — |
| `truncated` | output | `boolean` | — | — |

Content slots: `a[andesLinkAnchor]`, `default`

### `AndesLinkAnchor`

Selector: `a[andesLinkAnchor]`

Lets an anchor of the application be the anchor of `andes-link`, so that a router drives it:
`<andes-link><a andesLinkAnchor routerLink="/invoices">Invoices</a></andes-link>`. The link
keeps its treatment (colour, type, truncation, copy button, disabled state) and the library
needs no router of its own. `href`, `target`, `rel` and `download` belong to the anchor.

### `AndesParagraph`

Selector: `andes-paragraph`

A block of body text. Takes the same options as `andes-text`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | input | `AndesTypographyType \| undefined` | `undefined` | — |
| `size` | input | `AndesTypographySize` | `'md'` | — |
| `as` | input | `AndesTypographyTag \| undefined` | `undefined` | Renders the text in another element without changing how it looks. |
| `disabled` | input | `boolean` | `false` | — |
| `strong` | input | `boolean` | `false` | — |
| `italic` | input | `boolean` | `false` | — |
| `underline` | input | `boolean` | `false` | — |
| `delete` | input | `boolean` | `false` | — |
| `mark` | input | `boolean` | `false` | — |
| `code` | input | `boolean` | `false` | — |
| `keyboard` | input | `boolean` | `false` | — |
| `text` | two-way | `string \| undefined` | `undefined` | Text to show instead of the projected content. It is also what the editor starts with and where a saved edit lands, so `[(text)]` makes the component a controlled editable value. |
| `ellipsis` | input | `AndesTypographyFeature<AndesTypographyEllipsisConfig>` | `false` | — |
| `expanded` | two-way | `boolean` | `false` | Whether a truncated text is expanded. Only meaningful with `ellipsis`. |
| `copyable` | input | `AndesTypographyFeature<AndesTypographyCopyConfig>` | `false` | — |
| `editable` | input | `AndesTypographyFeature<AndesTypographyEditConfig>` | `false` | — |
| `editing` | two-way | `boolean` | `false` | Whether the editor is open. |
| `copied` | output | `string` | — | Emits the copied text. |
| `edit` | output | `string` | — | Emits the starting text when the editor opens. |
| `editChange` | output | `string` | — | Emits the draft on every keystroke while editing. |
| `save` | output | `string` | — | Emits the saved text (Enter or leaving the field), once `validate` lets it through. |
| `editCancel` | output | `void` | — | Fires when the edit is abandoned with Escape. |
| `truncated` | output | `boolean` | — | Emits when the text starts or stops being cut off. |

Content slots: `default`

### `AndesText`

Selector: `andes-text`

Inline text with colour types, modifiers, truncation, a copy button and click-to-edit.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `type` | input | `AndesTypographyType \| undefined` | `undefined` | — |
| `size` | input | `AndesTypographySize` | `'md'` | — |
| `as` | input | `AndesTypographyTag \| undefined` | `undefined` | Renders the text in another element without changing how it looks. |
| `disabled` | input | `boolean` | `false` | — |
| `strong` | input | `boolean` | `false` | — |
| `italic` | input | `boolean` | `false` | — |
| `underline` | input | `boolean` | `false` | — |
| `delete` | input | `boolean` | `false` | — |
| `mark` | input | `boolean` | `false` | — |
| `code` | input | `boolean` | `false` | — |
| `keyboard` | input | `boolean` | `false` | — |
| `text` | two-way | `string \| undefined` | `undefined` | Text to show instead of the projected content. It is also what the editor starts with and where a saved edit lands, so `[(text)]` makes the component a controlled editable value. |
| `ellipsis` | input | `AndesTypographyFeature<AndesTypographyEllipsisConfig>` | `false` | — |
| `expanded` | two-way | `boolean` | `false` | Whether a truncated text is expanded. Only meaningful with `ellipsis`. |
| `copyable` | input | `AndesTypographyFeature<AndesTypographyCopyConfig>` | `false` | — |
| `editable` | input | `AndesTypographyFeature<AndesTypographyEditConfig>` | `false` | — |
| `editing` | two-way | `boolean` | `false` | Whether the editor is open. |
| `copied` | output | `string` | — | Emits the copied text. |
| `edit` | output | `string` | — | Emits the starting text when the editor opens. |
| `editChange` | output | `string` | — | Emits the draft on every keystroke while editing. |
| `save` | output | `string` | — | Emits the saved text (Enter or leaving the field), once `validate` lets it through. |
| `editCancel` | output | `void` | — | Fires when the edit is abandoned with Escape. |
| `truncated` | output | `boolean` | — | Emits when the text starts or stops being cut off. |

Content slots: `default`

### `AndesTitle`

Selector: `andes-title`

A heading. `level` picks the look from the type scale (24, 20, 18, 16 and 14px, all weight
600) and, unless `as` says otherwise, the element: level 2 renders an `h2`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `level` | input | `AndesTitleLevel` | `1` | — |
| `type` | input | `AndesTypographyType \| undefined` | `undefined` | — |
| `size` | input | `AndesTypographySize` | `'md'` | — |
| `as` | input | `AndesTypographyTag \| undefined` | `undefined` | Renders the text in another element without changing how it looks. |
| `disabled` | input | `boolean` | `false` | — |
| `strong` | input | `boolean` | `false` | — |
| `italic` | input | `boolean` | `false` | — |
| `underline` | input | `boolean` | `false` | — |
| `delete` | input | `boolean` | `false` | — |
| `mark` | input | `boolean` | `false` | — |
| `code` | input | `boolean` | `false` | — |
| `keyboard` | input | `boolean` | `false` | — |
| `text` | two-way | `string \| undefined` | `undefined` | Text to show instead of the projected content. It is also what the editor starts with and where a saved edit lands, so `[(text)]` makes the component a controlled editable value. |
| `ellipsis` | input | `AndesTypographyFeature<AndesTypographyEllipsisConfig>` | `false` | — |
| `expanded` | two-way | `boolean` | `false` | Whether a truncated text is expanded. Only meaningful with `ellipsis`. |
| `copyable` | input | `AndesTypographyFeature<AndesTypographyCopyConfig>` | `false` | — |
| `editable` | input | `AndesTypographyFeature<AndesTypographyEditConfig>` | `false` | — |
| `editing` | two-way | `boolean` | `false` | Whether the editor is open. |
| `copied` | output | `string` | — | Emits the copied text. |
| `edit` | output | `string` | — | Emits the starting text when the editor opens. |
| `editChange` | output | `string` | — | Emits the draft on every keystroke while editing. |
| `save` | output | `string` | — | Emits the saved text (Enter or leaving the field), once `validate` lets it through. |
| `editCancel` | output | `void` | — | Fires when the edit is abandoned with Escape. |
| `truncated` | output | `boolean` | — | Emits when the text starts or stops being cut off. |

Content slots: `default`

## Types

```ts
type AndesTitleLevel = 1 | 2 | 3 | 4 | 5;

interface AndesTypographyAutoSize {
  minRows?: number;
  maxRows?: number;
}

interface AndesTypographyCopyConfig {
  /** What lands on the clipboard. Defaults to the visible text. */
  text?: string;
  /** Accessible name of the button, and its tooltip before copying. */
  label?: string;
  /** Tooltip and live-region announcement after copying. */
  copiedLabel?: string;
  /** Set to `false` to drop the native tooltip on the button. */
  tooltip?: boolean;
}

interface AndesTypographyEditConfig {
  /** Text the editor starts with. Defaults to the visible text. */
  text?: string;
  maxLength?: number;
  /** Grows the field with its content. On by default; `false` keeps a fixed height. */
  autoSize?: boolean | AndesTypographyAutoSize;
  /**
   * `icon` (default) shows a pencil button, `text` makes the text itself the trigger (it is
   * focusable and opens on Enter or click), `both` does both.
   */
  triggerType?: 'icon' | 'text' | 'both';
  /**
   * Also opens the editor on a double click on the text, beside whatever `triggerType` sets.
   * Off by default: a double click is how a word is selected.
   */
  openOnDoubleClick?: boolean;
  /** Accessible name of the pencil button. */
  label?: string;
  /** Accessible name of the field while editing. */
  fieldLabel?: string;
  /**
   * Asked about a changed draft on Enter or on leaving the field. Nothing is saved while it
   * refuses or has not answered; Escape still cancels.
   */
  validate?: AndesTypographyEditValidator;
  /** Shown and announced while `validate` has not answered. */
  validatingLabel?: string;
  /** The reason shown when `validate` throws or rejects. */
  validationFailedLabel?: string;
}

type AndesTypographyEditValidator = (
  value: string,
) => string | null | undefined | PromiseLike<string | null | undefined>;

interface AndesTypographyEllipsisConfig {
  /** Visible lines before the text is cut. `1` (the default) is a single line. */
  rows?: number;
  /** Adds a "more" / "less" toggle while the text is cut (or expanded). */
  expandable?: boolean;
  /**
   * Shows the full text in a small popup on hover and focus, but only while the text is
   * actually cut. A string replaces the text the popup shows.
   */
  tooltip?: boolean | string;
  expandText?: string;
  collapseText?: string;
}

type AndesTypographySize = 'md' | 'sm';

type AndesTypographyTag =
  'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'div' | 'span';

type AndesTypographyType =
  'secondary' | 'success' | 'warning' | 'danger' | 'disabled';
```

## Tokens it reads

`--andes-color-accent`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-hover`, `--andes-color-primary-text`, `--andes-color-success`, `--andes-color-success-text`, `--andes-color-warning`, `--andes-color-warning-text`, `--andes-em-0-125`, `--andes-em-0-875`, `--andes-font-family`, `--andes-font-family-mono`, `--andes-font-size-2xl`, `--andes-font-size-lg`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xl`, `--andes-font-size-xs`, `--andes-font-weight-regular`, `--andes-font-weight-semibold`, `--andes-line-height-2xl`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-line-height-xl`, `--andes-motion-duration-mid`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-2`, `--andes-size-2-75`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-5-5`, `--andes-text-line-height`, `--andes-typography-rows`
