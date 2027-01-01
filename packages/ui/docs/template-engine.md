# template-engine

## Use it for

Rendering templates with variables for notifications and documents, in the browser, a worker or a server, without
evaluating code.

## Not for

- Writing a template by hand in the interface: `andes-rich-text-editor`.
- Text with a value in a component's template: Angular interpolation.

## Example

```ts
import { renderTemplate } from '@andes-ng/ui';

renderTemplate('<p>Hi {{ user.name }}</p>', { user: { name: 'Ana' } });
```

## Also exported

- `ANDES_DEFAULT_BRAND_COLORS`
- `andesEmailDocument(parts: AndesEmailDocumentParts): string`: A complete HTML email: a full-width presentation table with a centred column. Clients that ignore `max-width` get a table of fixed width around it.
- `andesPageContent(text: string, placeholders?: { page: string; pages: string; }): string`: The CSS `content` of a page margin box: the text, with each `page` and `pages` placeholder turned into its counter.
- `andesPrintDocument(parts: AndesPrintDocumentParts): string`: A complete HTML page for the browser's print to PDF, with a repeated header and footer.
- `BRAND_VARIABLES_SCHEMA`: The schema of `brand.*`, known to validation and pickers without being declared.
- `brandEmailStyles(brand: AndesBrandVariables): Readonly<Record<string, string | Readonly<Record<string, string>>>>`: The inline styles a branded email starts from, by selector.
- `cleanPlainText(value: string): string`: Removes control characters (keeping tab and line breaks) and the invisible bidirectional overrides that can make a plain-text message read differently from what it contains.
- `decodeHtmlEntities(text: string): string`: Decodes the named entities above and every numeric one.
- `diffTemplateLines(before: string, after: string, limit?: number): TemplateLineChange[]`: A line-by-line difference (longest common subsequence). Texts over `limit` lines on both sides are compared as one removed block and one added block, to bound the work.
- `diffTemplates(before: AndesTemplate, after: AndesTemplate): AndesTemplateDiff`: What changed between two versions of a template: fields, variables, and the body line by line.
- `escapeAttribute(value: string, quoted?: boolean): string`: Escapes for an attribute value. Quoted values need the HTML escapes; an unquoted value has every character that is not a letter or a digit written as a character reference, so it cannot end the value or start another attribute.
- `escapeHtml(value: string): string`: Escapes `& < > " ' \`` for HTML text and quoted attribute values.
- `escapeMarkdown(value: string): string`: Escapes the characters that would change Markdown formatting.
- `escapeTemplateText(value: string): string`: Escapes text so it prints as literal text (a typed `{{` becomes `\{{`).
- `extractVariables(template: string | TemplateAst, options?: TemplateExtractOptions): TemplateVariable[]`: The variables a template uses, one entry per path, sorted by path: whether it is required, the type its uses imply, the formatters applied, and where it appears. A template that does not parse is read as far as it can be.
- `extractVariableUsages(template: string | TemplateAst, options?: WalkOptions): TemplateVariableUsage[]`: Every use of a variable, in source order.
- `formatTemplatePosition(position: TemplatePosition): string`: `3:14` for a position.
- `htmlToText(html: string, options?: TemplateHtmlToTextOptions): string`: Readable plain text from HTML, for the text part of an email or a push body: paragraphs and headings on their own lines, list items with a dash or a number, table cells spaced on one line, links as `text (url)`, images as their alt text, and hidden or script content left out.
- `inlineStyles(html: string, styles: Readonly<Record<string, string | Readonly<Record<string, string>>>>): string`: Writes the style map into `style` attributes, which is what email clients read: map rules first (tag rules, then class rules), then the element's own `style`, which wins.
- `isSafeCssValue(value: string): boolean`: A CSS value is accepted when it holds only characters a plain value needs (`#0a7`, `12px`, `rgb(0 0 0 / 50%)`, `"Inter", sans-serif`), and none that could end the declaration, open a block, load a URL or run an expression.
- `isSafeImageUrl(url: string, policy?: TemplateImagePolicy): boolean`: True when `url` is an image the policy allows.
- `isSafeUrl(url: string, policy?: TemplateUrlPolicy): boolean`: True when `url` is safe to put in a link under the policy.
- `isTemplateTruthy(value: unknown): boolean`: `[]`, `''`, `0`, `false`, `null` and `undefined` are false; everything else is true.
- `markSafeHtml(html: string): TemplateSafeHtml`: Marks trusted HTML (from your own code, never from user data) so it is written as is.
- `nextTemplateVersion(template: AndesTemplate, patch: Partial<Omit<AndesTemplate, "id" | "version">>, now?: Date): AndesTemplate`: The next version of a template with `patch` applied; unchanged content keeps its version.
- `parseTemplate(source: string, options?: TemplateParseOptions): TemplateAst`: Parses a template into its syntax tree. Throws a `TemplateSyntaxError` listing every error, or, with `tolerant: true`, returns the tree with the errors in `errors`.
- `parseTemplateExpression(source: string): TemplateExpression`: Parses one expression on its own, e.g. what a visual editor puts in a chip.
- `printTemplate(template: TemplateAst | readonly TemplateNode[]): string`: Writes a template (or a list of nodes) back to source.
- `printTemplateExpression(expression: TemplateExpression): string`: Writes one expression, adding parentheses only where the grammar needs them.
- `printTemplatePath(path: TemplatePathExpression): string`: `user.address?.city`, `items[0].price`, `row['first name']`.
- `quoteTemplateString(value: string): string`: A string literal in single quotes.
- `readTemplateProperty(value: unknown, key: string | number): unknown`: Reads `key` of `value` the safe way: own properties only, never the prototype chain.
- `renderDocument(template: AndesDocumentTemplate, data: unknown, options?: TemplateOutputOptions): AndesDocumentResult`: A complete HTML document ready for the browser's print to PDF: `@page` size, orientation and margins, a header and a footer repeated on every printed page, page numbers in the page margin, table headers repeated across pages, rows kept whole, `.page-break` / `.keep-together` helpers, and a paper-like look on screen. Values are escaped for where they land, like `renderHtml`.
- `renderDocumentWith<TOutput>(adapter: TemplateOutputAdapter<TOutput>, template: AndesDocumentTemplate, data: unknown, options?: TemplateOutputOptions): Promise<{ output: TOutput; document: AndesDocumentResult; }>`: Renders a document and passes it to an adapter.
- `renderEmailHtml(template: AndesEmailTemplate, data: unknown, options?: AndesEmailOptions): AndesEmailResult`: A complete HTML email: the body rendered with contextual escaping and wrapped in a table-based branded layout (logo, card, footer with the address, social links and the unsubscribe link), the styles inlined (brand styles, then `styles`, then each element's own), URLs made absolute, images given `alt`, `border` and block display, plus the subject, the preview text and a plain text alternative.
- `renderHtml(template: Template, data: unknown, options?: TemplateOutputOptions): string`: HTML with every value escaped for where it lands; `brand.*` and `system.*` filled.
- `renderMarkdown(template: Template, data: unknown, options?: TemplateOutputOptions): string`: Markdown, with the Markdown characters in values escaped so data cannot add formatting or links.
- `renderNotification(template: AndesNotificationTemplate, data: unknown, options?: AndesNotificationOptions): AndesNotificationResult`: Renders a notification for every channel it defines: the email (subject, HTML, text), push (plain text cut to the limits, a safe URL), and in-app (escaped HTML and text). The missing variables and warnings of all channels are merged.
- `renderPlainText(template: Template, data: unknown, options?: TemplateOutputOptions): string`: Plain text (SMS, push, a text email written by hand): values unescaped, control characters removed.
- `renderTemplate(template: string | TemplateAst, data: unknown, options?: TemplateRenderOptions): string`: Renders a template (source or parsed) with data. Throws a `TemplateSyntaxError` for a template that does not parse, and a `TemplateRenderError` for an unknown formatter or partial, a missing variable under `missing: 'error'`, or a limit reached.
- `renderTemplateDetailed(template: string | TemplateAst, data: unknown, options?: TemplateRenderOptions): TemplateRenderResult`: Renders a template and reports the missing variables and the values refused for safety.
- `resolveBrand(brand: AndesBrand | null | undefined): AndesBrandVariables`: The brand as template variables (`brand.logoUrl`, `brand.colors.primary`...), defaults filled.
- `resolveTemplateLocale<T extends { id: string; locale: string; }>(templates: readonly T[], id: string, locale: string, options?: TemplateLocaleOptions): T | undefined`: Picks the translation of template `id` that best fits `locale`: the exact locale, its parent (`es` for `es-PE`), a sibling of the same language (`es-MX`), the fallbacks, the default locale, and at last any translation.
- `rewriteHtmlTags(html: string, rewrite: (tag: TemplateHtmlTag) => string | undefined): string`: Calls `rewrite` for every opening tag; what it returns replaces the tag (`undefined` keeps it). Comments, and the content of `script` and `style`, are copied untouched.
- `sampleDataFromSchema(schema: TemplateSchema, options?: TemplateSampleOptions): Record<string, unknown>`: Preview data from a schema: each variable's `example`, else its `default`, else a value made for its type and name (names, emails, prices, dates, a placeholder image), plus `brand` and `system` unless turned off.
- `scanHtmlTag(html: string, start: number): TemplateHtmlTag | null`: Reads the tag that starts at `start` (a `<`), or `null` when it is not a tag.
- `SYSTEM_VARIABLES_SCHEMA`: The schema of `system.*`.
- `systemVariables(options?: AndesSystemVariableOptions): AndesSystemVariables`: The `system.*` variables for a render.
- `TEMPLATE_BLOCKED_URL`: The value written in place of a refused URL.
- `TEMPLATE_DEFAULT_URL_SCHEMES`
- `TEMPLATE_FORBIDDEN_KEYS`: Names a path may never step through: they reach an object's prototype.
- `TEMPLATE_FORMATTERS`: The formatters every render has.
- `TEMPLATE_KEYWORDS`: Words with a meaning inside a tag, so they cannot be variable names.
- `TEMPLATE_RESERVED_NAMESPACES`: The names data cannot use: the render fills them.
- `TEMPLATE_URL_ATTRIBUTES`: Attributes holding a URL.
- `TEMPLATE_VARIABLE_TYPES`: All variable types, in the order a picker lists them.
- `templateDirection(locale: string): "ltr" | "rtl"`: `rtl` for Arabic, Hebrew, Persian, Urdu and the other right-to-left languages.
- `templateFormatterDefinition(formatter: TemplateFormatter): TemplateFormatterDefinition`: The definition form of a registry entry.
- `TemplateHtmlTracker`: Follows the literal text of a template through a small HTML tokenizer, so each value can be escaped for the spot it lands in: text, an attribute value (and which attribute), a URL, a style, a script, a comment. Only template text and trusted HTML are fed to it, never escaped data.
  - `feed(text: string): void`
  - `wroteValue(text: string): void`: Records a value written into an attribute (escaped data does not change the state).
  - `attributeValueHasUrlStart(): boolean`: The attribute value so far already settles where a URL goes (it has `:`, `/`, `?` or `#`).
- `TemplateLimitError`: Thrown when a render goes over `maxIterations`, `maxOutputSize` or `maxDepth`.
- `TemplateLineMap`: Turns offsets into line and column numbers (both from 1) for one source text.
  - `position(offset: number): TemplatePosition`
  - `location(start: number, end: number): TemplateLocation`
- `templateLocaleChain(locale: string, fallbacks?: readonly string[], defaultLocale?: string): string[]`: The locales to try, in order: `es-PE` gives `es-PE`, `es`, then the fallbacks and the default.
- `templatePathFromSegments(segments: readonly string[]): string`: `['items', '[]', 'price']` as `items[].price`.
- `TemplateRenderError`: Thrown while rendering: a missing variable in `error` mode, an unknown formatter or partial.
- `TemplateSafeHtml`: A value a formatter vouches for: it is written without escaping (only into HTML text).
  - `toString(): string`
- `TemplateSyntaxError`: Thrown by `parseTemplate` (unless `tolerant`) with every syntax error it found.
- `templateValueToString(value: unknown): string`: A value as plain text: lists joined with ", ", dates in ISO form, objects as JSON.
- `toTemplateDate(value: unknown): Date | null`: A date from a `Date`, epoch milliseconds or an ISO string; `null` when it is not one.
- `validateTemplate(template: string | TemplateAst, schema?: TemplateSchema, options?: TemplateValidateOptions): TemplateIssue[]`: Checks a template against a schema and returns every issue with its severity and span: syntax errors and unbalanced blocks, unknown variables (with a suggestion), properties read from a value that has none, `#each` over something that is not a list, unknown formatters, wrong argument counts, formatters given the wrong type, unreachable branches, `{{{ raw }}}` output, unknown partials, and required schema variables the template never uses. `brand.*` and `system.*` are always known.
- `variablesToSchema(variables: readonly TemplateVariable[]): TemplateSchema`: A schema built from what a template uses (a starting point to fill labels and examples).
- `withTemplateContext(data: unknown, context?: { brand?: AndesBrand | null | undefined; system?: AndesSystemVariableOptions | undefined; }): Record<string, unknown>`: The data a template renders with: the caller's data plus `brand` and `system`. The reserved names always come from the render, so data cannot overwrite the brand or the unsubscribe link.
