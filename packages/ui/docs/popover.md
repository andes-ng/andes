# popover

## Use it for

A floating panel anchored to its trigger, holding extra details or a few controls that open on demand.

## Not for

- A short text that only describes a control: `andes-tooltip`.
- A list of actions: `andes-dropdown-menu`.
- A yes or no confirmation: `andes-popconfirm`.
- A task that needs the person's whole attention: `andes-dialog`.

## Import

```ts
import { AndesPopover, AndesPopoverClose, AndesPopoverContent, AndesPopoverDescription, AndesPopoverHeader, AndesPopoverOutlet, AndesPopoverTitle, AndesPopoverTrigger } from '@andes-ng/ui';
```

## Example

```html
<andes-popover>
  <andes-button variant="outline" andesPopoverTrigger>Details</andes-button>
  <andes-popover-content>
    <div andesPopoverHeader>
      <h3 andesPopoverTitle>Dimensions</h3>
      <p andesPopoverDescription>Width and height of the layer.</p>
    </div>
    <button type="button" andesPopoverClose>Done</button>
  </andes-popover-content>
</andes-popover>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesPopover`](popover/AndesPopover.md) | `andes-popover` |
| [`AndesPopoverClose`](popover/AndesPopoverClose.md) | `[andesPopoverClose]` |
| [`AndesPopoverContent`](popover/AndesPopoverContent.md) | `andes-popover-content` |
| [`AndesPopoverDescription`](popover/AndesPopoverDescription.md) | `[andesPopoverDescription]` |
| [`AndesPopoverHeader`](popover/AndesPopoverHeader.md) | `[andesPopoverHeader]` |
| [`AndesPopoverOutlet`](popover/AndesPopoverOutlet.md) | `[andesPopoverOutlet]` |
| [`AndesPopoverTitle`](popover/AndesPopoverTitle.md) | `[andesPopoverTitle]` |
| [`AndesPopoverTrigger`](popover/AndesPopoverTrigger.md) | `[andesPopoverTrigger], [andesPopconfirmTrigger]` |

## Also exported

- `ANDES_POPOVER_PLACEMENTS`
- `ANDES_POPOVER_PRESET_COLORS`: Semantic color presets for the panel's `color` input, each backed by an existing `--andes-color-*` / `--andes-color-*-foreground` token pair.
- `AndesPopconfirmTrigger`: `AndesPopoverTrigger` under the name that reads naturally inside an `<andes-popconfirm>` - the same directive (its selector matches both attributes), exported twice for import ergonomics.
- `AndesPopoverBase`: Everything `AndesPopover` and `AndesPopconfirm` have in common: placement, the trigger modes, hover timing, collision handling, the arrow, focus policy and the keep-alive cache for template content. Each subclass provides one overlay (`provideAndesOverlay()`), registers itself under this class as a DI token, and supplies the panel template.
  - `partClass(part: AndesPopoverSemanticPart): string | null`: Extra classes for one part, from `classNames`.
  - `partStyle(part: AndesPopoverSemanticPart): Record<string, string> | null`: Inline styles for one part, from `styles`.
  - `close(): void`: Closes the panel (reported through `openChange`). What `[andesPopoverClose]` calls; handy from a `TemplateRef` handler or a parent holding the instance.
  - `show(): void`: Opens the panel (reported through `openChange`). Does nothing while `disabled`.
  - `toggle(): void`: Opens if closed, closes if open.
- `andesPopoverRenderable(value: AndesPopoverContentInput, context: AndesPopoverTemplateContext): AndesPopoverRenderable | null | undefined`: Resolves a `title`/`content`/`description` input: a function is called, the rest is kept.
- `andesPopoverStyleObject(style: Readonly<Record<string, string | number | null | undefined>> | undefined): Record<string, string> | null`: Normalises one part's style object for an Angular `[style]` binding: dashed names, numbers turned into pixels (unless the property is unitless), and no empty entries. `null` when there is nothing to apply.

## Tokens it reads

`--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-foreground`, `--andes-color-focus-ring`, `--andes-color-info`, `--andes-color-info-foreground`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-secondary`, `--andes-color-secondary-foreground`, `--andes-color-success`, `--andes-color-success-foreground`, `--andes-color-warning`, `--andes-color-warning-foreground`, `--andes-font-family`, `--andes-font-size-sm`, `--andes-font-weight-medium`, `--andes-line-height-sm`, `--andes-motion-duration-140ms`, `--andes-motion-duration-80ms`, `--andes-motion-duration-slow`, `--andes-motion-ease-in`, `--andes-motion-ease-out-expo`, `--andes-popover-arrow-offset`, `--andes-popover-background`, `--andes-popover-border-color`, `--andes-popover-distance`, `--andes-popover-duration`, `--andes-popover-ease`, `--andes-popover-exit-duration`, `--andes-popover-exit-ease`, `--andes-popover-fg`, `--andes-popover-foreground`, `--andes-popover-max-height`, `--andes-popover-max-width`, `--andes-popover-min-width`, `--andes-popover-muted-foreground`, `--andes-popover-origin`, `--andes-popover-padding`, `--andes-popover-padding-block`, `--andes-popover-padding-inline`, `--andes-popover-radius`, `--andes-popover-scale`, `--andes-popover-shadow`, `--andes-popover-width`, `--andes-px-1`, `--andes-px-12`, `--andes-px-13`, `--andes-px-14`, `--andes-px-2`, `--andes-px-24`, `--andes-px-3`, `--andes-px-6`, `--andes-px-8`, `--andes-px-9`, `--andes-radius-lg`, `--andes-size-0-5`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-32`, `--andes-size-4`, `--andes-size-6`, `--andes-size-96`, `--andes-space-2`, `--andes-swatch-black`, `--andes-swatch-black-5`, `--andes-swatch-black-8`, `--andes-swatch-white`
