import type { AndesRecurrenceRule } from './recurrence-rule';
import type { AndesRecurrenceTime } from './recurrence-time';

/** The blocks of the picker, each of which an application can hide. */
export type AndesRecurrenceSection =
  | 'templates'
  | 'repeat'
  | 'time'
  | 'validity'
  | 'exceptions'
  | 'fields'
  | 'summary'
  | 'preview';

/** How the dates of the series are drawn. `cycle` only applies to weekly and on/off rules. */
export type AndesRecurrencePreviewView = 'list' | 'calendar' | 'cycle';

/** What a field of the application can hold; `null` when it is empty. */
export type AndesRecurrenceFieldValue = string | number | boolean | null;

/** The values of the application's fields, by their `key`. */
export type AndesRecurrenceFieldValues = Readonly<
  Record<string, AndesRecurrenceFieldValue>
>;

interface FieldBase {
  /** The name the value is kept under in `fieldValues`. */
  readonly key: string;
  readonly label: string;
  /** Title of the block the field goes in; fields without one share the `details` block. */
  readonly section?: string;
  /** A line under the control. */
  readonly hint?: string;
}

/**
 * A field the application declares. The picker draws it and reports what is entered; it gives
 * no meaning to it and does not validate it.
 */
export type AndesRecurrenceField = FieldBase &
  (
    | { readonly type: 'text'; readonly placeholder?: string }
    | {
        readonly type: 'number';
        readonly min?: number;
        readonly max?: number;
        readonly step?: number;
        /** Written after the number: "people", "min". */
        readonly unit?: string;
      }
    | {
        readonly type: 'select';
        readonly options: readonly {
          readonly value: string;
          readonly label: string;
        }[];
        readonly placeholder?: string;
      }
    | { readonly type: 'switch' }
    | {
        readonly type: 'color';
        /** The colors to offer as swatches; without them, any color can be chosen. */
        readonly colors?: readonly {
          readonly value: string;
          readonly label: string;
        }[];
      }
  );

/** A ready-made choice that fills the rule, the hours and the fields at once. */
export interface AndesRecurrenceTemplate {
  readonly id: string;
  readonly label: string;
  /** A second line: "06:00 to 14:00", "14 on, 7 off". */
  readonly hint?: string;
  readonly rule: AndesRecurrenceRule | null;
  readonly time?: AndesRecurrenceTime;
  /** Merged over the current values. */
  readonly fieldValues?: AndesRecurrenceFieldValues;
}
