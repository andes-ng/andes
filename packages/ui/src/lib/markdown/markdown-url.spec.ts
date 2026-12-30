import {
  isExternalUrl,
  isWebUrl,
  andesSanitizeMarkdownUrl,
} from './markdown-url';

describe('andesSanitizeMarkdownUrl', () => {
  it.each([
    'https://example.org/a?b=c#d',
    'HTTP://example.org',
    'mailto:a@example.org',
    'tel:+1555010',
    '/absolute/path',
    '../up',
    'page.html',
    '#section',
    '?query=1',
    '//cdn.example.org/x.js',
    'a path with spaces',
    'colon/in:path',
  ])('accepts the link %j', (url) => {
    expect(andesSanitizeMarkdownUrl(url, 'link')).toBe(url);
  });

  it.each([
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    '  javascript:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    'java\u0000script:alert(1)',
    '​javascript:alert(1)',
    '­javascript:alert(1)',
    'vbscript:run',
    'data:text/html,hi',
    'data:image/svg+xml;base64,AAAA',
    'file:///etc/passwd',
    'blob:https://example.org/id',
    'ftp://example.org',
    'about:blank',
    'x-custom:thing',
    '/\\evil.test',
    '\\\\evil.test',
    'java%0Ascript:alert(1)',
    '',
    '   ',
  ])('refuses the link %j', (url) => {
    expect(andesSanitizeMarkdownUrl(url, 'link')).toBeNull();
  });

  it('accepts only web and relative addresses for images', () => {
    expect(andesSanitizeMarkdownUrl('https://example.org/i.png', 'image')).toBe(
      'https://example.org/i.png',
    );
    expect(andesSanitizeMarkdownUrl('/i.png', 'image')).toBe('/i.png');
    expect(
      andesSanitizeMarkdownUrl('mailto:a@example.org', 'image'),
    ).toBeNull();
    expect(andesSanitizeMarkdownUrl('tel:1', 'image')).toBeNull();
    expect(
      andesSanitizeMarkdownUrl('data:image/png;base64,AAAA', 'image'),
    ).toBeNull();
  });

  it('removes control characters but keeps inner spaces', () => {
    expect(andesSanitizeMarkdownUrl(' /a b\t/c ', 'link')).toBe('/a b/c');
  });
});

describe('isExternalUrl', () => {
  it('knows which addresses leave the page', () => {
    expect(isExternalUrl('https://other.test/a', 'auto', 'app.test')).toBe(
      true,
    );
    expect(isExternalUrl('//other.test/a', 'auto', 'app.test')).toBe(true);
    expect(isExternalUrl('https://app.test/a', 'auto', 'app.test')).toBe(false);
    expect(isExternalUrl('https://APP.test/a', 'auto', 'app.test')).toBe(false);
    expect(isExternalUrl('/a', 'auto', 'app.test')).toBe(false);
    expect(isExternalUrl('#a', 'always', 'app.test')).toBe(false);
    expect(isExternalUrl('mailto:a@b.test', 'always', 'app.test')).toBe(false);
    expect(isExternalUrl('/a', 'always', 'app.test')).toBe(true);
    expect(isExternalUrl('https://other.test', 'never', 'app.test')).toBe(
      false,
    );
  });

  it('treats every web address as external when the host is unknown', () => {
    expect(isExternalUrl('https://app.test/a', 'auto', null)).toBe(true);
    expect(isWebUrl('HTTPS://a.test')).toBe(true);
    expect(isWebUrl('/a')).toBe(false);
  });
});
