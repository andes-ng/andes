# form-field: AndesFormError

### `AndesFormError`

Selector: `andes-form-error`

Validation error message. Two uses:

- inside an `AndesFormField`, a hand-written message for the field's control, rendered only
  while the field is in the `error` status (it then replaces the generated messages);
- with `[control]`, the errors of a group or array control that no single field shows - a
  `FormArray` that needs at least one row, a `FormGroup` validator - rendered once that
  control is invalid and touched, changed or submitted, with one generated line per error
  after any projected text. Give it an `id` to point an `aria-describedby` at.

Rendered with `role="alert"`, so assistive technology announces the message the moment it
appears.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `control` | input | `AbstractControl<any, any, any> \| null \| undefined` | `undefined` | A group or array control whose own errors this message reports, instead of the field's control. |
| `errorMessages` | input | `Readonly<Record<string, AndesFormErrorMessage>> \| undefined` | `undefined` | Messages for the errors of `control`, merged over the form's and the provided ones. |
| `id` | input | `string \| undefined` | `undefined` | Id of the message element. Defaults to the field's error id inside a field. |

Content slots: `default`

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
