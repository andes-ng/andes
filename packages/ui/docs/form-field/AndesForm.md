# form-field: AndesForm

### `AndesForm`

Selector: `[andesForm]`

Form-wide layout and presentation defaults for every `AndesFormField` inside it (`layout`,
`labelCol`, `wrapperCol`, `labelAlign`, `labelWrap`, `colon`, `requiredMark`,
`requiredMarkPosition`, `size`, `variant`, `showErrorsOn`, `feedbackIcons`, `errorMessages`,
`messageMode`, `validateDebounce`, `classNames`, `styles`, `scrollToFirstError`), plus a
few thin conveniences over the Angular form on the same element: `disabled`,
`validSubmit` / `invalidSubmit`, `canSubmit` and `scrollToField()`.

It is an attribute directive, not a component, so it composes with - rather than replaces -
Angular's own form directives on the same element:

```html
<form andesForm layout="horizontal" [labelCol]="6" [formGroup]="form" (ngSubmit)="save()">
```

Form *state* (values, validation, reset, submit) stays with `FormGroupDirective` /
`NgForm`, or signal forms' `[formRoot]`; nothing here duplicates a form store - `disabled`
and the submit outputs simply drive / read that same form. With `[formRoot]`, the submit
outputs, `valuesChange`, `submitted`, `reset()` and the field paths follow the signal form;
`disabled` cannot disable a signal form's model (use the schema's `disabled()` rule), so it
only reaches the controls that read {@link injectAndesFormDisabled}. The defaults reach the fields through DI
(`ANDES_FORM`), and every field-level input of the same name overrides them.

