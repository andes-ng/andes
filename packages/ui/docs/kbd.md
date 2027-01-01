# kbd

## Use it for

Showing a keyboard key or shortcut as key caps, with glyphs that follow the platform, and running a command from the
keyboard.

## Not for

- Code or commands in running text: the HTML `<code>` element.
- A clickable action: `andes-button`.

## Import

```ts
import { AndesKbd, AndesKbdGroup, AndesShortcut } from '@andes-ng/ui';
```

## Example

```html
<andes-kbd key="Enter" />
<andes-kbd shortcut="Mod+K" />
<andes-kbd-group [keys]="['Ctrl', 'Shift', 'P']" />
```

## API

### `AndesKbd`

Selector: `andes-kbd`

A keyboard key cap rendered as a real `<kbd>` element.

Three ways to fill it:
- projected text: `<andes-kbd>Esc</andes-kbd>` is drawn exactly as written;
- `key`: `<andes-kbd key="Shift" />` draws the platform glyph (`⇧` on a Mac, `Shift`
  elsewhere) with an assistive-technology name;
- `shortcut`: `<andes-kbd shortcut="Mod+K" />` draws a whole combination as one key cap per
  key, joined by `separator`; `'G then I'` draws a two-step sequence.

Glyph keys are hidden from the accessibility tree and replaced by a spoken name
("Command"), because screen readers read pictograms such as `⌘` inconsistently.

With `listen`, a cap drawn from `key` or `shortcut` sinks while its key is held on the
physical keyboard. Projected text has no key to follow.

Colours come from `--andes-kbd-bg`, `--andes-kbd-color` and `--andes-kbd-border`, so a key
cap can be re-skinned for an inverted surface such as a tooltip.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `platform` | input | `AndesKeyPlatformInput` | `'auto'` | Platform glyph set; `auto` detects it from the browser. Set it explicitly where server and client render must match. |
| `size` | input | `AndesKbdSize` | `'md'` | — |
| `variant` | input | `AndesKbdVariant` | `'default'` | — |
| `key` | input | `string \| undefined` | `undefined` | A single key name, e.g. `Mod`, `Shift`, `Enter`, `ArrowUp`. |
| `shortcut` | input | `string \| undefined` | `undefined` | A shortcut such as `Mod+K` or `G then I`. Takes precedence over `key`. |
| `separator` | input | `AndesKbdSeparator` | `'+'` | Drawn between the keys of one step of `shortcut`. |
| `listen` | input | `boolean` | `false` | Sinks each cap while its key is held. Off by default. |

Content slots: `default`

### `AndesKbdGroup`

Selector: `andes-kbd-group`

Lays several key caps out as one shortcut, with a separator between neighbours.

Give it the keys as data (`[keys]="['Mod', 'K']"`, drawn as `AndesKbd`s) or project
`<andes-kbd>` children yourself. For projected children the separator is drawn by
the stylesheet between siblings, which supports `+`, `then` and custom text but is not
announced consistently - prefer `keys` when the separator carries meaning.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `keys` | input | `readonly string[]` | `[]` | Key names to render, e.g. `['Mod', 'Shift', 'P']`. |
| `separator` | input | `AndesKbdSeparator` | `'+'` | — |
| `size` | input | `AndesKbdSize` | `'md'` | — |
| `variant` | input | `AndesKbdVariant` | `'default'` | — |
| `platform` | input | `AndesKeyPlatformInput` | `'auto'` | — |
| `listen` | input | `boolean` | `false` | Sinks the caps drawn from `keys` while they are held. Projected caps set their own. |
| `aria-label` | input | `string \| undefined` | `undefined` | Accessible name of the group, e.g. "Command palette shortcut". |

Content slots: `default`

### `AndesShortcut`

Selector: `[andesShortcut]`

Runs `andesShortcutPressed` when its combination or sequence is pressed anywhere in the page:
`<andes-button andesShortcut="Mod+S" (andesShortcutPressed)="save()">`.

