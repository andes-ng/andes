import type { AndesTemplateSchema } from './template-schema';
import { present } from './present';

/*
 * A template store model with no backend: the record a template is saved as, versions and their
 * differences, locale fallback, and the two reserved variable namespaces every template gets:
 * `brand.*` (logo, colors, fonts, footer) and `system.*` (now, year, unsubscribe link...).
 */

export type AndesTemplateChannel =
  'email' | 'push' | 'in-app' | 'sms' | 'document';

/** A saved template. `body` is the template source for the channel. */
export interface AndesTemplate {
  id: string;
  name: string;
  channel: AndesTemplateChannel;
  /** BCP 47 locale of this translation, e.g. `es-PE`. */
  locale: string;
  /** Email subject, push title or document title (a template too). */
  subject?: string | undefined;
  body: string;
  /** Email preview text shown after the subject in an inbox. */
  preheader?: string | undefined;
  variables: AndesTemplateSchema;
  /** The id of the brand it is drawn with. */
  brand?: string | undefined;
  /** Starts at 1 and goes up by one on every saved change. */
  version: number;
  updatedAt?: string | undefined;
  description?: string | undefined;
}

/** The names data cannot use: the render fills them. */
export const ANDES_TEMPLATE_RESERVED_NAMESPACES: readonly string[] = [
  'brand',
  'system',
];

/* ----------------------------------------------------------------------------------- versions */

export interface AndesTemplateChange {
  /** `name`, `body`, `variables.customer`... */
  field: string;
  kind: 'added' | 'removed' | 'changed';
  before?: unknown | undefined;
  after?: unknown | undefined;
}

export interface AndesTemplateLineChange {
  type: 'equal' | 'added' | 'removed';
  text: string;
  /** Line number in the old text (from 1), for `equal` and `removed`. */
  oldLine?: number | undefined;
  /** Line number in the new text (from 1), for `equal` and `added`. */
  newLine?: number | undefined;
}

export interface AndesTemplateDiff {
  changes: AndesTemplateChange[];
  /** The body, line by line. */
  body: AndesTemplateLineChange[];
  /** The subject, line by line (empty when neither has one). */
  subject: AndesTemplateLineChange[];
}

/**
 * A line-by-line difference (longest common subsequence). Texts over `limit` lines on both sides
 * are compared as one removed block and one added block, to bound the work.
 */
export function andesDiffTemplateLines(
  before: string,
  after: string,
  limit = 2000,
): AndesTemplateLineChange[] {
  const a = before === '' ? [] : before.split('\n');
  const b = after === '' ? [] : after.split('\n');
  // Trim the common head and tail first: most edits touch a few lines.
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) {
    head++;
  }
  let tail = 0;
  while (
    tail < a.length - head &&
    tail < b.length - head &&
    a[a.length - 1 - tail] === b[b.length - 1 - tail]
  ) {
    tail++;
  }
  const out: AndesTemplateLineChange[] = [];
  for (let i = 0; i < head; i++) {
    out.push({
      type: 'equal',
      text: a[i] ?? '',
      oldLine: i + 1,
      newLine: i + 1,
    });
  }
  const midA = a.slice(head, a.length - tail);
  const midB = b.slice(head, b.length - tail);
  if (midA.length * midB.length > limit * limit) {
    midA.forEach((text, i) =>
      out.push({ type: 'removed', text, oldLine: head + i + 1 }),
    );
    midB.forEach((text, i) =>
      out.push({ type: 'added', text, newLine: head + i + 1 }),
    );
  } else {
    const n = midA.length;
    const m = midB.length;
    const table: number[][] = Array.from({ length: n + 1 }, () =>
      new Array<number>(m + 1).fill(0),
    );
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        present(table[i])[j] =
          midA[i] === midB[j]
            ? present(present(table[i + 1])[j + 1]) + 1
            : Math.max(
                present(present(table[i + 1])[j]),
                present(present(table[i])[j + 1]),
              );
      }
    }
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && midA[i] === midB[j]) {
        out.push({
          type: 'equal',
          text: midA[i] ?? '',
          oldLine: head + i + 1,
          newLine: head + j + 1,
        });
        i++;
        j++;
      } else if (
        i < n &&
        (j >= m ||
          present(present(table[i + 1])[j]) >=
            present(present(table[i])[j + 1]))
      ) {
        out.push({
          type: 'removed',
          text: midA[i] ?? '',
          oldLine: head + i + 1,
        });
        i++;
      } else {
        out.push({ type: 'added', text: midB[j] ?? '', newLine: head + j + 1 });
        j++;
      }
    }
  }
  for (let k = 0; k < tail; k++) {
    const oldIndex = a.length - tail + k;
    const newIndex = b.length - tail + k;
    out.push({
      type: 'equal',
      text: a[oldIndex] ?? '',
      oldLine: oldIndex + 1,
      newLine: newIndex + 1,
    });
  }
  return out;
}

