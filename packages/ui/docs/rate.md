# rate

## Use it for

Giving or showing a score on a small scale of symbols, stars by default.

## Not for

- Picking a number on a wide scale: `andes-slider` or `andes-input-number`.
- A yes or no reaction: `andes-toggle`.

## Import

```ts
import { AndesRate, AndesRateCharacter } from '@andes-ng/ui';
```

## Example

```html
<andes-rate aria-label="Service rating" allowHalf [(value)]="score" />
```

## API

### `AndesRate`

Selector: `andes-rate`

A star rating: click, hover-preview and keyboard, with whole or half steps and partial fill
for read-only averages (a value of 3.7 fills 70% of the fourth star). An interactive rate
draws its value on the nearest step (whole, or half with `allowHalf`) so what is drawn is
always something the user could have picked.

The control is one `role="slider"` (0 to `count`), so assistive technology reads "3 of 5" or
a tooltip text instead of five unlabeled graphics. Arrow keys move by one (half with
`allowHalf`), Home / End jump to 0 / `count`, and a digit key sets that number. Left / Right
follow the reading direction, so they flip in right-to-left layouts, where the fill also
starts from the right.

Works with `ngModel` and reactive forms, and inside `andes-form-field`. `name` adds a hidden
input carrying the value for native form posts, and `required` makes a value of 0 an Angular
forms error (`{ required: true }`).

Styling hooks: `--andes-rate-color` (filled), `--andes-rate-empty-color`,
`--andes-rate-size`, `--andes-rate-gap`. `color` / `colors` set the filled colour and
`emptyColor` the empty one from a binding.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `number` | `0` | Two-way bindable with `[(value)]`; also works through `ngModel` / `formControl`. |
| `count` | input | `number` | `5` | Number of characters. |
| `allowHalf` | input | `boolean` | `false` | Let the pointer and the arrow keys select half characters. |
| `allowClear` | input | `boolean` | `true` | Clicking the character that already matches the value clears it to 0. |
| `readonly` | input | `boolean` | `false` | Shows the value without letting the user change it; stays focusable and readable. |
| `disabled` | input | `boolean` | `false` | — |
| `size` | input | `AndesRateSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `character` | input | `AndesRateCharacterInput \| undefined` | `undefined` | Draws something other than the star: text (an emoji, a letter), a template, or a function returning text for a position. An `<ng-template andesRateCharacter>` child works too. |
| `tooltips` | input | `readonly string[]` | `[]` | One text per character, shown in a bubble on hover/focus and used as the spoken value. |
| `color` | input | `string \| undefined` | `undefined` | The filled colour (any CSS colour); `--andes-rate-color` does the same from CSS. |
| `colors` | input | `AndesRateColors \| undefined` | `undefined` | Picks the filled colour from the highlighted value (the hover preview, else the value), so a low score can read red and a high one green. An array has one colour per character position; a function receives the value and returns a colour. Falls back to `color` when it yields nothing (also for a value of 0, where nothing is filled). |
| `emptyColor` | input | `string \| undefined` | `undefined` | The colour of the unfilled characters (any CSS colour), for surfaces where the default light grey disappears, such as a dark background. Wins over the `status` tint. |
| `status` | input | `AndesRateStatus \| undefined` | `undefined` | Validation state, like the Input: `error` tints the empty characters with the danger colour, rings the row and is announced with `aria-invalid`; `warning` does the same visually with the warning colour and announces nothing extra. |
| `name` | input | `string \| undefined` | `undefined` | Field name for a native `<form>` post: a hidden input carries the value (the real value, never the hover preview), and is left out while the rate is disabled, as with any control. |
| `required` | input | `boolean` | `false` | Marks a value of 0 as missing: an Angular forms control reports `{ required: true }`. The slider role does not allow `aria-required`, so it is exposed as `data-required` (for styling) and the label should say it is required. The hidden `name` input cannot take part in the browser's own constraint validation, so native form posts are not blocked by it. |
| `autoFocus` | input | `boolean` | `false` | Focuses the rate once, right after the first render in the browser (never on the server). Read once on purpose, like the HTML `autofocus` attribute: toggling it later does nothing. |
| `valueFormatter` | input | `((value: number, count: number) => string) \| undefined` | `undefined` | Formats the spoken value (`aria-valuetext`); defaults to the tooltip text or "3 of 5". |
| `id` | input | `string \| undefined` | `undefined` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `hoverChange` | output | `number \| undefined` | — | The value the pointer is previewing, or `undefined` when it leaves. |
| `focused` | output | `FocusEvent` | — | — |
| `blurred` | output | `FocusEvent` | — | — |

### `AndesRateCharacter`

Selector: `ng-template[andesRateCharacter]`

Replaces the default star with your own markup, drawn once per character (twice per
character internally: an empty layer and a clipped filled layer, so partial fill works).
Inherit the colour with `currentColor` and size it to `100%` of its box:

```html
<andes-rate [(value)]="score">
  <ng-template andesRateCharacter let-index>{{ index + 1 }}</ng-template>
</andes-rate>
```

## Types

```ts
interface AndesRateCharacterContext {
  /** The zero-based position of the character. */
  readonly $implicit: number;
  readonly index: number;
  /** How much of this character is filled, from 0 to 1 (0.5 for a half character). */
  readonly fill: number;
  /** Whether this character is the empty or the filled layer being drawn. */
  readonly filled: boolean;
}

type AndesRateCharacterInput =
  string | TemplateRef<AndesRateCharacterContext> | ((index: number) => string);

type AndesRateSize = AndesRateSizePreset | number | string;

type AndesRateSizePreset = 'sm' | 'md' | 'lg';
```

## Tokens it reads

`--andes-color-background`, `--andes-color-danger`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-warning`, `--andes-color-warning-hover`, `--andes-font-family`, `--andes-font-size-xl`, `--andes-font-size-xs`, `--andes-line-height-sm`, `--andes-motion-duration-fast`, `--andes-motion-ease-out`, `--andes-px-2`, `--andes-px-3`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-rate-color`, `--andes-rate-empty-color`, `--andes-rate-gap`, `--andes-rate-size`, `--andes-rate-warning-fallback`, `--andes-size-0-5`, `--andes-size-2`, `--andes-size-5`, `--andes-space-2`, `--andes-space-5`, `--andes-swatch-f59e0b`, `--andes-text-font-size`, `--andes-z-index-lifted`
