import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

import { AndesCheckbox } from '../checkbox/checkbox';
import { provideAndesFieldBoundary } from '../form-field/field-binding';

/**
 * The checkbox of a task item. A separate component so the form field around the editor does
 * not take it for its own control (the editor is the control, the boxes are part of its text).
 */
@Component({
  selector: 'andes-rich-text-task-box',
  imports: [AndesCheckbox],
  viewProviders: [provideAndesFieldBoundary()],
  template: `<andes-checkbox
    [checked]="checked()"
    [aria-label]="label()"
    [disabled]="disabled()"
    [readOnly]="readOnly()"
    (checkedChange)="toggled.emit($event)"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'rich-text-task-box' },
})
export class AndesRichTextTaskBox {
  readonly checked = input(false, { transform: booleanAttribute });
  readonly label = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly toggled = output<boolean>();
}