function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** What changed between two versions of a template: fields, variables, and the body line by line. */
export function andesDiffTemplates(
  before: AndesTemplate,
  after: AndesTemplate,
): AndesTemplateDiff {
  const changes: AndesTemplateChange[] = [];
  const fields: (keyof AndesTemplate)[] = [
    'name',
    'channel',
    'locale',
    'subject',
    'preheader',
    'body',
    'brand',
    'description',
  ];
  for (const field of fields) {
    const a = before[field];
    const b = after[field];
    if (same(a, b)) {
      continue;
    }
    changes.push({
      field,
      kind: a === undefined ? 'added' : b === undefined ? 'removed' : 'changed',
      before: a,
      after: b,
    });
  }
  const names = new Set([
    ...Object.keys(before.variables),
    ...Object.keys(after.variables),
  ]);
  for (const name of [...names].sort()) {
    const a = Object.prototype.hasOwnProperty.call(before.variables, name)
      ? before.variables[name]
      : undefined;
    const b = Object.prototype.hasOwnProperty.call(after.variables, name)
      ? after.variables[name]
      : undefined;
    if (!same(a, b)) {
      changes.push({
        field: `variables.${name}`,
        kind:
          a === undefined ? 'added' : b === undefined ? 'removed' : 'changed',
        before: a,
        after: b,
      });
    }
  }
  return {
    changes,
    body: andesDiffTemplateLines(before.body, after.body),
    subject: andesDiffTemplateLines(before.subject ?? '', after.subject ?? ''),
  };
}

/** The next version of a template with `patch` applied; unchanged content keeps its version. */
export function andesNextTemplateVersion(
  template: AndesTemplate,
  patch: Partial<Omit<AndesTemplate, 'id' | 'version'>>,
  now: Date = new Date(),
): AndesTemplate {
  const next = { ...template, ...patch };
  if (!andesDiffTemplates(template, next).changes.length) {
    return template;
  }
  return {
    ...next,
    version: template.version + 1,
    updatedAt: now.toISOString(),
  };
}

/* ------------------------------------------------------------------------------------ locales */

/**
 * The locales to try, in order: `es-PE` gives `es-PE`, `es`, then the fallbacks and the default.
 */
export function andesTemplateLocaleChain(
  locale: string,
  fallbacks: readonly string[] = [],
  defaultLocale = 'en',
): string[] {
  const chain: string[] = [];
  const add = (value: string) => {
    let current = value;
    for (;;) {
      if (
        current &&
        !chain.some((c) => c.toLowerCase() === current.toLowerCase())
      ) {
        chain.push(current);
      }
      const dash = current.lastIndexOf('-');
      if (dash <= 0) {
        break;
      }
      current = current.slice(0, dash);
    }
  };
  add(locale);
  fallbacks.forEach(add);
  add(defaultLocale);
  return chain;
}

export interface AndesTemplateLocaleOptions {
  /** Locales to try after the requested one and its parents. */
  fallbackLocales?: readonly string[] | undefined;
  /** The last locale to try. Default `en`. */
  defaultLocale?: string | undefined;
}

/**
 * Picks the translation of template `id` that best fits `locale`: the exact locale, its parent
 * (`es` for `es-PE`), a sibling of the same language (`es-MX`), the fallbacks, the default
 * locale, and at last any translation.
 */
export function andesResolveTemplateLocale<
  T extends { id: string; locale: string },
>(
  templates: readonly T[],
  id: string,
  locale: string,
  options: AndesTemplateLocaleOptions = {},
): T | undefined {
  const candidates = templates.filter((t) => t.id === id);
  if (!candidates.length) {
    return undefined;
  }
  const find = (wanted: string) =>
    candidates.find((t) => t.locale.toLowerCase() === wanted.toLowerCase());
  const language = (locale.split('-')[0] ?? '').toLowerCase();
  for (const wanted of andesTemplateLocaleChain(locale, [], '')) {
    const hit = find(wanted);
    if (hit) {
      return hit;
    }
  }
  const sibling = candidates.find(
    (t) => (t.locale.split('-')[0] ?? '').toLowerCase() === language,
  );
  if (sibling) {
    return sibling;
  }
  for (const wanted of andesTemplateLocaleChain(
    '',
    options.fallbackLocales ?? [],
    options.defaultLocale ?? 'en',
  )) {
    const hit =
      find(wanted) ??
      candidates.find(
        (t) =>
          (t.locale.split('-')[0] ?? '').toLowerCase() === wanted.toLowerCase(),
      );
    if (hit) {
      return hit;
    }
  }
  return candidates[0];
}

