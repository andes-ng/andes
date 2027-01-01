import { andesHtmlToText } from './template-html';
import {
  andesEscapeHtml,
  andesIsSafeUrl,
  andesMarkSafeHtml,
  AndesTemplateSafeHtml,
} from './template-escape';
import type { AndesTemplateSchemaType } from './template-schema';
import { present } from './present';

/*
 * Formatters are the functions after a `|`. The built-in set formats with `Intl` for the render
 * locale and time zone; a registry passed to the render adds to it or replaces entries.
 */

/** What a formatter knows about the render it runs in. */
export interface AndesTemplateFormatterContext {
  /** A BCP 47 locale, e.g. `es-PE`. */
  locale: string;
  /** An IANA time zone, e.g. `America/Lima`; the runtime's own when left out. */
  timeZone?: string | undefined;
  /** The currency `currency` uses when it is given none. */
  currency: string;
  /** "Now", for `relativeTime` (fixed in tests and previews). */
  now: Date;
}

export type AndesTemplateFormatterFunction = (
  value: unknown,
  args: readonly unknown[],
  context: AndesTemplateFormatterContext,
) => unknown;

/** A formatter with what validation and pickers need to know about it. */
export interface AndesTemplateFormatterDefinition {
  format: AndesTemplateFormatterFunction;
  /** The value types it takes; validation warns when a variable of another type is piped in. */
  input?: readonly AndesTemplateSchemaType[] | undefined;
  /** The type it returns. */
  output?: AndesTemplateSchemaType | undefined;
  minArgs?: number | undefined;
  maxArgs?: number | undefined;
  /** One line for a formatter picker. */
  description?: string | undefined;
  /** A usage sample, e.g. `{{ total | currency:'PEN' }}`. */
  example?: string | undefined;
}

export type AndesTemplateFormatterEntry =
  AndesTemplateFormatterDefinition | AndesTemplateFormatterFunction;

export type AndesTemplateFormatterRegistry = Readonly<
  Record<string, AndesTemplateFormatterEntry>
>;

/** The definition form of a registry entry. */
export function andesTemplateFormatterDefinition(
  formatter: AndesTemplateFormatterEntry,
): AndesTemplateFormatterDefinition {
  return typeof formatter === 'function' ? { format: formatter } : formatter;
}

/* ------------------------------------------------------------------------------------ conversion */

const isMissing = (value: unknown): boolean =>
  value === undefined || value === null;

/** A value as plain text: lists joined with ", ", dates in ISO form, objects as JSON. */
export function andesTemplateValueToString(value: unknown): string {
  if (isMissing(value)) {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  if (value instanceof AndesTemplateSafeHtml) {
    return value.html;
  }
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  ) {
    return String(value);
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? '' : value.toISOString();
  }
  if (Array.isArray(value)) {
    return value.map(andesTemplateValueToString).join(', ');
  }
  try {
    return JSON.stringify(value) ?? '';
  } catch {
    return '';
  }
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (typeof value === 'bigint') {
    return Number(value);
  }
  return null;
}

function isDateOnly(value: string): boolean {
  if (value.length !== 10 || value[4] !== '-' || value[7] !== '-') {
    return false;
  }
  for (const i of [0, 1, 2, 3, 5, 6, 8, 9]) {
    const code = value.charCodeAt(i);
    if (code < 48 || code > 57) {
      return false;
    }
  }
  return true;
}

