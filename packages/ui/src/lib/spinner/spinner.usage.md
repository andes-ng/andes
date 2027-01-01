## Use it for

Showing that something is loading: `andes-spinner` is the indicator alone, `andes-spin` covers its content while `spinning`, or the page with `fullscreen`. It stops the pointer, not the keyboard, so disable the controls that must wait.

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