const RTL_LANGUAGES = [
  'ar',
  'he',
  'fa',
  'ur',
  'ps',
  'sd',
  'ug',
  'yi',
  'dv',
  'ckb',
];

/** `rtl` for Arabic, Hebrew, Persian, Urdu and the other right-to-left languages. */
export function andesTemplateDirection(locale: string): 'ltr' | 'rtl' {
  return RTL_LANGUAGES.includes((locale.split('-')[0] ?? '').toLowerCase())
    ? 'rtl'
    : 'ltr';
}

/* -------------------------------------------------------------------------------------- brand */

export interface AndesBrandColors {
  primary?: string | undefined;
  /** Text on the primary color. */
  onPrimary?: string | undefined;
  text?: string | undefined;
  muted?: string | undefined;
  background?: string | undefined;
  surface?: string | undefined;
  border?: string | undefined;
}

/** A brand as configured: everything is optional and `andesResolveBrand` fills the rest. */
export interface AndesBrand {
  name: string;
  logoUrl?: string | undefined;
  logoAlt?: string | undefined;
  logoWidth?: number | undefined;
  colors?: AndesBrandColors | undefined;
  fontFamily?: string | undefined;
  headingFontFamily?: string | undefined;
  footer?: string | undefined;
  address?: string | undefined;
  websiteUrl?: string | undefined;
  supportEmail?: string | undefined;
  social?: readonly { label: string; url: string }[] | undefined;
}

/** What templates read under `brand.*`. */
export interface AndesBrandVariables {
  name: string;
  logoUrl: string;
  logoAlt: string;
  logoWidth: number;
  colors: Required<AndesBrandColors>;
  fontFamily: string;
  headingFontFamily: string;
  footer: string;
  address: string;
  websiteUrl: string;
  supportEmail: string;
  social: { label: string; url: string }[];
}

export const ANDES_DEFAULT_BRAND_COLORS: Required<AndesBrandColors> = {
  primary: '#1f6feb',
  onPrimary: '#ffffff',
  text: '#1f2328',
  muted: '#59636e',
  background: '#f3f4f6',
  surface: '#ffffff',
  border: '#d1d9e0',
};

const SYSTEM_FONTS =
  "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/** The brand as template variables (`brand.logoUrl`, `brand.colors.primary`...), defaults filled. */
export function andesResolveBrand(
  brand: AndesBrand | null | undefined,
): AndesBrandVariables {
  const source = brand ?? { name: '' };
  return {
    name: source.name,
    logoUrl: source.logoUrl ?? '',
    logoAlt: source.logoAlt ?? source.name,
    logoWidth: source.logoWidth ?? 120,
    colors: { ...ANDES_DEFAULT_BRAND_COLORS, ...source.colors },
    fontFamily: source.fontFamily ?? SYSTEM_FONTS,
    headingFontFamily:
      source.headingFontFamily ?? source.fontFamily ?? SYSTEM_FONTS,
    footer: source.footer ?? '',
    address: source.address ?? '',
    websiteUrl: source.websiteUrl ?? '',
    supportEmail: source.supportEmail ?? '',
    social: (source.social ?? []).map((link) => ({ ...link })),
  };
}

/* ------------------------------------------------------------------------------------- system */

export interface AndesSystemVariableOptions {
  now?: Date | string | number | undefined;
  locale?: string | undefined;
  timeZone?: string | undefined;
  unsubscribeUrl?: string | undefined;
  preferencesUrl?: string | undefined;
  viewInBrowserUrl?: string | undefined;
  appName?: string | undefined;
  appUrl?: string | undefined;
  recipientEmail?: string | undefined;
}

/** What templates read under `system.*`. */
export interface AndesSystemVariables {
  /** The render moment, ISO 8601. */
  now: string;
  year: number;
  /** Today, `YYYY-MM-DD`. */
  today: string;
  locale: string;
  direction: 'ltr' | 'rtl';
  timeZone: string;
  unsubscribeUrl: string;
  preferencesUrl: string;
  viewInBrowserUrl: string;
  appName: string;
  appUrl: string;
  recipientEmail: string;
}

