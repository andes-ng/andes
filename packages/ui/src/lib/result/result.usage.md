## Use it for

The outcome of an operation or of a page: a submitted form, a finished payment, a failed import, a missing or forbidden page. It shows a status mark, a title, a sub title, follow-up actions and optional detail, centred as one block.

## Not for

- A message about content that stays on the page: `andes-alert`.
- Brief feedback that goes away by itself: `AndesToastService`.
- A place with nothing to show: `andes-empty`.
- Content that is still loading: `andes-skeleton`.

## Example

```html
<andes-result
  status="error"
  title="Submission failed"
  subTitle="Review the details and try again."
>
  <span slot="extra">
    <andes-button (click)="retry()">Try again</andes-button>
    <andes-button variant="outline">Contact support</andes-button>
  </span>
  <ul>
    <li>The document number was already used.</li>
  </ul>
</andes-result>
```

## Options

- `status`: `success`, `error`, `info`, `warning`, `processing`, `403`, `404`, `500`.
- `icon`: a template that replaces the mark, or `false` for none.
- `compact`: tighter padding and a smaller mark, for a card or a panel.
- `classNames` and `styles`: per part (`root`, `icon`, `title`, `subtitle`, `extra`, `body`), as objects or as functions of `{ props }`. `--andes-result-icon-size` sizes the mark.
