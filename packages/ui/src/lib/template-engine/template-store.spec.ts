import { describe, expect, it } from 'vitest';

import {
  diffTemplateLines,
  diffTemplates,
  nextTemplateVersion,
  resolveBrand,
  resolveTemplateLocale,
  systemVariables,
  templateDirection,
  templateLocaleChain,
  withTemplateContext,
  type AndesTemplate,
} from './template-store';

const base: AndesTemplate = {
  id: 'welcome',
  name: 'Welcome',
  channel: 'email',
  locale: 'en',
  subject: 'Welcome, {{ user.name }}',
  body: 'Hi {{ user.name }}\nThanks for joining\nBye',
  variables: {
    user: { type: 'object', properties: { name: { type: 'text' } } },
  },
  version: 1,
};

describe('versions', () => {
  it('diffs lines', () => {
    expect(diffTemplateLines('a\nb\nc', 'a\nx\nc\nd')).toEqual([
      { type: 'equal', text: 'a', oldLine: 1, newLine: 1 },
      { type: 'removed', text: 'b', oldLine: 2 },
      { type: 'added', text: 'x', newLine: 2 },
      { type: 'equal', text: 'c', oldLine: 3, newLine: 3 },
      { type: 'added', text: 'd', newLine: 4 },
    ]);
    expect(diffTemplateLines('', '')).toEqual([]);
    expect(diffTemplateLines('a\nb', 'c\nd', 1).map((c) => c.type)).toEqual([
      'removed',
      'removed',
      'added',
      'added',
    ]);
  });

  it('diffs two templates field by field', () => {
    const after: AndesTemplate = {
      ...base,
      name: 'Welcome!',
      body: 'Hi {{ user.name }}\nThanks for joining us\nBye',
      variables: { ...base.variables, plan: { type: 'text' } },
      preheader: 'Start here',
    };
    const diff = diffTemplates(base, after);
    expect(diff.changes.map((c) => `${c.field}:${c.kind}`)).toEqual([
      'name:changed',
      'preheader:added',
      'body:changed',
      'variables.plan:added',
    ]);
    expect(
      diff.body.filter((c) => c.type !== 'equal').map((c) => c.text),
    ).toEqual(['Thanks for joining', 'Thanks for joining us']);
    expect(diff.subject.every((c) => c.type === 'equal')).toBe(true);
  });

  it('bumps the version only when something changed', () => {
    const now = new Date('2026-03-14T00:00:00Z');
    expect(nextTemplateVersion(base, { name: 'Welcome' }, now)).toBe(base);
    expect(nextTemplateVersion(base, { name: 'Hello' }, now)).toMatchObject({
      name: 'Hello',
      version: 2,
      updatedAt: '2026-03-14T00:00:00.000Z',
    });
  });
});

describe('locales', () => {
  const translations = [
    { id: 'welcome', locale: 'en' },
    { id: 'welcome', locale: 'es' },
    { id: 'welcome', locale: 'es-MX' },
    { id: 'welcome', locale: 'pt-BR' },
    { id: 'other', locale: 'fr' },
  ];

  it('builds the fallback chain', () => {
    expect(templateLocaleChain('es-PE', ['pt'], 'en')).toEqual([
      'es-PE',
      'es',
      'pt',
      'en',
    ]);
    expect(templateLocaleChain('zh-Hant-TW')).toEqual([
      'zh-Hant-TW',
      'zh-Hant',
      'zh',
      'en',
    ]);
  });

  it.each([
    ['es-MX', 'es-MX'],
    ['es-PE', 'es'],
    ['ES-mx', 'es-MX'],
    ['pt-PT', 'pt-BR'],
    ['de', 'en'],
  ])('resolves %s to %s', (locale, expected) => {
    expect(resolveTemplateLocale(translations, 'welcome', locale)?.locale).toBe(
      expected,
    );
  });

  it('uses the fallbacks, then any translation, and nothing for an unknown id', () => {
    expect(
      resolveTemplateLocale(translations, 'welcome', 'de', {
        fallbackLocales: ['pt'],
      })?.locale,
    ).toBe('pt-BR');
    expect(resolveTemplateLocale(translations, 'other', 'de')?.locale).toBe(
      'fr',
    );
    expect(resolveTemplateLocale(translations, 'nope', 'en')).toBeUndefined();
  });

  it('knows right-to-left languages', () => {
    expect(templateDirection('ar-EG')).toBe('rtl');
    expect(templateDirection('he')).toBe('rtl');
    expect(templateDirection('es')).toBe('ltr');
  });
});

describe('brand and system', () => {
  it('fills the brand defaults', () => {
    const brand = resolveBrand({
      name: 'Andes',
      colors: { primary: '#123456' },
    });
    expect(brand).toMatchObject({
      name: 'Andes',
      logoAlt: 'Andes',
      logoWidth: 120,
      colors: { primary: '#123456', onPrimary: '#ffffff' },
    });
    expect(resolveBrand(null).name).toBe('');
  });

  it('builds the system values', () => {
    expect(
      systemVariables({
        now: '2026-12-31T23:00:00Z',
        locale: 'ar',
        unsubscribeUrl: 'https://u.test',
      }),
    ).toMatchObject({
      now: '2026-12-31T23:00:00.000Z',
      year: 2026,
      today: '2026-12-31',
      locale: 'ar',
      direction: 'rtl',
      unsubscribeUrl: 'https://u.test',
    });
  });

  it('adds brand and system over the data', () => {
    const data = withTemplateContext(
      { a: 1, brand: 'fake' },
      { brand: { name: 'Andes' } },
    );
    expect(data['a']).toBe(1);
    expect(data['brand']).toMatchObject({ name: 'Andes' });
    expect(withTemplateContext(null)['system']).toBeTruthy();
  });
});
