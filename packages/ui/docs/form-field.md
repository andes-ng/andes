# form-field

## Use it for

Wrapping one form control with its label, help text, required mark and validation messages. The `[andesForm]` directive sets the layout and submit behavior shared by all the fields of a form.

## Not for

- A message about the whole page or the result of a submit: `andes-alert`.
- Only arranging controls that need no label or validation: use CSS grid or flex.

## Import

```ts
import { AndesForm, AndesFormControl, AndesFormDescription, AndesFormError, AndesFormField, AndesFormFieldset, AndesFormLabel, AndesFormProvider } from '@andes-ng/ui';
```

## Example

```html
<andes-form-field label="Email" help="We only use it for receipts." required>
  <andes-input type="email" [(value)]="email" />
</andes-form-field>
<andes-form-field label="Plan">
  <andes-select [options]="plans" [(value)]="plan" />
  <andes-form-description>You can change it later.</andes-form-description>
</andes-form-field>
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesForm`](form-field/AndesForm.md) | `[andesForm]` |
| [`AndesFormControl`](form-field/AndesFormControl.md) | `[andesFormControl]` |
| [`AndesFormDescription`](form-field/AndesFormDescription.md) | `andes-form-description` |
| [`AndesFormError`](form-field/AndesFormError.md) | `andes-form-error` |
| [`AndesFormField`](form-field/AndesFormField.md) | `andes-form-field` |
| [`AndesFormFieldset`](form-field/AndesFormFieldset.md) | `andes-form-fieldset` |
| [`AndesFormLabel`](form-field/AndesFormLabel.md) | `andes-form-label` |
| [`AndesFormProvider`](form-field/AndesFormProvider.md) | `[andesFormProvider]` |

## Also exported

