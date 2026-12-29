# empty

## Use it for

Saying that a place has nothing to show (no records, no results), with an illustration, a message and an optional action.

## Not for

- Content that is still loading: `andes-skeleton`.
- An error or a warning about content that is there: `andes-alert`.

## Import

```ts
import { AndesEmpty, AndesEmptyProvider } from '@andes-ng/ui';
```

## Example

```html
<andes-empty preset="search" description="No invoices match your filters">
  <andes-button variant="outline" (click)="clearFilters()">
    Clear filters
  </andes-button>
</andes-empty>
```

## API

### `AndesEmpty`

Selector: `andes-empty`

The state for "there is nothing to show": a picture, a short message and optional actions.

- `image`: the built-in `default` / `simple` illustration (drawn inline, so it follows the
  light and dark theme tokens), an image URL, or a template. `false` hides it.
- `heading`: an optional title line above the message (text or a template).
- `description`: text or a template; `false` hides it.
- Projected content is the footer (buttons, links) below the message.
- `preset` picks illustration, size and message for a place - `select`, `table`, `list`,
  `search` - and every explicit input still wins over it. Drop `<andes-empty preset="table" />`
  inside a `<td colspan>` or a list's empty slot.
- `announce` makes it a polite live region (`role="status"`), for states that appear after a
  search or a filter; leave it off for empty states that are simply there on load.
- `classNames` and `styles` reach each part (`root`, `image`, `heading`, `description`,
  `footer`) as objects or as functions of the resolved state.
- `provideAndesEmpty()` / `[andesEmptyProvider]` set the image, message, texts and part
  styling of every empty state below them; an input still wins over it.

Sizes: the picture is 100px tall (40px for the `simple` illustration, 35px
when `small`), with an 8px gap above the message and a 16px one above the footer.

Styling hooks: `--andes-empty-image-size` (the picture's height), `--andes-empty-margin`,
`--andes-empty-padding`, `--andes-empty-color`, `--andes-empty-stroke`. `imageStyle` applies
inline styles to the picture box for one-off tweaks.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `preset` | input | `AndesEmptyPreset` | `'default'` | Illustration, size and message defaults for a common place; explicit inputs override it. |
| `image` | input | `AndesEmptyImage \| undefined` | `undefined` | — |
| `imageAlt` | input | `string` | `''` | Accessible text for a custom image URL; the built-in illustrations are decorative. |
| `imageStyle` | input | `Readonly<Record<string, string>> \| null` | `null` | Inline styles for the picture box, e.g. `{ '--andes-empty-image-size': '120px' }`. The `image` entry of `styles` is applied after it. |
| `heading` | input | `AndesEmptyHeading \| undefined` | `undefined` | A title line above the message; `false` / `null` / unset shows none. |
| `description` | input | `AndesEmptyDescription \| undefined` | `undefined` | — |
| `size` | input | `AndesEmptySize \| undefined` | `undefined` | — |
| `announce` | input | `boolean` | `false` | Announce the state to screen readers when it appears (`role="status"`). |
| `classNames` | input | `AndesEmptyClassNamesInput \| undefined` | `undefined` | Classes for each part (`root`, `image`, `heading`, `description`, `footer`), as an object or a function of `{ props }`. They add to the classes the parts already have and to the `classNames` of a provider; style properties the component sets itself are best changed through its hooks or `styles`, which are never outranked. |
| `styles` | input | `AndesEmptyStylesInput \| undefined` | `undefined` | Inline styles for each part, as an object or a function of `{ props }`. They are merged over the `styles` of a provider. |

Content slots: `default`

### `AndesEmptyProvider`

Selector: `[andesEmptyProvider]`

The provider for a part of a template: every empty state inside the element - and the
"no data" areas of the components inside it - reads `andesEmptyProvider`. A nested
provider replaces the outer one field by field.

```html
<section [andesEmptyProvider]="{ image: 'simple', description: 'Data Not Found' }">
  <andes-select [options]="[]" />
</section>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesEmptyProvider` | input | `AndesEmptyConfig` | `required` | — |

## Types

```ts
type AndesEmptyClassNames = Partial<Record<AndesEmptyPart, string>>;

type AndesEmptyClassNamesInput =
  AndesEmptyClassNames | ((info: AndesEmptyStyleInfo) => AndesEmptyClassNames);

interface AndesEmptyConfig {
  /** Default picture: `'default'`, `'simple'`, a URL, a template, or `false` for none. */
  readonly image?: AndesEmptyImage;
  /** Default message, whatever the preset. Wins over `texts`. */
  readonly description?: AndesEmptyDescription;
  /** The message of each preset, e.g. {@link ANDES_EMPTY_TEXTS_ES} for another language. */
  readonly texts?: Partial<AndesEmptyTexts>;
  /** Classes for the parts of every empty state; see `AndesEmpty.classNames`. */
  readonly classNames?: AndesEmptyClassNamesInput;
  /** Inline styles for the parts of every empty state; see `AndesEmpty.styles`. */
  readonly styles?: AndesEmptyStylesInput;
}

type AndesEmptyDescription =
  string | TemplateRef<unknown> | false | null;

type AndesEmptyHeading = string | TemplateRef<unknown> | false | null;

type AndesEmptyIllustration = 'default' | 'simple';

type AndesEmptyImage =
  AndesEmptyIllustration | string | TemplateRef<unknown> | false | null;

type AndesEmptyPart =
  'root' | 'image' | 'heading' | 'description' | 'footer';

type AndesEmptyPartStyle = Readonly<
  Record<string, string | number | null | undefined>
>;

type AndesEmptyPreset =
  'default' | 'select' | 'table' | 'list' | 'search';

type AndesEmptySize = 'default' | 'small';

interface AndesEmptyStyleInfo {
  readonly props: {
    readonly preset: AndesEmptyPreset;
    readonly image: AndesEmptyImage;
    readonly heading: AndesEmptyHeading;
    readonly description: AndesEmptyDescription;
    readonly size: AndesEmptySize;
  };
}

type AndesEmptyStyles = Partial<
  Record<AndesEmptyPart, AndesEmptyPartStyle>
>;

type AndesEmptyStylesInput =
  AndesEmptyStyles | ((info: AndesEmptyStyleInfo) => AndesEmptyStyles);

type AndesEmptyTexts = Readonly<Record<AndesEmptyPreset, string>>;
```

## Also exported

- `ANDES_EMPTY_CONFIG`: Where an empty state finds its shared defaults: the nearest {@link provideAndesEmpty} or `[andesEmptyProvider]` above it.
- `ANDES_EMPTY_TEXTS_EN`: The built-in English messages.
- `ANDES_EMPTY_TEXTS_ES`: Spanish messages, ready for `provideAndesEmpty({ texts: ANDES_EMPTY_TEXTS_ES })`.
- `provideAndesEmpty(config: AndesEmptyConfig): Provider[]`: Sets the defaults of every empty state in an injector subtree - the application (`bootstrapApplication`'s `providers`), a route, or one component's `providers`.

## Tokens it reads

`--andes-color-background`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-empty-color`, `--andes-empty-image-size`, `--andes-empty-margin`, `--andes-empty-padding`, `--andes-empty-stroke`, `--andes-empty-tone-detail`, `--andes-empty-tone-lip`, `--andes-empty-tone-shadow`, `--andes-empty-tone-sheet`, `--andes-empty-tone-tray`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-weight-semibold`, `--andes-line-height-md`, `--andes-size-10`, `--andes-size-16`, `--andes-size-25`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-4`, `--andes-text-font-size`, `--andes-text-line-height`
