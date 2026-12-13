import {
  andesRichTextEscapeHtml,
  andesRichTextNormalizeLinkInput,
  andesRichTextSanitizeUrl,
} from './rich-text-url';

describe('andesRichTextSanitizeUrl', () => {
  it.each([
    'https://example.com',
    'http://example.com/a?b=c#d',
    'HTTPS://EXAMPLE.COM',
    'mailto:me@example.com',
    'tel:+51999888777',
    '/docs/page',
    '#section',
    '?page=2',
  ])('keeps %s', (url) => {
    expect(andesRichTextSanitizeUrl(url)).toBe(url);
  });

  it('trims the address', () => {
    expect(andesRichTextSanitizeUrl('  https://example.com  ')).toBe(
      'https://example.com',
    );
  });

  it.each([
    'javascript:alert(1)',
    'JavaScript:alert(1)',
    ' javascript:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    'jav&#x61;script:alert(1)',
    '\u0000javascript:alert(1)',
    'javascript​:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'file:///etc/passwd',
    'blob:https://example.com/x',
    'ftp://example.com',
    'about:blank',
    '//evil.example.com',
    '/\\evil.example.com',
    'example.com',
    'https://',
    'https://exa mple.com',
    'mailto:',
    '',
    '   ',
  ])('refuses %j', (url) => {
    expect(andesRichTextSanitizeUrl(url)).toBeNull();
  });

  it('refuses things that are not text and addresses that are too long', () => {
    expect(andesRichTextSanitizeUrl(null)).toBeNull();
    expect(andesRichTextSanitizeUrl(undefined)).toBeNull();
    expect(
      andesRichTextSanitizeUrl(`https://example.com/${'a'.repeat(3000)}`),
    ).toBeNull();
  });
});

describe('andesRichTextNormalizeLinkInput', () => {
  it('adds the scheme to what a person types', () => {
    expect(andesRichTextNormalizeLinkInput('example.com')).toBe(
      'https://example.com',
    );
    expect(andesRichTextNormalizeLinkInput('me@example.com')).toBe(
      'mailto:me@example.com',
    );
    expect(andesRichTextNormalizeLinkInput(' www.example.com/a ')).toBe(
      'https://www.example.com/a',
    );
  });

  it('keeps addresses that already have a safe scheme or are relative', () => {
    expect(andesRichTextNormalizeLinkInput('http://example.com')).toBe(
      'http://example.com',
    );
    expect(andesRichTextNormalizeLinkInput('tel:123')).toBe('tel:123');
    expect(andesRichTextNormalizeLinkInput('/docs')).toBe('/docs');
  });

  it('refuses unsafe, empty and plain text', () => {
    expect(andesRichTextNormalizeLinkInput('javascript:alert(1)')).toBeNull();
    expect(andesRichTextNormalizeLinkInput('data:text/html,x')).toBeNull();
    expect(andesRichTextNormalizeLinkInput('')).toBeNull();
    expect(andesRichTextNormalizeLinkInput('hello world')).toBeNull();
    expect(andesRichTextNormalizeLinkInput('hello')).toBeNull();
  });
});

describe('andesRichTextEscapeHtml', () => {
  it('escapes markup and quotes', () => {
    expect(andesRichTextEscapeHtml(`<a href="x">&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;',
    );
  });
});
