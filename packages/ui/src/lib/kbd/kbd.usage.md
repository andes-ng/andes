## Use it for

Showing a keyboard key or shortcut as key caps, with glyphs that follow the platform, and running a command from the
keyboard.

## Not for

- Code or commands in running text: the HTML `<code>` element.
- A clickable action: `andes-button`.

## Example

```html
<andes-kbd key="Enter" />
<andes-kbd shortcut="Mod+K" />
<andes-kbd-group [keys]="['Ctrl', 'Shift', 'P']" />
```

## Sink the cap while its key is held

`listen` is off by default. It follows the keys of `key`, `shortcut` or a group's `keys`, not projected text.

```html
<andes-kbd shortcut="Mod+K" listen />
```

## Run a command

`andesShortcut` emits when its combination or sequence (`G then I`, at most a second between keys) is pressed anywhere
in the page. It takes nothing typed in a text field, stays off while its host is disabled, inert or not in the
document, and cancels the browser's own action for the keys it takes.

`andesShortcutInFields` also runs a shortcut from a text field, as a search palette on `Mod+K` needs. It only applies
when every step holds a modifier.

```html
<andes-button
  andesShortcut="Mod+S"
  (andesShortcutPressed)="save()"
  (click)="save()"
>
  Save <andes-kbd size="sm" shortcut="Mod+S" />
</andes-button>
```

Offer every command by pointer too. A shortcut made of one printable character can be set off by speech input: prefer a
modifier, or give the reader a way to turn it off.

## Match keys yourself

`andesMatchShortcut(shortcut, events, platform)` answers `'match'`, `'pending'` or `'none'` for the keys pressed so far,
newest last. It keeps no state: the caller records the keys and drops stale ones.

```ts
andesMatchShortcut('Mod+K', event); // 'match'
andesMatchShortcut('G then I', [first]); // 'pending'
```

## Leave text fields alone

A listener of your own can ask `andesIsTextEntry(event)` and let the key write instead of running a command.
