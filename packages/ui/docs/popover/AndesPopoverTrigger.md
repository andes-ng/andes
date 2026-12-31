# popover: AndesPopoverTrigger

### `AndesPopoverTrigger`

Selector: `[andesPopoverTrigger], [andesPopconfirmTrigger]`

Marks an element as the popover's (or popconfirm's) trigger. Composes
`AndesOverlayTriggerPrimitive` for anchor registration and ARIA
(`aria-haspopup`/`aria-expanded`/`aria-controls`, plus `data-state`), and
forwards the pointer/focus/context-menu events the owning component's
`trigger` input listens to.

Works on any host - a native `<button>`, an `andes-button`, an icon wrapper -
so consumers are not forced into a specific trigger element. A disabled
trigger (`disabled`, `aria-disabled="true"`, or an `andes-button` whose inner
button is disabled) never opens the panel.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `ariaAttachment` | input | `AndesOverlayAriaAttachment` | `'expanded'` | Which ARIA relationship to expose. Defaults to `expanded`. |
