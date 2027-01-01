# mentions

## Use it for

Longer text where typing a trigger character such as `@` suggests people or topics to insert: comments and messages.

## Not for

- A field whose whole value is one of the suggestions: `andes-combobox`.
- Multiline text with no suggestions: `andes-textarea`.

## Import

```ts
import { AndesMentions } from '@andes-ng/ui';
```

## Example

```html
<andes-mentions
  aria-label="Comment"
  [(value)]="comment"
  [options]="teammates"
  placeholder="Type @ to mention someone"
/>
```

## API

### `AndesMentions`

Selector: `andes-mentions`

A text field that suggests values while you type after a trigger character.

```html
<andes-mentions
  [(value)]="comment"
  [options]="[{ value: 'ana', label: 'Ana Torres' }, { value: 'luis', label: 'Luis Rojas' }]"
  placeholder="Write a comment, type @ to mention someone"
/>
```

Typing the trigger (`prefix`, `@` by default; an array such as `['@', '#']` adds more) at
the start of the text or after whitespace opens a list at the caret. The text after it
filters the options live (`filterOption`), and picking one replaces the trigger and what was
typed with the trigger, the option's `value` and `split`. Arrow keys move through the list,
Enter or Tab pick, Escape closes it, and focus never leaves the field: the list is announced
with `aria-activedescendant`, as the WAI-ARIA combobox pattern prescribes.

For server-side filtering, turn the local filter off (`[filterOption]="false"`), listen to
`searched`, fetch, and feed the results back through `options` with `loading` while waiting.

