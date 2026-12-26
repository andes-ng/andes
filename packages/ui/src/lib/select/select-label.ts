import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { AndesSelectGroup } from './select-group';

/**
 * The heading of an `<andes-select-group>`. Inside a group it becomes that group's
 * accessible name; on its own it is a plain visual heading in the panel.
 */
@Component({
  selector: 'andes-select-label',
  template: `<ng-content />`,
  styles: `
    :host {
      display: block;
      padding: var(--andes-size-1-25, 0.3125rem) var(--andes-space-3, 0.75rem);
      color: var(--andes-color-muted-foreground);
      font-size: var(--andes-font-size-xs, 0.75rem);
      line-height: var(--andes-line-height-sm, 1.25rem);
      font-weight: var(--andes-font-weight-medium);
      text-transform: uppercase;
      --_value-select-label-letter-spacing: 0.04em;
      letter-spacing: var(--_value-select-label-letter-spacing);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'select-label',
    '[attr.id]': 'group?.labelId ?? null',
  },
})
export class AndesSelectLabel {
  protected readonly group = inject(AndesSelectGroup, { optional: true });

  constructor() {
    this.group?.registerLabel();
  }
}
