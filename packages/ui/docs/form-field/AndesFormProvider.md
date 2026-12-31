# form-field: AndesFormProvider

### `AndesFormProvider`

Selector: `[andesFormProvider]`

Links the forms below it: it keeps a registry of the named `andesForm`s inside, reports their
changes and their valid submits to one place, and lets a button outside any of them submit or
reset one by name. It is what a form in a dialog needs - the footer button lives beside the
form, not in it - and what a page needs to collect the data of several forms.

```html
<div andesFormProvider #linked="andesFormProvider"
     (formChange)="draft.set($event.value)" (formFinish)="save($event.name, $event.value)">
  <form andesForm name="profile" [formGroup]="profile">...</form>
  <button [disabled]="!linked.get('profile')?.canSubmit()" (click)="linked.submit('profile')">
    Save
  </button>
</div>
```

A form joins by having a `name`; forms with none stay out of it. The provider reaches the
forms through the injector of where the form was declared, so a form inside an
`<ng-template>` rendered elsewhere - a dialog's content - still finds the provider around the
template.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `formChange` | output | `AndesFormProviderEvent` | — | A named form's value changed - typed by the user or set from code. |
| `formFinish` | output | `AndesFormProviderEvent` | — | A named form was submitted and is valid. |

## Types

```ts
interface AndesFormProviderEvent {
  /** The form's `name`. */
  readonly name: string;
  /** The form itself, for `submit()`, `reset()` or its `canSubmit`. */
  readonly form: AndesLinkedForm;
  /** The form's value: after a change for `formChange`, at a valid submit for `formFinish`. */
  readonly value: unknown;
}

interface AndesLinkedForm {
  /** The form's `name` - what it is registered under. */
  readonly name: Signal<string | undefined>;
  /** No enabled control has an error. */
  readonly valid: Signal<boolean>;
  /** An async validator is still running. */
  readonly pending: Signal<boolean>;
  /** Valid, and nothing pending - what a submit button waits for. */
  readonly canSubmit: Signal<boolean>;
  /** Submitted and not reset since. */
  readonly submitted: Signal<boolean>;
  /** Submits the form as its own submit button would. */
  submit(): void;
  /** Resets the form to `value`, or to each control's initial value. */
  reset(value?: unknown): void;
}
```
