# popover: AndesPopoverOutlet

### `AndesPopoverOutlet`

Selector: `[andesPopoverOutlet]`

Internal: renders a `TemplateRef` input (`title`, `content`, `description`) into
its host element through `AndesPopoverBase.attachTemplate`, so the rendered view
can outlive a close/open cycle unless `destroyOnHidden` is set. A plain
`ngTemplateOutlet` would be destroyed together with the overlay every time.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `andesPopoverOutlet` | input | `TemplateRef<unknown>` | `required` | — |
| `andesPopoverOutletKey` | input | `string` | `required` | Cache slot - one per part (`'title'`, `'content'`, ...). |
