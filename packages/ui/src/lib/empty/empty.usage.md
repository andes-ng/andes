## Use it for

Saying that a place has nothing to show (no records, no results), with an illustration, a message and an optional action.

## Not for

- Content that is still loading: `andes-skeleton`.
- An error or a warning about content that is there: `andes-alert`.

## Example

```html
<andes-empty preset="search" description="No invoices match your filters">
  <andes-button variant="outline" (click)="clearFilters()">
    Clear filters
  </andes-button>
</andes-empty>
```