/** A date from a `Date`, epoch milliseconds or an ISO string; `null` when it is not one. */
export function andesToTemplateDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'number' || typeof value === 'string') {
    if (typeof value === 'string' && value.trim() === '') {
      return null;
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
}

const intlCache = new Map<string, unknown>();

function cached<T>(key: string, make: () => T): T {
  let value = intlCache.get(key) as T | undefined;
  if (value === undefined) {
    value = make();
    if (intlCache.size > 500) {
      intlCache.clear();
    }
    intlCache.set(key, value);
  }
  return value;
}

function numberFormat(
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  return cached(
    `n|${locale}|${JSON.stringify(options)}`,
    () => new Intl.NumberFormat(locale, options),
  );
}

function dateFormat(
  locale: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  return cached(
    `d|${locale}|${JSON.stringify(options)}`,
    () => new Intl.DateTimeFormat(locale, options),
  );
}

const DATE_STYLES = ['short', 'medium', 'long', 'full'] as const;
type DateStyle = (typeof DATE_STYLES)[number];

function styleArg(value: unknown, fallback: DateStyle): DateStyle {
  return (DATE_STYLES as readonly unknown[]).includes(value)
    ? (value as DateStyle)
    : fallback;
}

function formatDate(
  value: unknown,
  context: AndesTemplateFormatterContext,
  options: Intl.DateTimeFormatOptions,
): string {
  const date = andesToTemplateDate(value);
  if (!date) {
    return andesTemplateValueToString(value);
  }
  // A date with no time (`2026-03-01`) is a calendar day: never shift it to the day before.
  const timeZone =
    typeof value === 'string' && isDateOnly(value) ? 'UTC' : context.timeZone;
  return dateFormat(
    context.locale,
    timeZone ? { ...options, timeZone } : options,
  ).format(date);
}

const text = (value: unknown) => andesTemplateValueToString(value);

const toArray = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : isMissing(value) ? [] : [value];

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600 * 1000],
  ['month', 30 * 24 * 3600 * 1000],
  ['week', 7 * 24 * 3600 * 1000],
  ['day', 24 * 3600 * 1000],
  ['hour', 3600 * 1000],
  ['minute', 60 * 1000],
  ['second', 1000],
];

const PLURAL_ORDER: Intl.LDMLPluralRule[] = [
  'one',
  'other',
  'few',
  'many',
  'two',
  'zero',
];

/* -------------------------------------------------------------------------------------- built-ins */