/** The `system.*` variables for a render. */
export function andesSystemVariables(
  options: AndesSystemVariableOptions = {},
): AndesSystemVariables {
  const now = options.now === undefined ? new Date() : new Date(options.now);
  const locale = options.locale ?? 'en';
  return {
    now: now.toISOString(),
    year: now.getUTCFullYear(),
    today: now.toISOString().slice(0, 10),
    locale,
    direction: andesTemplateDirection(locale),
    timeZone: options.timeZone ?? 'UTC',
    unsubscribeUrl: options.unsubscribeUrl ?? '',
    preferencesUrl: options.preferencesUrl ?? '',
    viewInBrowserUrl: options.viewInBrowserUrl ?? '',
    appName: options.appName ?? '',
    appUrl: options.appUrl ?? '',
    recipientEmail: options.recipientEmail ?? '',
  };
}

/**
 * The data a template renders with: the caller's data plus `brand` and `system`. The reserved
 * names always come from the render, so data cannot overwrite the brand or the unsubscribe link.
 */
export function andesWithTemplateContext(
  data: unknown,
  context: {
    brand?: AndesBrand | null | undefined;
    system?: AndesSystemVariableOptions | undefined;
  } = {},
): Record<string, unknown> {
  const base =
    data !== null && typeof data === 'object' && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : {};
  return {
    ...base,
    brand: andesResolveBrand(context.brand),
    system: andesSystemVariables(context.system),
  };
}

/** The schema of `brand.*`, known to validation and pickers without being declared. */
export const ANDES_BRAND_VARIABLES_SCHEMA: AndesTemplateSchema = {
  brand: {
    type: 'object',
    label: 'Brand',
    group: 'Brand',
    properties: {
      name: { type: 'text', label: 'Brand name', example: 'Andes Coffee' },
      logoUrl: { type: 'image', label: 'Logo' },
      logoAlt: { type: 'text', label: 'Logo alternative text' },
      logoWidth: { type: 'number', label: 'Logo width', example: 120 },
      colors: {
        type: 'object',
        label: 'Colors',
        properties: {
          primary: {
            type: 'text',
            example: ANDES_DEFAULT_BRAND_COLORS.primary,
          },
          onPrimary: {
            type: 'text',
            example: ANDES_DEFAULT_BRAND_COLORS.onPrimary,
          },
          text: { type: 'text', example: ANDES_DEFAULT_BRAND_COLORS.text },
          muted: { type: 'text', example: ANDES_DEFAULT_BRAND_COLORS.muted },
          background: {
            type: 'text',
            example: ANDES_DEFAULT_BRAND_COLORS.background,
          },
          surface: {
            type: 'text',
            example: ANDES_DEFAULT_BRAND_COLORS.surface,
          },
          border: { type: 'text', example: ANDES_DEFAULT_BRAND_COLORS.border },
        },
      },
      fontFamily: { type: 'text', label: 'Font' },
      headingFontFamily: { type: 'text', label: 'Heading font' },
      footer: { type: 'text', label: 'Footer text' },
      address: { type: 'text', label: 'Postal address' },
      websiteUrl: { type: 'url', label: 'Website' },
      supportEmail: { type: 'text', label: 'Support email' },
      social: {
        type: 'list',
        label: 'Social links',
        items: {
          type: 'object',
          properties: { label: { type: 'text' }, url: { type: 'url' } },
        },
      },
    },
  },
};

/** The schema of `system.*`. */
export const ANDES_SYSTEM_VARIABLES_SCHEMA: AndesTemplateSchema = {
  system: {
    type: 'object',
    label: 'System',
    group: 'System',
    properties: {
      now: { type: 'date', label: 'Now' },
      year: { type: 'number', label: 'Current year' },
      today: { type: 'date', label: 'Today' },
      locale: { type: 'text', label: 'Locale' },
      direction: { type: 'text', label: 'Text direction' },
      timeZone: { type: 'text', label: 'Time zone' },
      unsubscribeUrl: { type: 'url', label: 'Unsubscribe link' },
      preferencesUrl: { type: 'url', label: 'Preferences link' },
      viewInBrowserUrl: { type: 'url', label: 'View in browser link' },
      appName: { type: 'text', label: 'App name' },
      appUrl: { type: 'url', label: 'App link' },
      recipientEmail: { type: 'text', label: 'Recipient email' },
    },
  },
};