The value is the plain text, mentions included, so it works with template-driven and
reactive forms and inside `andes-form-field` like the textarea does.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `value` | two-way | `string` | `''` | The text, mentions included. Two-way bindable. |
| `prefix` | input | `readonly string[]` | `['@']` | The trigger character, or several. Default `'@'`. |
| `split` | input | `string` | `' '` | Inserted after a picked option. Default one space; `''` inserts nothing. |
| `options` | input | `AndesMentionsOptions` | `[]` | The suggestions: one list, or a list per trigger (`{ '@': people, '#': tags }`). They are filtered by `filterOption` unless that is turned off. |
| `filterOption` | input | `false \| AndesMentionFilter \| null \| undefined` | `undefined` | How options are matched against the typed text. The default is a case-insensitive "contains" on label and value; a function replaces it; `false` shows every option as given, for lists the server already filtered. |
| `validateSearch` | input | `AndesMentionValidateSearch \| null \| undefined` | `undefined` | Decides whether the text after a trigger is still a search; when it is not, the suggestions close. The default ends the search at the first `split` and at a line break. |
| `loading` | input | `boolean` | `false` | Show a loading row instead of the options, while a server search is under way. |
| `loadingText` | input | `string` | `'Loading…'` | Text of the loading row. |
| `notFoundContent` | input | `string \| TemplateRef<unknown> \| null` | `'No matches found'` | What the list shows when nothing matches: text, a template, or `null` for no list. |
| `optionTemplate` | input | `TemplateRef<AndesMentionsOptionContext> \| null \| undefined` | `undefined` | Custom markup for an option. Receives the option, the typed text and the trigger. |
| `placement` | input | `AndesMentionsPlacement` | `'bottom'` | Which side of the caret the suggestions prefer. Default `'bottom'`. |
| `popupTemplate` | input | `TemplateRef<AndesMentionsPopupContext> \| null \| undefined` | `undefined` | Wraps the list's body with extra content: a header, a footer action, a hint. The template receives the default body as `$implicit`. While set, the list stays open even when nothing matches and `notFoundContent` is `null`, so the extra content stays reachable. Pressing inside it keeps the caret in the field. |
| `panelClass` | input | `string \| readonly string[] \| null` | `null` | Extra classes on the suggestion list. |
| `announceCount` | input | `(count: number) => string` | `(count) => count === 1 ? '1 suggestion available' : `${count} suggestions available`` | What assistive tech hears when the list opens or its length changes. |
| `type` | input | `AndesMentionsType` | `'textarea'` | A multi-line field (default) or a single-line one. |
| `size` | input | `AndesMentionsSize` | `'md'` | — |
| `variant` | input | `AndesMentionsVariant` | `'outlined'` | — |
| `status` | input | `AndesMentionsStatus \| undefined` | `undefined` | — |
| `disabled` | input | `boolean` | `false` | — |
| `readonly` | input | `boolean` | `false` | — |
| `required` | input | `boolean` | `false` | — |
| `placeholder` | input | `string \| undefined` | `undefined` | — |
| `id` | input | `string \| undefined` | `undefined` | — |
| `name` | input | `string \| undefined` | `undefined` | — |
| `rows` | input | `number` | `3` | Visible lines of a `textarea`. Default `3`. |
| `autoSize` | input | `boolean \| AndesMentionsAutoSize` | `false` | Grow with the text, between `minRows` (default `rows`) and `maxRows`. |
| `resize` | input | `AndesMentionsResize` | `'none'` | Whether the user can drag the field's corner to resize it. Off by default. |
| `maxLength` | input | `number \| undefined` | `undefined` | — |
| `showCount` | input | `boolean` | `false` | Show a `length/maxLength` counter under the field. |
| `allowClear` | input | `boolean` | `false` | Show a button that empties the field while it holds text. |
| `clearIcon` | input | `TemplateRef<unknown> \| undefined` | `undefined` | Replaces the clear button's default round "x". |
| `clearLabel` | input | `string` | `'Clear'` | The clear button's accessible name - translate it with the rest of the form. |
| `autoFocus` | input | `boolean` | `false` | Focus the field when it first renders. |
| `aria-label` | input | `string \| undefined` | `undefined` | — |
| `aria-labelledby` | input | `string \| undefined` | `undefined` | — |
| `aria-describedby` | input | `string \| undefined` | `undefined` | — |
| `aria-invalid` | input | `boolean` | `false` | — |
| `searched` | output | `AndesMentionsSearchEvent` | — | The text after a trigger changed (and once, with `''`, as the trigger is typed). |
| `optionSelected` | output | `AndesMentionsSelectEvent` | — | A suggestion was picked. |
| `openChanged` | output | `boolean` | — | The suggestions opened or closed. |
| `popupScroll` | output | `Event` | — | The suggestion list scrolled (load more rows when it nears the end). |
| `cleared` | output | `void` | — | The clear button emptied the field. |
| `resized` | output | `AndesMentionsResizeEvent` | — | The field's rendered box changed size: a drag of its corner, or `autoSize` growing. |
| `focused` | output | `FocusEvent` | — | — |
| `blurred` | output | `FocusEvent` | — | — |

## Types

```ts
type AndesMentionFilter = (
  query: string,
  option: AndesMentionOption,
) => boolean;

interface AndesMentionOption {
  /** Inserted into the text after the trigger, and what the default filter matches. */
  readonly value: string;
  /** What the list shows. Defaults to `value`. */
  readonly label?: string;
  /** A disabled option is shown but cannot be picked, and navigation skips it. */
  readonly disabled?: boolean;
  /** Stable identity for the list, when two options share a `value`. */
  readonly key?: string | number;
  /** Anything a custom option template wants to render (an avatar URL, a role). */
  readonly data?: unknown;
  /** Extra class or classes on this option's row in the list. */
  readonly class?: string | readonly string[];
}

interface AndesMentionSearchInfo {
  readonly prefix: string;
  readonly split: string;
}

type AndesMentionValidateSearch = (
  query: string,
  info: AndesMentionSearchInfo,
) => boolean;

interface AndesMentionsAutoSize {
  minRows?: number;
  maxRows?: number;
}

interface AndesMentionsOptionContext {
  $implicit: AndesMentionOption;
  query: string;
  prefix: string;
}

type AndesMentionsOptions =
  | readonly AndesMentionOption[]
  | Readonly<Record<string, readonly AndesMentionOption[]>>;

type AndesMentionsPlacement = 'top' | 'bottom';

interface AndesMentionsPopupContext {
  /**
   * The list's default body: the options, the loading row or the empty state. Render it
   * with `*ngTemplateOutlet` wherever it belongs among the extra content.
   */
  $implicit: TemplateRef<void>;
  /** What was typed after the trigger. */
  query: string;
  /** The trigger it follows. */
  prefix: string;
}

type AndesMentionsResize = 'none' | 'vertical' | 'horizontal' | 'both';

interface AndesMentionsResizeEvent {
  width: number;
  height: number;
}

interface AndesMentionsSearchEvent {
  /** What was typed after the trigger (empty right after it). */
  query: string;
  /** The trigger it follows. */
  prefix: string;
}

interface AndesMentionsSelectEvent {
  option: AndesMentionOption;
  prefix: string;
}

type AndesMentionsSize = 'sm' | 'md' | 'lg';

type AndesMentionsStatus = 'error' | 'warning';

type AndesMentionsType = 'textarea' | 'input';

type AndesMentionsVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';
```