/** The formatters every render has. */
export const ANDES_TEMPLATE_BUILTIN_FORMATTERS: AndesTemplateFormatterRegistry =
  Object.freeze({
    upper: {
      format: (value, _args, context) =>
        text(value).toLocaleUpperCase(context.locale),
      input: ['text'],
      output: 'text',
      maxArgs: 0,
      description: 'Upper case, by the rules of the locale.',
      example: '{{ name | upper }}',
    },
    lower: {
      format: (value, _args, context) =>
        text(value).toLocaleLowerCase(context.locale),
      input: ['text'],
      output: 'text',
      maxArgs: 0,
      description: 'Lower case, by the rules of the locale.',
    },
    capitalize: {
      format: (value, _args, context) => {
        const value_ = text(value);
        const first = value_.codePointAt(0);
        if (first === undefined) {
          return '';
        }
        const head = String.fromCodePoint(first);
        return (
          head.toLocaleUpperCase(context.locale) + value_.slice(head.length)
        );
      },
      input: ['text'],
      output: 'text',
      maxArgs: 0,
      description: 'The first letter in upper case.',
    },
    titleCase: {
      format: (value, _args, context) =>
        text(value)
          .split(' ')
          .map((word) => {
            const first = word.codePointAt(0);
            if (first === undefined) {
              return word;
            }
            const head = String.fromCodePoint(first);
            return (
              head.toLocaleUpperCase(context.locale) +
              word.slice(head.length).toLocaleLowerCase(context.locale)
            );
          })
          .join(' '),
      input: ['text'],
      output: 'text',
      maxArgs: 0,
      description: 'Every word starting in upper case.',
    },
    trim: {
      format: (value) => text(value).trim(),
      input: ['text'],
      output: 'text',
      maxArgs: 0,
      description: 'Removes the spaces at both ends.',
    },
    truncate: {
      format: (value, args) => {
        const max = toNumber(args[0]) ?? 50;
        const ellipsis = args.length > 1 ? text(args[1]) : '…';
        const chars = Array.from(text(value));
        if (chars.length <= max) {
          return chars.join('');
        }
        const room = Math.max(0, max - Array.from(ellipsis).length);
        return chars.slice(0, room).join('').trimEnd() + ellipsis;
      },
      input: ['text'],
      output: 'text',
      maxArgs: 2,
      description:
        'Shortens to at most N characters (default 50), ending with an ellipsis.',
      example: '{{ summary | truncate:80 }}',
    },
    replace: {
      format: (value, args) =>
        text(value).split(text(args[0])).join(text(args[1])),
      input: ['text'],
      output: 'text',
      minArgs: 2,
      maxArgs: 2,
      description:
        'Replaces every occurrence of a text with another (plain text, not a pattern).',
    },
    prefix: {
      format: (value, args) => (text(value) ? text(args[0]) + text(value) : ''),
      minArgs: 1,
      maxArgs: 1,
      output: 'text',
      description:
        'Adds a text before the value, only when the value is not empty.',
      example: "{{ company | prefix:'at ' }}",
    },
    suffix: {
      format: (value, args) => (text(value) ? text(value) + text(args[0]) : ''),
      minArgs: 1,
      maxArgs: 1,
      output: 'text',
      description:
        'Adds a text after the value, only when the value is not empty.',
    },
    default: {
      format: (value, args) =>
        isMissing(value) ||
        value === '' ||
        (Array.isArray(value) && value.length === 0)
          ? args[0]
          : value,
      minArgs: 1,
      maxArgs: 1,
      description: 'A fallback for a missing, null or empty value.',
      example: "{{ user.nickname | default:'friend' }}",
    },
    number: {
      format: (value, args, context) => {
        const number = toNumber(value);
        if (number === null) {
          return text(value);
        }
        const [option] = args;
        const options: Intl.NumberFormatOptions =
          option === 'compact'
            ? { notation: 'compact' }
            : option === 'integer'
              ? { maximumFractionDigits: 0 }
              : typeof option === 'number'
                ? {
                    minimumFractionDigits: option,
                    maximumFractionDigits: option,
                  }
                : {};
        return numberFormat(context.locale, options).format(number);
      },
      input: ['number'],
      output: 'text',
      maxArgs: 1,
      description:
        "A number with the locale's grouping; an argument sets the decimals, or 'compact' / 'integer'.",
      example: '{{ views | number }}',
    },
    currency: {
      format: (value, args, context) => {
        const number = toNumber(value);
        if (number === null) {
          return text(value);
        }
        const currency =
          typeof args[0] === 'string' && args[0] ? args[0] : context.currency;
        const display = ['symbol', 'narrowSymbol', 'code', 'name'].includes(
          args[1] as string,
        )
          ? (args[1] as Intl.NumberFormatOptions['currencyDisplay'])
          : 'symbol';
        return numberFormat(context.locale, {
          style: 'currency',
          currency,
          currencyDisplay: display,
        }).format(number);
      },
      input: ['number'],
      output: 'text',
      maxArgs: 2,
      description:
        "Money in a currency (an ISO code, e.g. 'PEN'), written the locale's way.",
      example: "{{ order.total | currency:'USD' }}",
    },
    percent: {
      format: (value, args, context) => {
        const number = toNumber(value);
        if (number === null) {
          return text(value);
        }
        const digits = toNumber(args[0]) ?? 0;
        return numberFormat(context.locale, {
          style: 'percent',
          minimumFractionDigits: digits,
          maximumFractionDigits: digits,
        }).format(number);
      },
      input: ['number'],
      output: 'text',
      maxArgs: 1,
      description:
        'A ratio as a percentage (0.25 is 25%); an argument sets the decimals.',
    },
    round: {
      format: (value, args) => {
        const number = toNumber(value);
        if (number === null) {
          return value;
        }
        const factor = 10 ** (toNumber(args[0]) ?? 0);
        return Math.round(number * factor) / factor;
      },
      input: ['number'],
      output: 'number',
      maxArgs: 1,
      description: 'Rounds to N decimals (default 0).',
    },
    date: {
      format: (value, args, context) => {
        if (args[0] === 'iso') {
          const date = andesToTemplateDate(value);
          return date ? date.toISOString().slice(0, 10) : text(value);
        }
        return formatDate(value, context, {
          dateStyle: styleArg(args[0], 'medium'),
        });
      },
      input: ['date'],
      output: 'text',
      maxArgs: 1,
      description:
        "A date in the locale's form: 'short', 'medium' (default), 'long', 'full' or 'iso'.",
      example: "{{ invoice.dueDate | date:'long' }}",
    },
    time: {
      format: (value, args, context) =>
        formatDate(value, context, { timeStyle: styleArg(args[0], 'short') }),
      input: ['date'],
      output: 'text',
      maxArgs: 1,
      description:
        "A time of day in the locale's form: 'short' (default), 'medium', 'long', 'full'.",
    },
    datetime: {
      format: (value, args, context) =>
        formatDate(value, context, {
          dateStyle: styleArg(args[0], 'medium'),
          timeStyle: styleArg(args[1], 'short'),
        }),
      input: ['date'],
      output: 'text',
      maxArgs: 2,
      description:
        'A date and a time; the arguments set the date style and the time style.',
    },
    relativeTime: {
      format: (value, args, context) => {
        const date = andesToTemplateDate(value);
        if (!date) {
          return text(value);
        }
        const diff = date.getTime() - context.now.getTime();
        const forced = RELATIVE_UNITS.find(([unit]) => unit === args[0]);
        const [unit, size] = present(
          forced ??
            RELATIVE_UNITS.find(([, ms]) => Math.abs(diff) >= ms) ??
            RELATIVE_UNITS[RELATIVE_UNITS.length - 1],
        );
        const formatter = cached(
          `r|${context.locale}`,
          () =>
            new Intl.RelativeTimeFormat(context.locale, { numeric: 'auto' }),
        );
        return formatter.format(Math.round(diff / size), unit);
      },
      input: ['date'],
      output: 'text',
      maxArgs: 1,
      description:
        "How long ago or from now ('in 3 days', 'yesterday'), against the render's now.",
    },
    list: {
      format: (value, args, context) => {
        const type =
          args[0] === 'disjunction' || args[0] === 'unit'
            ? args[0]
            : 'conjunction';
        const style =
          args[1] === 'short' || args[1] === 'narrow' ? args[1] : 'long';
        const formatter = cached(
          `l|${context.locale}|${type}|${style}`,
          () => new Intl.ListFormat(context.locale, { type, style }),
        );
        return formatter.format(toArray(value).map(text));
      },
      input: ['list'],
      output: 'text',
      maxArgs: 2,
      description:
        "A list in a sentence ('a, b and c'); 'disjunction' gives 'a, b or c'.",
      example: '{{ attendees | list }}',
    },
    join: {
      format: (value, args) =>
        toArray(value)
          .map(text)
          .join(args.length ? text(args[0]) : ', '),
      input: ['list'],
      output: 'text',
      maxArgs: 1,
      description: "Joins a list with a separator (default ', ').",
    },
    first: {
      format: (value) =>
        Array.isArray(value)
          ? value[0]
          : typeof value === 'string'
            ? (Array.from(value)[0] ?? '')
            : value,
      input: ['list', 'text'],
      maxArgs: 0,
      description: 'The first item of a list.',
    },
    last: {
      format: (value) =>
        Array.isArray(value)
          ? value[value.length - 1]
          : typeof value === 'string'
            ? (Array.from(value).pop() ?? '')
            : value,
      input: ['list', 'text'],
      maxArgs: 0,
      description: 'The last item of a list.',
    },
    length: {
      format: (value) =>
        Array.isArray(value)
          ? value.length
          : typeof value === 'string'
            ? Array.from(value).length
            : value && typeof value === 'object'
              ? Object.keys(value).length
              : 0,
      input: ['list', 'text', 'object'],
      output: 'number',
      maxArgs: 0,
      description: 'How many items a list has (or characters a text has).',
    },
    plural: {
      format: (value, args, context) => {
        const count = toNumber(value) ?? 0;
        const rules = cached(
          `p|${context.locale}`,
          () => new Intl.PluralRules(context.locale),
        );
        const category = rules.select(count);
        const index = PLURAL_ORDER.indexOf(category);
        const form =
          index >= 0 && index < args.length
            ? args[index]
            : (args[1] ?? args[0]);
        return text(form)
          .split('#')
          .join(numberFormat(context.locale, {}).format(count));
      },
      input: ['number'],
      output: 'text',
      minArgs: 2,
      maxArgs: 6,
      description:
        "The form for the count by the locale's plural rules: one, other, few, many, two, zero; '#' is the count.",
      example: "{{ count | plural:'# item':'# items' }}",
    },
    pluralize: {
      format: (value, args, context) => {
        const count = toNumber(value) ?? 0;
        const singular = text(args[0] ?? '');
        const plural = args.length > 1 ? text(args[1]) : `${singular}s`;
        return `${numberFormat(context.locale, {}).format(count)} ${count === 1 ? singular : plural}`;
      },
      input: ['number'],
      output: 'text',
      minArgs: 1,
      maxArgs: 2,
      description:
        "The count and a noun: one form for 1, the other (default: the noun plus 's') for any other count.",
      example: "{{ seats | pluralize:'seat' }}",
    },
    yesno: {
      format: (value, args) => {
        const truthy = Array.isArray(value) ? value.length > 0 : Boolean(value);
        return truthy ? (args[0] ?? 'yes') : (args[1] ?? 'no');
      },
      input: ['boolean'],
      output: 'text',
      maxArgs: 2,
      description: 'One text when the value is true, another when it is false.',
    },
    json: {
      format: (value, args) => {
        try {
          const indent = toNumber(args[0]) ?? 0;
          return (
            JSON.stringify(
              value ?? null,
              null,
              Math.min(Math.max(indent, 0), 8),
            ) ?? 'null'
          );
        } catch {
          return '';
        }
      },
      output: 'text',
      maxArgs: 1,
      description:
        'The value as JSON (escaped for where it lands, like any value).',
    },
    escape: {
      format: (value) => andesMarkSafeHtml(andesEscapeHtml(text(value))),
      output: 'text',
      maxArgs: 0,
      description:
        'HTML-escapes now (useful before a formatter that returns HTML).',
    },
    url: {
      format: (value) => encodeURIComponent(text(value)),
      output: 'text',
      maxArgs: 0,
      description: 'Encodes the value for a URL query or path part.',
      example: 'https://shop.test/search?q={{ term | url }}',
    },
    safeUrl: {
      format: (value) => (andesIsSafeUrl(text(value)) ? text(value) : ''),
      input: ['url', 'text', 'image'],
      output: 'url',
      maxArgs: 0,
      description:
        'The URL when its scheme is allowed (http, https, mailto, tel or relative), otherwise empty.',
    },
    nl2br: {
      format: (value) =>
        andesMarkSafeHtml(
          andesEscapeHtml(text(value))
            .split('\r\n')
            .join('\n')
            .split('\n')
            .join('<br>'),
        ),
      input: ['text'],
      output: 'text',
      maxArgs: 0,
      description: 'Escapes the text and turns its line breaks into <br>.',
    },
    stripTags: {
      format: (value) => andesHtmlToText(text(value)),
      input: ['text'],
      output: 'text',
      maxArgs: 0,
      description: 'Readable text from HTML.',
    },
  });
