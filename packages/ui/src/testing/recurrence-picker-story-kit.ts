import { moduleMetadata, type Decorator } from '@storybook/angular-vite';

import { AndesButton } from '../lib/button';
import { AndesFormDescription, AndesFormField } from '../lib/form-field';
import {
  AndesRecurrencePicker,
  andesDescribeRecurrence,
  andesExpandRecurrence,
  andesFormatRecurrence,
  andesParseRecurrence,
  andesRecurrenceDayKey,
  type AndesRecurrenceRule,
} from '../lib/recurrence-picker';

/*
 * What the Recurrence Picker stories share: the text and layout styles, the decorator that
 * prints a story's description, the components the stories draw with, and the helpers that
 * turn a rule into the lines a story shows. Internal to the stories: excluded from the library
 * build in `tsconfig.lib.json`.
 */

export const font = 'font-family: var(--andes-font-family), sans-serif;';

/** Secondary text. */
export const muted = `${font} font-size: 0.875rem; line-height: 1.375rem; color: var(--andes-color-muted-foreground);`;

/** A small caption above or under an example. */
export const caption = `${font} font-size: 0.75rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground);`;

/** Code-like output: the rule as text. */
export const mono = `font-family: var(--andes-font-family-mono), monospace; font-size: 0.75rem; line-height: 1.25rem; color: var(--andes-color-muted-foreground); overflow-wrap: anywhere;`;

/** Examples stacked 2rem apart. */
export const column = 'display: flex; flex-direction: column; gap: 2rem;';

/** A page surface: the picker is drawn on the page background, with a frame to see its edges. */
export const page =
  'padding: 1.25rem; border: 1px dashed var(--andes-color-border); border-radius: var(--andes-radius-lg); background: var(--andes-color-background); max-inline-size: 40rem;';

/** A grid of captioned examples. */
export const grid =
  'display: grid; grid-template-columns: repeat(auto-fill, minmax(24rem, 1fr)); gap: 1.5rem; align-items: start;';

/** The first day of the series every story starts from: Wednesday 11 March 2026. */
export const START = new Date(2026, 2, 11);

/**
 * Stories take a description from `parameters.docs.description.story`; this builds the
 * parameter, so the sentence is shown in the docs page and, through `withDescription`, above the
 * example on its canvas.
 */
export function about(story: string) {
  return { docs: { description: { story } } };
}

export const withDescription: Decorator = (story, context) => {
  const rendered = story();
  const description = context.parameters['docs']?.description?.story;
  return description
    ? {
        ...rendered,
        template: `<p style="max-width: 44rem; margin: 0 0 1.25rem; ${muted}">${description}</p>${rendered.template}`,
      }
    : rendered;
};

/** The components the Recurrence Picker stories draw with. */
export const withRecurrencePickerKit: Decorator = moduleMetadata({
  imports: [
    AndesRecurrencePicker,
    AndesButton,
    AndesFormField,
    AndesFormDescription,
  ],
});

/** The dates a rule produces from `start`, one line each, for a story to list. */
export function datesOf(
  value: AndesRecurrenceRule | string | null,
  count = 8,
  start: Date = START,
): string[] {
  const rule = typeof value === 'string' ? andesParseRecurrence(value) : value;
  if (!rule) {
    return [];
  }
  const format = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const end = new Date(
    start.getFullYear() + 10,
    start.getMonth(),
    start.getDate(),
  );
  return andesExpandRecurrence(rule, start, start, end, count).map((date) =>
    format.format(date),
  );
}

/** What a story prints for a rule: the sentence, the `RRULE:` text and the first dates. */
export function show(rule: unknown) {
  const value = rule as AndesRecurrenceRule | string | null;
  const text =
    typeof value === 'string'
      ? value
      : value
        ? andesFormatRecurrence(value)
        : '';
  return {
    sentence: andesDescribeRecurrence(
      typeof value === 'string' ? null : value,
      {
        locale: 'en-US',
        start: START,
      },
    ),
    text,
    json: value ? JSON.stringify(value) : 'null',
  };
}

/** The `YYYY-MM-DD` keys of a rule's first dates: handy for the stories' own checks. */
export function keysOf(rule: AndesRecurrenceRule, count = 8): string[] {
  const end = new Date(START.getFullYear() + 10, 0, 1);
  return andesExpandRecurrence(rule, START, START, end, count).map(
    andesRecurrenceDayKey,
  );
}

/** The props a story gives its host: the value and the helpers the template calls. */
export function state(value: AndesRecurrenceRule | string | null) {
  return { value, start: START, show, dates: datesOf };
}

/**
 * The template most stories share: the picker on a page surface (`attrs` go on it), the rule it
 * holds as text, and the first dates it produces, so what a story shows can be checked by eye.
 */
export function panel(attrs = '', locale = 'en-US'): string {
  return `<div style="${column}">
    <div style="${page}">
      <andes-recurrence-picker aria-label="Repeat" [(value)]="value" [start]="start" locale="${locale}" ${attrs} />
    </div>
    <div>
      <div style="${caption}">Value</div>
      <div style="${mono}" data-test="value">{{ show(value).text || 'null' }}</div>
      <div style="${caption}; margin-block-start: 0.75rem;">First dates from Wednesday 11 March 2026</div>
      <ol style="${muted}; margin: 0; padding-inline-start: 1.25rem;" data-test="dates">
        @for (date of dates(value, 8); track $index) { <li>{{ date }}</li> }
      </ol>
    </div>
  </div>`;
}