Its host classes (`andes-form`, `andes-form--<layout>`) are styled from `form-field.css`,
which every field part injects - so the directive itself needs no stylesheet of its own.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `layout` | input | `AndesFormLayout` | `'vertical'` | Defaults to `vertical` - the stacked layout every `AndesFormField` already had before this directive existed - so wrapping an existing form in `andesForm` never changes how it looks. |
| `labelAlign` | input | `AndesFormLabelAlign` | `'right'` | Label text alignment inside its column; only visible in `horizontal` layout. |
| `labelCol` | input | `AndesFormColumn \| undefined` | `undefined` | Label column width in `horizontal` layout. Defaults to one third (`8` of 24). |
| `wrapperCol` | input | `AndesFormColumn \| undefined` | `undefined` | Control column width in `horizontal` layout. Defaults to the remaining space. |
| `labelWrap` | input | `boolean` | `false` | Let long labels wrap instead of being truncated with an ellipsis (`horizontal`). |
| `colon` | input | `boolean` | `true` | Trailing colon after each label. Only ever drawn in `horizontal` layout. |
| `requiredMark` | input | `AndesFormRequiredMark` | `true` | — |
| `requiredMarkPosition` | input | `AndesFormRequiredMarkPosition` | `'start'` | Where the asterisk of a required field sits in its label: `start` (before the text, the default) or `end` (after it, before the colon and the tooltip). Each field's own `requiredMarkPosition` wins. A horizontal label cut short with an ellipsis takes an `end` asterisk with the rest of its text: let long labels wrap (`labelWrap`) to keep it. |
| `optionalText` | input | `string` | `inject(ANDES_FORM_LOCALE, { optional: true })?.optionalText ?? ANDES_FORM_LOCALE_EN.optionalText` | Suffix used by `requiredMark="optional"`. Defaults to the provided locale's (`provideAndesFormLocale()`), else `(optional)`. |
| `size` | input | `AndesFormSize \| undefined` | `undefined` | Size hint for the controls inside. Fields do not resize anything themselves; controls read it through {@link injectAndesFormSize}. Also reflected as `data-size` on the host for plain-CSS consumers. |
| `variant` | input | `AndesFormVariant \| undefined` | `undefined` | Visual variant hint for the controls inside, read through {@link injectAndesFormVariant} the same way `size` is. Also reflected as `data-variant` on the host. |
| `disabled` | input | `boolean` | `false` | Disable every control of the Angular form on this element (`FormGroup.disable()`), and re-enable them (`enable()`) when it goes back to `false`. Controls added later are disabled as soon as the form emits its next event. Re-enabling enables the whole group, including controls that were disabled on their own before - keep those disabled through the form model instead. Also reflected as `data-disabled` and readable by non-form controls (buttons, uploaders) through {@link injectAndesFormDisabled}. |
| `showErrorsOn` | input | `AndesFormShowErrorsOn` | `'interacted'` | When fields start showing their status; see {@link AndesFormShowErrorsOn}. Each field's own `showErrorsOn` wins. |
| `feedbackIcons` | input | `TemplateRef<AndesFormFeedbackIconContext> \| undefined` | `undefined` | Custom `hasFeedback` icons for every field - a template rendered with the status as `$implicit`. |
| `errorMessages` | input | `Readonly<Record<string, AndesFormErrorMessage>> \| undefined` | `undefined` | Error messages for every field in this form. |
| `messageMode` | input | `AndesFormMessageMode` | `'all'` | Every failing validator's message (`all`), or only the first; each field's own `messageMode` wins. |
| `validateDebounce` | input | `number` | `0` | Milliseconds every field waits after its last change before running its async validators (`0`, the default, runs them at once): a username check then asks the server once the user stops typing, not on every key. The field is `validating` meanwhile. Each field's own `validateDebounce` wins. Reactive and template-driven forms; signal forms have their own `debounce()`. |
| `classNames` | input | `Partial<Record<AndesFormPart, string>>` | `{}` | Classes for the parts of the form: `root` is this element, the others are the default for every field inside, before the field's own. |
| `styles` | input | `Partial<Record<AndesFormPart, Record<string, string \| number>>>` | `{}` | Inline styles for the same parts as {@link classNames}. |
| `name` | input | `string \| undefined` | `undefined` | Prefix of the ids the fields generate: a field whose control sits at `address.city` gets `<name>_address_city`, stable across renders and server-side rendering, instead of a counter. On a `<form>` it is also the form's native `name` attribute. |
| `scrollToFirstError` | input | `boolean \| AndesFormScrollOptions` | `false` | On a submit that leaves the form invalid, scroll to and focus the first field in an error state. Waits for pending async validators and one render, so that anything the submit handler itself did (typically `markAllAsTouched()`) is already reflected in the fields. `true` scrolls the field to the middle of the viewport, smoothly; an {@link AndesFormScrollOptions} object tunes that, and `focus: false` scrolls only. |
| `validSubmit` | output | `any` | — | Emits the form's `value` on a submit that leaves it valid - after any pending async validators settle. Needs a `[formGroup]` or template-driven form on the same element. |
| `invalidSubmit` | output | `AndesFormInvalidSubmit` | — | Emits the value and every failing control on a submit that leaves the form invalid - after any pending async validators settle. |
| `valuesChange` | output | `any` | — | Emits the form's whole value each time it changes - typed by the user or set from code. Needs an Angular form on the same element. |
| `formReset` | output | `void` | — | Emits after the form is reset - by {@link reset}, a `type="reset"` button or the Angular form directive's `resetForm()`. |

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

interface AndesFormFieldError {
  /** Path from the form root - the same segments `FormGroup.get()` accepts. `[]` is the root
   *  group itself (a cross-field validator on the form). */
  readonly path: readonly (string | number)[];
  readonly errors: ValidationErrors;
}

interface AndesFormInvalidSubmit {
  /** The form's `value` at submit time. */
  readonly value: unknown;
  /** Every enabled control with errors, in document order of the form model. */
  readonly errors: readonly AndesFormFieldError[];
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

interface AndesFormScrollOptions extends ScrollIntoViewOptions {
  readonly focus?: boolean;
}

type AndesFormShowErrorsOn =
  'interacted' | 'touched' | 'dirty' | 'submitted' | 'always';

type AndesFormSize = 'sm' | 'md' | 'lg';

type AndesFormValidateStatus =
  'success' | 'warning' | 'error' | 'validating';

type AndesFormVariant =
  'outlined' | 'filled' | 'borderless' | 'underlined';
```
