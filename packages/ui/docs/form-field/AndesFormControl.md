# form-field: AndesFormControl

### `AndesFormControl`

Selector: `[andesFormControl]`

Registers the form control on its element with the enclosing `AndesFormField`, which derives
its status, messages and required mark from it. Applied on the actual control - a native
`<input>`/`<select>`/`<textarea>`, or a `ControlValueAccessor` component - alongside
`formControlName`, `[formControl]`, `[(ngModel)]` or signal forms' `[formField]`.

On a native element it also writes `id`, `aria-describedby`, `aria-invalid`, `aria-required`
and `aria-busy` onto that element, so `<label for>` resolves to it and assistive technology
reads the field's state.

On one of this library's controls (`<andes-input>`, `<andes-select>`, ...) it writes nothing
on the host, which is not a labelable element. Those controls read the field themselves
through `injectAndesFieldBinding()` and put the id and ARIA on their own inner element, and
they register with the field even without this directive. Applying it to them is harmless, and
still useful as a template reference (`#ctrl="andesFormControl"`) to the state signals below.

A third-party `ControlValueAccessor` component that does neither can be wired by hand from
those signals, which return `undefined` when there is nothing to bind:

```html
<andes-form-field label="Accept" #field="andesFormField">
  <other-checkbox andesFormControl #ctrl="andesFormControl" [formControl]="accept"
    [inputId]="field.controlId()" [describedBy]="ctrl.describedBy()"
    [invalid]="field.showError()" [ariaRequired]="ctrl.isRequired()" />
</andes-form-field>
```
