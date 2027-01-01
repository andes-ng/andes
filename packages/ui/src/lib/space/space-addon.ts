import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * A non-interactive cell of an `andes-space-compact`: a unit, a currency, a protocol or a short
 * label joined to the control next to it. It draws the same border and radius as a field, so the
 * group treats it like any other child, and it stretches to the height of the group.
 *
 * It names nothing: give the control beside it its own accessible name.
 *
 * ```html
 * <andes-space-compact aria-label="Website">
 *   <andes-space-addon>https://</andes-space-addon>
 *   <andes-input aria-label="Domain" />
 * </andes-space-compact>
 * ```
 */
@Component({
  selector: 'andes-space-addon',
  template: '<ng-content />',
  styleUrl: './space-addon.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'andes-space-addon', 'data-slot': 'space-addon' },
})
export class AndesSpaceAddon {}
