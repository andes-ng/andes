## Use it for

Choosing exactly one option from a short set where all of them stay visible, as radios, buttons or cards.

## Not for

- A long list of options: `andes-select` or `andes-combobox`.
- Choosing several options: `andes-checkbox-group`.
- A compact switch between views or modes: `andes-segmented`.
- A single on or off setting: `andes-switch`.

## Example

```html
<andes-radio-group aria-label="Plan" [(value)]="plan">
  <andes-radio value="basic">Basic</andes-radio>
  <andes-radio value="pro">Pro</andes-radio>
</andes-radio-group>
```
