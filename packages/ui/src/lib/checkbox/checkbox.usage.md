## Use it for

Ticking or unticking an independent option, or choosing any number of options from a short visible list with `andes-checkbox-group`.

## Not for

- A setting that takes effect at once: `andes-switch`.
- Exactly one option among several: `andes-radio-group`.
- Many options that should not all take up space: `andes-select`.

## Example

```html
<andes-checkbox [(checked)]="accepted">I accept the terms</andes-checkbox>

<andes-checkbox-group aria-label="Channels" [(value)]="channels">
  <andes-checkbox value="email">Email</andes-checkbox>
  <andes-checkbox value="sms">SMS</andes-checkbox>
</andes-checkbox-group>
```
