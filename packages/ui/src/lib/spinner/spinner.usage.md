## Use it for

Showing that something is loading. `andes-spinner` is the indicator on its own, next to a sentence or inside a panel. `andes-spin` wraps content and covers it while `spinning`.

- A quick load that should not flash: `delay` holds the indicator back, and `minDuration` keeps a shown one long enough to be read.
- A narrow block, such as a button or a small card: `inline`, so the indicator centres on it.
- Your own drawing: an `ng-template` in `indicator`, named by `tip` or `label`.
- Work that blocks the whole page: `fullscreen`, with `percent` when its progress is known.

The veil stops the pointer, not the keyboard: disable the controls that must not be used while loading.

## Not for

- A first load whose layout is already known: `andes-skeleton`.
- A button waiting for its own action: the `loading` input of `andes-button`.

## Example

```html
<andes-spin
  [spinning]="saving()"
  [delay]="300"
  [minDuration]="500"
  tip="Saving"
>
  <andes-button [disabled]="saving()" (click)="save()">Save</andes-button>
</andes-spin>

<andes-spinner size="sm" label="Loading invoices" />
```