## Also exported

- `andesMentionsDefaultFilter(query: string, option: AndesMentionOption): boolean`: The default {@link AndesMentionFilter}: a case-insensitive "contains" on label and value.
- `andesMentionsDefaultValidateSearch(query: string, info: AndesMentionSearchInfo): boolean`: The default {@link AndesMentionValidateSearch}.
- `andesMentionsFindContext(text: string, caret: number, prefixes: readonly string[], info: { split: string; }, validate?: AndesMentionValidateSearch): AndesMentionContext | null`: Finds the mention being typed at the caret, if any.
- `andesMentionsGetMentions(text: string | null | undefined, config?: { prefix?: string | readonly string[] | undefined; split?: string | undefined; }): AndesMentionEntry[]`: Lists the mentions in `text`, in order: every trigger at the start of the text or after whitespace, followed by at least one character. A mention runs up to the first `split` (or line break), or up to the next whitespace when `split` is empty. The same rule that opens the suggestions, so what the field wrote is read back unchanged.
- `andesMentionsInsert(text: string, context: AndesMentionContext, option: AndesMentionOption, split: string): AndesMentionInsertion`: Builds the result of picking `option` for `context`: the trigger, the option's value and `split`. A `split` that already follows the caret is reused instead of doubled, so picking in the middle of "hello @an| world" leaves a single space.

## Tokens it reads

`--andes-color-accent-foreground`, `--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-warning`, `--andes-color-warning-active`, `--andes-color-warning-hover`, `--andes-color-warning-text`, `--andes-control-font-size-lg`, `--andes-control-font-size-md`, `--andes-control-font-size-sm`, `--andes-control-height-md`, `--andes-control-padding-x-lg`, `--andes-control-padding-x-md`, `--andes-control-padding-x-sm`, `--andes-control-radius-lg`, `--andes-control-radius-md`, `--andes-control-radius-sm`, `--andes-duration-base`, `--andes-em-1`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-line-height-sm`, `--andes-mentions-accent-foreground-fallback`, `--andes-mentions-accent-hover-fallback`, `--andes-mentions-border-fallback`, `--andes-mentions-muted-foreground-fallback`, `--andes-mentions-popover-fallback`, `--andes-mentions-popover-foreground-fallback`, `--andes-mentions-shadow-md-fallback`, `--andes-motion-duration-1500ms`, `--andes-motion-duration-cycle`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-full`, `--andes-radius-sm`, `--andes-shadow-md`, `--andes-shadow-raised`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-1-75`, `--andes-size-4`, `--andes-size-40`, `--andes-size-5-5`, `--andes-size-6`, `--andes-size-64`, `--andes-size-80`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-swatch-0f172a`, `--andes-swatch-64748b`, `--andes-swatch-e2e8f0`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-text-font-size`, `--andes-text-line-height`