- `ANDES_DEFAULT_FORM_ERROR_MESSAGES`: Built-in messages for every validator `@angular/forms` ships (`Validators.*`, their template-driven directive twins and signal forms' rules). Deliberately label-free, so they read correctly whether or not the field was given a `label` input; use `{label}` in your own map if you want it.
- `ANDES_FORM`
- `ANDES_FORM_ERROR_MESSAGES`: App- or subtree-wide error messages, merged between the built-in defaults and any `AndesForm`/`AndesFormField` `errorMessages` input. Register with {@link provideAndesFormErrorMessages}.
- `ANDES_FORM_FIELD`
- `ANDES_FORM_LOCALE`: The `optionalText` and `tooltipLabel` provided with {@link provideAndesFormLocale}.
- `ANDES_FORM_LOCALE_EN`: The built-in English texts.
- `ANDES_FORM_LOCALE_ES`: Spanish texts, ready for `provideAndesFormLocale(ANDES_FORM_LOCALE_ES)`.
- `ANDES_FORM_PROVIDER`
- `andesIdRefs(...lists: readonly (string | null | undefined)[]): string | undefined`: Joins several space-separated id lists (`aria-describedby`, `aria-labelledby`) into one, dropping empty entries and repeats, or `undefined` when nothing is left - so a control can merge the field's ids with the ones its consumer bound, without listing an id twice when the consumer bound the field's own ids by hand.
- `AndesValidators`: Validators that a form commonly needs as rules and `Validators` does not: a value that is only spaces, an exact length, a URL, a value from a fixed set and a value equal to another control's. Each one passes on an empty value, like `Validators.minLength` does, so it combines with `Validators.required`. The built-in messages cover each error key.
- `collectAndesFormErrors(control: AbstractControl<any, any, any>, path?: readonly (string | number)[]): AndesFormFieldError[]`: Every enabled control under `control` (itself included) that currently has errors, with its path from `control` - the list `invalidSubmit` reports. Disabled controls are skipped, as Angular leaves them out of the form's validity too.
- `injectAndesControlErrors(control: () => AbstractControl<any, any, any> | null | undefined, messages: () => Readonly<Record<string, AndesFormErrorMessage>> | undefined): AndesControlErrors`: Follows the own errors (not its children's) of `control()` - typically a `FormGroup` with a cross-field validator or a `FormArray` with a length rule - and resolves their messages through `messages()`, the enclosing form's `errorMessages` and `provideAndesFormErrorMessages`. They are visible once the control is invalid and any of its controls was touched or changed, or the enclosing form was submitted. Must run in an injection context.
- `injectAndesFieldBinding(options?: { readonly field?: boolean | undefined; }): AndesFieldBinding`: The control-field contract: called in a control component's injection context (a field initializer), it returns the {@link AndesFieldBinding} the control applies to its own inner element, so a library control placed in an `<andes-form-field>` is labelled, described, marked invalid and required, sized and disabled with no binding written by hand:
- `injectAndesFormDisabled(): Signal<boolean>`: Whether the nearest enclosing `AndesForm` is `disabled` (`false` outside one). Controls bound to the form are already disabled through the form model; this is for the ones that are not - an action button, an uploader - to follow the form anyway.
- `injectAndesFormSize(): Signal<AndesFormSize | undefined>`: The size of the nearest enclosing `AndesForm`, or `undefined` outside one - the hook a control calls (in an injection context) to default its own `size` from the form's, so one `size` on the form cascades to every control inside it:
- `injectAndesFormVariant(): Signal<AndesFormVariant | undefined>`: The `variant` of the nearest enclosing `AndesForm`, or `undefined` - the variant counterpart of {@link injectAndesFormSize}.
- `provideAndesFieldBoundary(): Provider[]`: Hides the enclosing field from the library controls a composite control renders inside its own template (a color picker's hex input and format select): they would otherwise take the field's id and ARIA and register as its controls. Add to the composite's `viewProviders`; the composite itself still binds to the field. The form's size, variant and disabled still reach them.
- `provideAndesFormErrorMessages(messages: Readonly<Record<string, AndesFormErrorMessage>>): Provider`: Registers error messages for every `AndesFormField` in the injector subtree it is provided in (app config, a route, or a component's `providers`). Entries are merged over the built-in defaults, and are themselves overridden by an `AndesForm`'s or `AndesFormField`'s own `errorMessages` input.
- `provideAndesFormLocale(locale: AndesFormLocale): Provider[]`: Sets the language of everything the form writes by itself, for the injector subtree it is provided in (app config, a route, a component): `ANDES_FORM_LOCALE_ES`, or a locale of your own. Its error messages work like `provideAndesFormErrorMessages()` - an `andesForm`'s or a field's `errorMessages` still win - and the `optionalText` / `tooltipLabel` inputs still win over its texts.
- `resolveAndesFormErrorMessages(errors: ValidationErrors | null, maps: readonly (Readonly<Record<string, AndesFormErrorMessage>> | null | undefined)[], label: string | undefined): string[]`: Turns an Angular `ValidationErrors` object into display strings, one per failing validator in the order the validators reported them. `maps` is highest-priority first; the built-in defaults are always consulted last.

## Tokens it reads

`--andes-color-danger`, `--andes-color-danger-hover`, `--andes-color-danger-text`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-muted-foreground`, `--andes-color-primary`, `--andes-color-primary-text`, `--andes-color-success`, `--andes-color-warning`, `--andes-color-warning-active`, `--andes-color-warning-hover`, `--andes-color-warning-text`, `--andes-control-height-lg`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-font-family`, `--andes-font-size-md`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-medium`, `--andes-font-weight-semibold`, `--andes-line-height-md`, `--andes-line-height-sm`, `--andes-motion-duration-cycle`, `--andes-motion-duration-cycle-reduced`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-motion-duration-slow`, `--andes-motion-ease-in`, `--andes-motion-ease-out`, `--andes-motion-ease-out-expo`, `--andes-px-2`, `--andes-px-4`, `--andes-radius-full`, `--andes-size-0-5`, `--andes-size-4`, `--andes-size-6`, `--andes-size-8`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-space-5`, `--andes-text-font-size`, `--andes-text-line-height`
