# form-field: AndesFormFieldset

### `AndesFormFieldset`

Selector: `andes-form-fieldset`

Groups related fields - an address, a set of preferences, the checkboxes of one question -
under a native `<fieldset>` and `<legend>`, so assistive technology announces the legend
before each field inside. Place it in an `andesForm`; the fields inside keep the form's
layout.

```html
<andes-form-fieldset legend="Shipping address" description="Where the order goes."
  [control]="form.controls.address">
  <andes-form-field label="Street">...</andes-form-field>
  <andes-form-field label="City">...</andes-form-field>
</andes-form-fieldset>
```

- `legend` - the group's title; richer content goes in an element with `slot="legend"`.
- `description` - muted text under the legend, wired into the fieldset's
  `aria-describedby`.
- `[control]` - the `FormGroup` or `FormArray` behind the group. Its own errors (a group
  validator, an array length rule) show at the bottom of the fieldset once any field in it
  was touched or changed, or the form was submitted, also described by the fieldset.
- `disabled` - disables every native control inside, as a native fieldset does. Controls
  bound to Angular forms are better disabled through the model (`group.disable()`).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `legend` | input | `string \| undefined` | `undefined` | The group's title, rendered in the `<legend>`. |
| `description` | input | `string \| undefined` | `undefined` | Muted text under the legend, describing the whole group. |
| `control` | input | `AbstractControl<any, any, any> \| null \| undefined` | `undefined` | The group or array control behind the fieldset, whose own errors it shows. |
| `errorMessages` | input | `Readonly<Record<string, AndesFormErrorMessage>> \| undefined` | `undefined` | Messages for the errors of `control`, merged over the form's and the provided ones. |
| `disabled` | input | `boolean` | `false` | Disables the native `<fieldset>`, and with it every native control inside. |

Content slots: `[slot=legend]`, `default`

## Types

```ts
interface AndesFormErrorContext {
  /** The validator error key (`'required'`, `'minlength'`, ...). */
  readonly key: string;
  /** The field's `label` input, when one was given. */
  readonly label: string | undefined;
}

type AndesFormErrorMessage =
  | string
  // The error payload's shape is validator-defined (`ValidationErrors` is `Record<string, any>`).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | ((error: any, context: AndesFormErrorContext) => string);
```
