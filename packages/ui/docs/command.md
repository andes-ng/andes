# command

## Use it for

A searchable list of actions or destinations driven from the keyboard. `andes-command-dialog` opens it as a palette with a hotkey.

## Not for

- Picking a value for a form field: `andes-combobox` or `andes-select`.
- A short list of actions on a button: `andes-dropdown-menu`.

## Import

```ts
import { AndesCommand, AndesCommandDialog } from '@andes-ng/ui';
```

## Example

```html
<andes-command
  [items]="commands"
  label="Commands"
  placeholder="Search a command"
  (itemSelected)="run($event.item)"
/>

<andes-command-dialog
  [(open)]="paletteOpen"
  [items]="commands"
  hotkey="mod+k"
  recentKey="app.commands"
  showHints
/>
```

## API

### `AndesCommand`

Selector: `andes-command`

A searchable list of commands: a search box over items grouped under headings, filtered and
ranked as you type, with keyboard navigation that keeps focus in the search box.

```html
<andes-command [items]="items" (itemSelected)="run($event.item)" />
```

`items` is a list of entries: items (`value`, `label`, `keywords`, `icon`, `shortcut`,
`disabled`), groups (`heading` and `items`) and separators. Typing filters them with a fuzzy
match (every word of the query has to match, accents and case are ignored, "gh" finds "GitHub
Home"), ranks the best first and highlights what matched. Set `shouldFilter` to `false` when
the server filters: the list is shown as given while `search` still reports what was typed.

An item with `children` opens a nested page; `pages` is the stack of the items opened so far.
Backspace in an empty search box (or Escape) goes back one page.

## Keyboard

Focus stays in the search box. `ArrowDown`/`ArrowUp` move through the items (wrapping,
unless `loop` is off, and skipping disabled ones), `Home`/`End` or `Meta+ArrowUp`/`Down` jump
to the ends, `Enter` selects. The list is announced as a combobox with
`aria-activedescendant` pointing at the active row.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | input | `readonly AndesCommandEntry[]` | `[]` | The entries of the root page: items, groups and separators. |
| `pages` | two-way | `readonly AndesCommandItem<unknown>[]` | `[]` | The nested pages that are open, outermost first (each is the item that opened it). Two-way bindable: set it to open a page from code, or clear it to go back to the root. |
| `search` | two-way | `string` | `''` | What is typed in the search box. Two-way bindable. |
| `value` | two-way | `string \| null` | `null` | The `value` of the active item. Two-way bindable. |
| `shouldFilter` | input | `boolean` | `true` | Filter and rank by the search. Turn it off when the list is already filtered (server-side): it is shown as given, in the order given. |
| `filter` | input | `AndesCommandFilter \| null \| undefined` | `undefined` | Replaces the built-in scoring: return `0` to hide an item, or a score to rank it (higher first). Matches in the label are still highlighted. |
| `loop` | input | `boolean` | `true` | Wrap from the last item to the first and back. Default `true`. |
| `loading` | input | `boolean` | `false` | Show a loading row (and mark the list busy) while results are on their way. |
| `highlight` | input | `boolean` | `true` | Highlight the part of each label the search matched. Default `true`. |
| `vimBindings` | input | `boolean` | `false` | Also move with Ctrl+N / Ctrl+J (next) and Ctrl+P / Ctrl+K (previous). |
| `autoFocus` | input | `boolean` | `true` | Focus the search box when the command first renders. Default `true`. |
| `itemShortcuts` | input | `boolean` | `true` | Run an item when its `shortcut` is pressed. A combination with `Mod`, `Ctrl`, `Meta` or `Alt` runs from anywhere on the page; a sequence (`'G D'`) only runs in the dialog while it is closed and nothing is being typed. Default `true`. |
| `showHints` | input | `boolean` | `false` | Show the keys that move, select and leave under the list. |
| `hintLabels` | input | `AndesCommandHintLabels` | `{}` | Other words for the key hints. |
| `errorText` | input | `string \| null` | `null` | Set it when a search failed: it is shown and announced in place of the list, and cleared by setting it to `null`. While `loading` the loading row shows instead. |
| `searchDebounce` | input | `number` | `300` | How long typing has to pause before `searchSettled`, in milliseconds. |
| `recentKey` | input | `string \| null` | `null` | Set it to list the items picked lately above the others while the search is empty. It is the key they are kept under in the browser's local storage, so give each palette its own. |
| `maxRecent` | input | `number` | `5` | How many recent items are kept. |
| `recentHeading` | input | `string` | `'Recent'` | The heading of the recent items. |
| `placeholder` | input | `string` | `'Type a command or search…'` | — |
| `emptyText` | input | `string` | `'No results found.'` | — |
| `loadingText` | input | `string` | `'Loading…'` | — |
| `label` | input | `string` | `'Command menu'` | The accessible name of the search box and the list. |
| `backLabel` | input | `string` | `'Back'` | The accessible name of the button that leaves a nested page. |
| `resultsLabel` | input | `(count: number) => string` | `(count) => count === 1 ? '1 result' : `${count} results`` | What assistive tech hears as the results change. |
| `itemTemplate` | input | `TemplateRef<AndesCommandItemContext> \| null \| undefined` | `undefined` | Custom markup for the content of a row. |
| `itemSelected` | output | `AndesCommandSelectEvent<unknown>` | — | An item was selected (an item that opens a page is not "selected", the page opens). |
| `searchSettled` | output | `string` | — | The search after typing paused: what to send to a server. |

### `AndesCommandDialog`

Selector: `andes-command-dialog`

A command palette in a modal dialog: `andes-command` over a scrim, opened from anywhere with
a keyboard shortcut.

```html
<andes-command-dialog [(open)]="open" [items]="items" (itemSelected)="run($event.item)" />
```

`Mod+K` (Command+K on Apple platforms, Ctrl+K elsewhere) toggles it by default; `hotkey`
takes another shortcut (`'ctrl+shift+p'`) or `null` for none. Focus is trapped inside while it
is open and returns to where it was on close; the page behind is inert. It closes on Escape
(which first leaves a nested page, if one is open), on a click on the scrim, and after an
item is selected unless `closeOnSelect` is off. The search, the nested pages and the active
item are reset when it closes.

It takes the same inputs as `andes-command` and passes them through.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `open` | two-way | `boolean` | `false` | Whether the dialog is open. Two-way bindable. |
| `hotkey` | input | `string \| null` | `'mod+k'` | The shortcut that toggles it from anywhere on the page: `'mod+k'` by default, `'ctrl+k'`, `'alt+shift+p'`, ... or `null` for none. |
| `closeOnSelect` | input | `boolean` | `true` | Close after an item is selected. An item that opens a nested page never closes it. |
| `resetOnClose` | input | `boolean` | `true` | Clear the search, the nested pages and the active item when it closes. Default `true`. |
| `width` | input | `string \| number` | `'32rem'` | Width of the dialog: px as a number, or any CSS length. Default `32rem`. |
| `panelClass` | input | `string \| readonly string[] \| null` | `null` | Extra classes on the dialog surface. |
| `items` | input | `readonly AndesCommandEntry[]` | `[]` | — |
| `pages` | two-way | `readonly AndesCommandItem<unknown>[]` | `[]` | — |
| `search` | two-way | `string` | `''` | — |
| `value` | two-way | `string \| null` | `null` | — |
| `shouldFilter` | input | `boolean` | `true` | — |
| `filter` | input | `AndesCommandFilter \| null \| undefined` | `undefined` | — |
| `loop` | input | `boolean` | `true` | — |
| `loading` | input | `boolean` | `false` | — |
| `highlight` | input | `boolean` | `true` | — |
| `vimBindings` | input | `boolean` | `false` | — |
| `itemShortcuts` | input | `boolean` | `true` | As on `andes-command`; closed, the dialog also takes sequences such as `'G D'`. |
| `showHints` | input | `boolean` | `false` | — |
| `hintLabels` | input | `AndesCommandHintLabels` | `{}` | — |
| `errorText` | input | `string \| null` | `null` | — |
| `searchDebounce` | input | `number` | `300` | — |
| `recentKey` | input | `string \| null` | `null` | — |
| `maxRecent` | input | `number` | `5` | — |
| `recentHeading` | input | `string` | `'Recent'` | — |
| `placeholder` | input | `string` | `'Type a command or search…'` | — |
| `emptyText` | input | `string` | `'No results found.'` | — |
| `loadingText` | input | `string` | `'Loading…'` | — |
| `label` | input | `string` | `'Command menu'` | The accessible name of the dialog, the search box and the list. |
| `backLabel` | input | `string` | `'Back'` | — |
| `resultsLabel` | input | `(count: number) => string` | `(count) => count === 1 ? '1 result' : `${count} results`` | — |
| `itemTemplate` | input | `TemplateRef<AndesCommandItemContext> \| null \| undefined` | `undefined` | — |
| `itemSelected` | output | `AndesCommandSelectEvent<unknown>` | — | An item was selected. |
| `searchSettled` | output | `string` | — | The search after typing paused, as on `andes-command`. |

## Types

```ts
type AndesCommandEntry =
  AndesCommandItem | AndesCommandGroup | AndesCommandSeparator;

type AndesCommandFilter = (
  item: AndesCommandItem,
  search: string,
) => number;

interface AndesCommandGroup {
  readonly heading: string;
  readonly items: readonly AndesCommandItem[];
  /** Stable identity, when two groups share a heading. */
  readonly key?: string;
}

interface AndesCommandHintLabels {
  readonly navigate?: string;
  readonly select?: string;
  /** Escape on a nested page. Defaults to `backLabel`. */
  readonly back?: string;
  /** Escape in a dialog, on the first page. */
  readonly close?: string;
}

interface AndesCommandItem<D = unknown> {
  /** Unique within its page. Identifies the item and is the active-item value. */
  readonly value: string;
  /** What is shown, and what the search matches. Defaults to `value`. */
  readonly label?: string;
  /** A second, muted line of text after the label. Matched by the search too. */
  readonly description?: string;
  /** Extra words the search matches that are not shown ("theme" for "Appearance"). */
  readonly keywords?: readonly string[];
  /** A leading glyph: a short text (an emoji, a symbol) or a template for an icon. */
  readonly icon?: string | TemplateRef<unknown>;
  /**
   * The keyboard shortcut shown at the end of the row: `'Mod+K'` (`Mod` is Command on Apple
   * platforms and Control elsewhere) or the keys as an array. `'G D'` or `['G', 'D']` is a
   * sequence. Pressing it runs the item unless `itemShortcuts` is off.
   */
  readonly shortcut?: string | readonly string[];
  /** Shown but not selectable, and skipped by the arrow keys. */
  readonly disabled?: boolean;
  /** Entries of a nested page. Selecting the item opens that page instead of running. */
  readonly children?: readonly AndesCommandEntry[];
  /** Placeholder of the search box on the nested page. */
  readonly placeholder?: string;
  /** Runs when the item is selected (before `itemSelected` is emitted). */
  readonly action?: (item: AndesCommandItem<D>) => void;
  /** Anything a custom item template wants to render. */
  readonly data?: D;
}

interface AndesCommandItemContext {
  $implicit: AndesCommandItem;
  /** What is in the search box. */
  search: string;
  /** The label cut into matched and unmatched slices. */
  segments: readonly { text: string; match: boolean }[];
  /** Whether this is the active item. */
  active: boolean;
}

interface AndesCommandSelectEvent<D = unknown> {
  readonly item: AndesCommandItem<D>;
  /** The nested pages that were open, outermost first. */
  readonly pages: readonly AndesCommandItem[];
}

interface AndesCommandSeparator {
  readonly separator: true;
  readonly key?: string;
}
```

## Also exported

- `ANDES_COMMAND_BACKDROP_CLASS`: Class of the scrim, the hook the stylesheet uses to retime its fade.
- `ANDES_COMMAND_PANE_CLASS`: Class of the overlay pane, the hook the stylesheet uses to place the dialog.
- `andesCommandAriaShortcut(shortcut: string | readonly string[] | undefined, apple: boolean): string | null`: The shortcut in the form `aria-keyshortcuts` expects (`Control+K`, `Meta+Shift+P`), or `null` when there is none or it is a sequence of separate presses (`'G D'`), which that attribute cannot express.
- `andesCommandIsApplePlatform(source: { platform?: string | undefined; userAgent?: string | undefined; } | undefined): boolean`: Whether a `navigator` belongs to an Apple platform, where `Mod` means Command. Pass the one of the document's own window: there is none on a server.
- `andesCommandIsGroup(entry: AndesCommandEntry): entry is AndesCommandGroup`
- `andesCommandIsSeparator(entry: AndesCommandEntry): entry is AndesCommandSeparator`
- `andesCommandMatch(text: string, query: string, keywords?: readonly string[]): AndesCommandMatch`: Matches `query` against `text` (and, at a discount, against each of `keywords`).
- `andesCommandMatchesHotkey(event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">, hotkey: AndesCommandHotkey, apple: boolean): boolean`: Whether a keyboard event is exactly the hotkey (no extra modifiers).
- `andesCommandNormalize(text: string): string`: Lower-cases a text and strips accents without changing its length, so an index in the result is the same index in the original. A character whose normalised form is not exactly one character keeps its plain lower-case form.
- `andesCommandParseHotkey(spec: string | null | undefined): AndesCommandHotkey | null`: Parses `'mod+k'`, `'ctrl+shift+p'`, `'alt+space'`. `mod` is Command on Apple platforms and Control elsewhere. Returns `null` for an empty or key-less shortcut.
- `andesCommandScore(text: string, query: string, keywords?: readonly string[]): number`: The score of {@link andesCommandMatch}, for callers that do not highlight.
- `andesCommandSegments(text: string, ranges: readonly AndesCommandRange[]): AndesCommandSegment[]`: Cuts `text` into matched and unmatched slices along `ranges`.
- `andesCommandShortcutKeys(shortcut: string | readonly string[] | undefined, apple: boolean): string[]`: The keys of a shortcut, ready to show one by one: `'Mod+Shift+P'` becomes `['⌘', '⇧', 'P']` on an Apple platform and `['Ctrl', 'Shift', 'P']` elsewhere, and a sequence such as `'G D'` becomes `['G', 'D']`. An array is taken as the keys already and only has its modifier names translated.

## Tokens it reads

`--andes-color-accent-foreground`, `--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger-text`, `--andes-color-foreground`, `--andes-color-input`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-command-border`, `--andes-command-dialog-top`, `--andes-command-list-max-height`, `--andes-command-radius`, `--andes-command-shadow`, `--andes-control-height-md`, `--andes-control-padding-x-md`, `--andes-control-radius-md`, `--andes-font-family`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-semibold`, `--andes-line-height-sm`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-ease-in`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-lg`, `--andes-radius-sm`, `--andes-shadow-lg`, `--andes-size-0-5`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-24`, `--andes-size-3`, `--andes-size-4`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-5`, `--andes-text-font-size`, `--andes-text-line-height`
