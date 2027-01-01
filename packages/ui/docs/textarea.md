# textarea

## Use it for

Free text that can run over several lines, such as a comment or a description, with optional character count and automatic height.

## Not for

- A single line value: `andes-input`.
- Text where people are tagged with a trigger character: `andes-mentions`.

## Import

```ts
import { AndesTextarea } from '@andes-ng/ui';
```

## Example

```html
<andes-textarea
  aria-label="Comment"
  [(value)]="comment"
  [maxLength]="200"
  showCount
/>
```

## API

### `AndesTextarea`

Selector: `andes-textarea`

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `string` | `''` | — |
| `size` | input | `AndesTextareaSize \| undefined` | `undefined` | `md` unless set, or the enclosing `andesForm`'s `size`. |
| `variant` | input | `AndesTextareaVariant \| undefined` | `undefined` | `outlined` unless set, or the enclosing `andesForm`'s `variant`. |
| `status` | input | `AndesTextareaStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `readonly` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `clearable` | input | `boolean` | `false` | — |
| `placeholder` | input | `string \| undefined` | `undefined` | — |
| `id` | input | `string \| undefined` | `undefined` | — |
| `name` | input | `string \| undefined` | `undefined` | — |
| `rows` | input | `number` | `3` | — |
| `maxLength` | input | `number \| undefined` | `undefined` | — |
| `showCount` | input | `boolean` | `false` | — |
| `countFormatter` | input | `AndesTextareaCountFormatter \| undefined` | `undefined` | — |
| `countTemplate` | input | `TemplateRef<AndesTextareaCountContext> \| undefined` | `undefined` | Custom counter markup, rendered instead of the text from `countFormatter` (which it takes precedence over). Receives the count info as the implicit context. |
| `countMax` | input | `number \| undefined` | `undefined` | A soft limit: the counter shows it and the field is flagged invalid once the value goes past it, but - unlike `maxLength` - typing is never blocked. Takes precedence over `maxLength` as the counter's limit. |
| `countStrategy` | input | `AndesTextareaCountStrategy \| undefined` | `undefined` | How the counter measures the value; defaults to UTF-16 length (`value.length`). |
| `countExceedFormatter` | input | `AndesTextareaExceedFormatter \| undefined` | `undefined` | Called when typing or pasting takes the value past the limit (`countMax`, else `maxLength`), to trim it back. Not applied mid-IME composition, nor to values written programmatically - those are shown as exceeded instead. |
| `clearIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the default × glyph inside the clear button. |
| `clearLabel` | input | `string` | `'Clear'` | The clear button's accessible name - translate it with the rest of the form. |
| `resize` | input | `AndesTextareaResize` | `'vertical'` | — |
| `autoSize` | input | `boolean \| AndesTextareaAutoSize` | `false` | — |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `pressEnter` | output | `KeyboardEvent` | — | Fires on Enter (with or without modifiers) - but not for the Enter that confirms an IME composition, which only commits the composed text. The newline is still inserted. |
| `cleared` | output | `void` | — | — |
| `focused` | output | `FocusEvent` | — | The textarea took focus (the same `FocusEvent` it received). |
| `blurred` | output | `FocusEvent` | — | The textarea lost focus (the same `FocusEvent` it received). |
| `resized` | output | `AndesTextareaResizeEvent` | — | Fires when the textarea's rendered box changes size (manual drag or `autoSize`). |

## Types

```ts
interface AndesTextareaAutoSize {
  minRows?: number;
  maxRows?: number;
}

interface AndesTextareaCountContext {
  $implicit: AndesTextareaCountInfo;
}

type AndesTextareaCountFormatter = (
  info: AndesTextareaCountInfo,
) => string;

interface AndesTextareaCountInfo {
  value: string;
  /** Length as measured by `countStrategy` (UTF-16 code units by default). */
  count: number;
  /** The limit the count is measured against: `countMax`, else `maxLength`. */
  maxLength: number | undefined;
}

type AndesTextareaCountStrategy = (value: string) => number;

type AndesTextareaExceedFormatter = (
  value: string,
  config: { max: number },
) => string;

type AndesTextareaResize = 'none' | 'vertical' | 'horizontal' | 'both';

interface AndesTextareaResizeEvent {
  width: number;
  height: number;
}

type AndesTextareaSize = 'sm' | 'md' | 'lg';

type AndesTextareaStatus = 'error' | 'warning';

type AndesTextareaVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';
```

## Tokens it reads

`--andes-color-background`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-warning`, `--andes-color-warning-active`, `--andes-color-warning-hover`, `--andes-color-warning-text`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-padding-x-lg`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-duration-base`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-mid`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-size-1-75`, `--andes-size-5-5`, `--andes-size-6`, `--andes-space-1`, `--andes-space-2`, `--andes-text-line-height`
