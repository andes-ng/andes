# form-field: AndesFormField

### `AndesFormField`

Selector: `andes-form-field`

Layout/label/error-display wrapper around a single form control, built as a thin shell
around Angular's own Reactive Forms (`FormGroup`/`FormControl`/`Validators`) rather than a
self-contained validation engine, since Angular already owns that concern.

Composition inside `<andes-form-field>`:
- `<andes-form-label>` - optional (or use the `label` input); renders a real `<label>`
  wired to the control via `for`/`id`, and carrying an id of its own ({@link labelId}) so a
  wrapper component that only accepts `aria-labelledby` can still be named by it. Always
  placed in the label column, wherever it was authored.
- the control itself, carrying `andesFormControl` alongside `formControlName` /
  `[formControl]` / `[(ngModel)]` - a native `<input>`/`<select>`/`<textarea>`, or any
  `ControlValueAccessor` component from this library or elsewhere.
- `<andes-form-description>` - optional static help text.
- `<andes-form-error>` - optional hand-written error; only rendered while the field is in
  the `error` status. Without one, the field renders the messages for the control's actual
  `ValidationErrors` itself (see {@link validationMessages}).

`id`/`for`/`aria-describedby`/`aria-invalid`/`aria-required` are all derived here (or on
`AndesFormControl`) and picked up by the nested parts through DI (see
`form-field-tokens.ts` for why that's token-based rather than a direct class reference) -
no id needs to be hand-authored or coordinated by hand for a native form control. See
`AndesFormControl`'s class comment for components.

Layout, label column width, colon, required mark and error messages default from an
enclosing `AndesForm` (`[andesForm]`), and each has a same-named input here that wins.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `id` | input | `string \| undefined` | `undefined` | Optional explicit id for the control/label pair. Generated when omitted: from the form's `name` and the control path (`signup_address_city`) when the form has a `name`, else a unique `andes-form-field-<n>`. |
| `htmlFor` | input | `string \| null \| undefined` | `undefined` | What the label's `for` points at. Leave unset for the control (the field's id); give another id to label something else, or `null` to render a label with no `for` at all - for a field whose content is not one labelable control. |
| `label` | input | `string \| undefined` | `undefined` | Label text - shorthand for projecting an `<andes-form-label>`, which wins when both are given. Also what `{label}` interpolates to in error messages. |
| `validateStatus` | input | `"" \| AndesFormValidateStatus \| undefined` | `undefined` | Manual status override. Leave unset to derive it from the control: nothing until the user interacts (touched/dirty) or the form is submitted, then `validating` while an async validator is pending, `error` while invalid, `success` once valid. `''` forces "no status". `warning` is only ever manual - Angular validators have no non-blocking severity. |
| `hasFeedback` | input | `boolean` | `false` | Show a status icon at the trailing edge of the control. |
| `help` | input | `string \| undefined` | `undefined` | Replaces the generated validation messages with this text; coloured by the current status. |
| `extra` | input | `string \| undefined` | `undefined` | Secondary text rendered below the control and any messages. |
| `tooltip` | input | `string \| TemplateRef<void> \| undefined` | `undefined` | Help text behind an info icon next to the label - a string, or a template for rich content (keep it to non-interactive content: the bubble only opens on hover/focus). |
| `tooltipLabel` | input | `string` | `this.locale?.tooltipLabel ?? ANDES_FORM_LOCALE_EN.tooltipLabel` | Accessible name of the tooltip's trigger button. Defaults to the provided locale's (`provideAndesFormLocale()`), else `More information`. |
| `required` | input | `boolean \| undefined` | `undefined` | Forces the required mark on or off, instead of detecting `Validators.required`. Purely visual - it does not add a validator. |
| `requiredMark` | input | `AndesFormRequiredMark \| undefined` | `undefined` | Overrides the form's `requiredMark` for this field. |
| `requiredMarkPosition` | input | `AndesFormRequiredMarkPosition \| undefined` | `undefined` | Overrides the form's `requiredMarkPosition` for this field: the asterisk before the label text (`start`, the default) or after it (`end`). |
| `colon` | input | `boolean \| undefined` | `undefined` | Overrides the form's `colon` for this field. |
| `layout` | input | `AndesFormLayout \| undefined` | `undefined` | — |
| `labelAlign` | input | `AndesFormLabelAlign \| undefined` | `undefined` | — |
| `labelCol` | input | `AndesFormColumn \| undefined` | `undefined` | — |
| `wrapperCol` | input | `AndesFormColumn \| undefined` | `undefined` | — |
| `labelWrap` | input | `boolean \| undefined` | `undefined` | — |
| `errorMessages` | input | `Readonly<Record<string, AndesFormErrorMessage>> \| undefined` | `undefined` | Error messages for this field only; merged over the form's and the provided ones. |
| `messageMode` | input | `AndesFormMessageMode \| undefined` | `undefined` | Overrides the form's `messageMode` - every failing validator's message, or the first. |
| `dependsOn` | input | `string \| readonly string[] \| undefined` | `undefined` | Paths (from the form root, as `FormGroup.get()` takes them) of the controls whose changes re-validate this field's control: a validator on it that reads another control's value (`matchField('password')` on the confirmation) runs again when that control changes. Reactive and template-driven forms only; signal forms re-validate on their own. |
| `validateDebounce` | input | `number \| undefined` | `undefined` | Milliseconds to wait after the control's last change before its async validators run (`0` runs them at once). The field is `validating` meanwhile, and a change inside the window cancels the wait, so a username check asks the server once the user stops typing. Overrides the form's `validateDebounce`. Applies to the async validators the control has when it binds, for reactive and template-driven forms; signal forms have their own `debounce()`. |
| `classNames` | input | `Partial<Record<AndesFormPart, string>>` | `{}` | Classes for the parts of this field - `root`, `label`, `control`, `help`, `extra` and `error` - added to the form's. |
| `styles` | input | `Partial<Record<AndesFormPart, Record<string, string \| number>>>` | `{}` | Inline styles for the same parts as {@link classNames}, over the form's. |
| `showErrorsOn` | input | `AndesFormShowErrorsOn \| undefined` | `undefined` | Overrides the form's `showErrorsOn` - when this field starts showing its status. |
| `warningValidators` | input | `ValidatorFn \| readonly ValidatorFn[] \| null` | `null` | Non-blocking checks, run against the control's value with the same `ValidatorFn` signature as `Validators.*`. Their errors never touch the control's validity (the form still submits); they put the field in the `warning` status and are shown through the same message maps as errors, while there is no error to show. |
| `feedbackIcons` | input | `TemplateRef<AndesFormFeedbackIconContext> \| undefined` | `undefined` | Custom `hasFeedback` icons - a template rendered with the status as `$implicit`. Overrides the form's `feedbackIcons`. |
| `hidden` | input | `boolean` | `false` | Hide the whole field (`hidden` attribute on the host) while keeping its control registered - it still takes part in the form's value and validity. Use `@if` instead to take a field out of the form entirely. |
| `noStyle` | input | `boolean` | `false` | Render no chrome at all - no label, no messages, no layout - only the projected control, which still gets status/aria wiring. Nested inside another field, its status and messages surface on that parent instead, which is how several controls share one label (`<andes-form-field label="Phone"><andes-form-field noStyle>...`). |
| `groupErrors` | input | `string \| readonly string[] \| undefined` | `undefined` | Error keys of the control's parent group (or array) that this field shows as its own - the usual home of a cross-field validator: `{ validators: matchPasswords }` on the group reports `{ mismatch: true }`, and the confirmation field shows it with `groupErrors="mismatch"`. A string is a single key; an array lists several. |

Content slots: `default`, `andes-form-label`, `andes-form-description, andes-form-error`

## Types

```ts
type AndesFormColumn = number | string;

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

interface AndesFormFeedbackIconContext {
  /** The status to draw an icon for - same as `status`. */
  readonly $implicit: AndesFormValidateStatus;
  readonly status: AndesFormValidateStatus;
}

type AndesFormLabelAlign = 'left' | 'right';

type AndesFormLayout = 'horizontal' | 'vertical' | 'inline';

type AndesFormMessageMode = 'all' | 'first';

type AndesFormPart =
  'root' | 'label' | 'control' | 'help' | 'extra' | 'error';

type AndesFormRequiredMark =
  boolean | 'optional' | TemplateRef<AndesFormRequiredMarkContext>;

interface AndesFormRequiredMarkContext {
  /** Whether the field is required - same as `required`. */
  readonly $implicit: boolean;
  readonly required: boolean;
}

type AndesFormRequiredMarkPosition = 'start' | 'end';

type AndesFormShowErrorsOn =
  'interacted' | 'touched' | 'dirty' | 'submitted' | 'always';

type AndesFormValidateStatus =
  'success' | 'warning' | 'error' | 'validating';
```