Keys typed in a text field are not taken, unless `andesShortcutInFields` is set and every step
holds `Mod`, `Ctrl`, `Meta` or `Alt`, so that nothing being typed is lost. It does nothing while its host, or the control its
host renders, is disabled or inside an inert region, or while the host is not in the document
(projected content that is not being shown). A match cancels the browser's own action
for those keys, and a key another handler has already cancelled is left to it.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesShortcut` | input | `string` | `required` | — |
| `andesShortcutPlatform` | input | `AndesKeyPlatformInput` | `'auto'` | Which key `Mod` names; `auto` detects it from the browser. |
| `andesShortcutInFields` | input | `boolean` | `false` | Also run from a text field. Ignored unless every step holds a modifier. |
| `andesShortcutPressed` | output | `KeyboardEvent` | — | — |

## Types

```ts
type AndesKbdSeparator = '+' | 'then' | 'none' | (string & {});

type AndesKbdSize = 'sm' | 'md' | 'lg';

type AndesKbdVariant = 'default' | 'outline';

type AndesKeyPlatform = 'mac' | 'windows' | 'linux';

type AndesKeyPlatformInput = AndesKeyPlatform | 'auto';
```

## Also exported

- `andesDetectKeyPlatform(navigator?: { readonly platform?: string | undefined; readonly userAgent?: string | undefined; readonly userAgentData?: { readonly platform?: string | undefined; } | undefined; } | undefined): AndesKeyPlatform`: Best-effort platform guess from a `navigator`; `windows` without one (server rendering). The caller hands it over from its own document: `element.ownerDocument.defaultView?.navigator`.
- `andesIsTextEntry(event: KeyboardEvent): boolean`: Whether the key was pressed where it writes or picks text, shadow roots included.
- `andesKbdSeparatorText(separator: AndesKbdSeparator): string`
- `andesKeyInfo(key: string, platform?: AndesKeyPlatformInput | undefined): AndesKeyInfo`: Resolves a key name to the glyph or label a user of `platform` expects on the key cap.
- `andesKeySymbol(key: string, platform?: AndesKeyPlatformInput | undefined): string`: The text for one key on `platform`, e.g. `andesKeySymbol('Mod', 'mac')` is `'⌘'` and `andesKeySymbol('Mod', 'windows')` is `'Ctrl'`. See {@link andesKeyInfo}.
- `andesMatchShortcut(shortcut: string, events: KeyboardEvent | readonly KeyboardEvent[], platform?: AndesKeyPlatformInput): AndesShortcutMatch`: Compares a shortcut (`'Mod+K'`, `'?'`, `'G then I'`) with the keys pressed so far, newest last, and looks only at the most recent ones. It keeps no state and no clock: whoever records the keys decides when a sequence has gone stale.
- `andesParseShortcut(shortcut: string): string[][]`: Splits a shortcut string into steps of simultaneous keys: `'Mod+K'` is `[['Mod', 'K']]`, `'G then I'` (or `'G I'`) is `[['G'], ['I']]`. A trailing `+` is the plus key (`'Mod++'` is `[['Mod', '+']]`).

## Tokens it reads

`--andes-color-border`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-font-family`, `--andes-font-family-mono`, `--andes-font-weight-medium`, `--andes-font-weight-regular`, `--andes-kbd-bg`, `--andes-kbd-bg-fallback`, `--andes-kbd-border`, `--andes-kbd-border-fallback`, `--andes-kbd-color`, `--andes-kbd-color-fallback`, `--andes-kbd-separator-color`, `--andes-kbd-separator-fallback`, `--andes-motion-duration-fast`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-sm`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-2-75`, `--andes-size-3`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-5`, `--andes-size-6`, `--andes-space-1`, `--andes-swatch-64748b`, `--andes-swatch-d1d5db`, `--andes-swatch-f1f5f9`
