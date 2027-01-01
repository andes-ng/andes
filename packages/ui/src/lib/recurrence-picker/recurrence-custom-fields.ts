import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';

import { AndesColorPicker } from '../color-picker';
import { AndesInput } from '../input';
import { AndesInputNumber } from '../input-number';
import { AndesSelect } from '../select';
import { AndesSwitch } from '../switch';
import { AndesToggle, AndesToggleGroup } from '../toggle';
import type {
  AndesRecurrenceField,
  AndesRecurrenceFieldValue,
  AndesRecurrenceFieldValues,
} from './recurrence-picker-types';

/** One block of the application's fields; not part of the public API. */
@Component({
  selector: 'andes-recurrence-custom-fields',
  imports: [
    AndesColorPicker,
    AndesInput,
    AndesInputNumber,
    AndesSelect,
    AndesSwitch,
    AndesToggle,
    AndesToggleGroup,
  ],
  templateUrl: './recurrence-custom-fields.html',
  styleUrl: './recurrence-parts.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AndesRecurrenceCustomFields {
  readonly fields = input.required<readonly AndesRecurrenceField[]>();
  readonly values = model<AndesRecurrenceFieldValues>({});
  readonly idPrefix = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly disabled = input(false);

  protected textOf(key: string): string {
    const value = this.values()[key];
    return value == null ? '' : String(value);
  }

  protected numberOf(key: string): number | null {
    const value = this.values()[key];
    return typeof value === 'number' ? value : null;
  }

  protected set(key: string, value: unknown): void {
    if (this.disabled()) {
      return;
    }
    const next: AndesRecurrenceFieldValue =
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
        ? value
        : value == null
          ? null
          : String(value);
    if (next !== (this.values()[key] ?? null)) {
      this.values.set({ ...this.values(), [key]: next });
    }
  }
}
