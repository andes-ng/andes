## Use it for

A modal window over the page for a short task or detail that keeps the person in context. `andes-alert-dialog` is for confirming a consequential action, such as a deletion.

## Not for

- A small confirmation anchored to the control that asked for it: `andes-popconfirm`.
- Extra content or controls next to an element without blocking the page: `andes-popover`.
- A message that needs no answer: `andes-alert` or `AndesToastService`.

## Example

```html
<andes-dialog>
  <andes-button andesDialogTrigger>Edit profile</andes-button>
  <andes-dialog-content *andesDialogContent>
    <h2 andesDialogTitle>Edit profile</h2>
    <andes-input aria-label="Name" [(value)]="name" />
    <andes-button andesDialogClose (click)="save()">Save</andes-button>
  </andes-dialog-content>
</andes-dialog>

<andes-alert-dialog tone="danger">
  <andes-button andesAlertDialogTrigger>Delete project</andes-button>
  <andes-alert-dialog-content *andesAlertDialogContent>
    <h2 andesAlertDialogTitle>Delete this project?</h2>
    <p andesAlertDialogDescription>This cannot be undone.</p>
    <div andesAlertDialogFooter>
      <andes-button andesAlertDialogCancel>Cancel</andes-button>
      <andes-button andesAlertDialogAction [confirm]="remove"
        >Delete</andes-button
      >
    </div>
  </andes-alert-dialog-content>
</andes-alert-dialog>
```
