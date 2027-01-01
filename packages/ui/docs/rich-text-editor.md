# rich-text-editor

## Use it for

Writing text that keeps its formatting: comments, messages of a channel, emails and documents with variables,
templates, images and tables.

## Not for

- Plain text of several lines: `andes-textarea`.
- A single line of text: `andes-input`.

## Import

```ts
import { AndesRichTextChannelFrame, AndesRichTextEditor } from '@andes-ng/ui';
```

## Example

```html
<andes-rich-text-editor aria-label="Description" [(value)]="description" />
```

## Parts

Read the page of each part you write.

| Part | Selector |
| --- | --- |
| [`AndesRichTextChannelFrame`](rich-text-editor/AndesRichTextChannelFrame.md) | `ng-template[andesRichTextChannelFrame]` |
| [`AndesRichTextEditor`](rich-text-editor/AndesRichTextEditor.md) | `andes-rich-text-editor` |

## Also exported

- `ANDES_APP_CHANNEL_PROFILES`: The application's own profiles; one with a built-in's id replaces it.
- `ANDES_CHANNEL_DOCUMENT`
- `ANDES_CHANNEL_EMAIL`
- `ANDES_CHANNEL_MESSAGING`
- `ANDES_CHANNEL_NOTIFICATION`
- `ANDES_CHANNEL_PROFILES`
- `ANDES_CHANNEL_PUSH`
- `ANDES_CHANNEL_SMS`
- `ANDES_MARKUP_CHAT`: The markup most chat applications share.
- `ANDES_RICH_TEXT_BUBBLE_TOOLBAR`: The bar that floats over a selection.
- `ANDES_RICH_TEXT_COMPACT_TOOLBAR`: A shorter bar for narrow editors.
- `ANDES_RICH_TEXT_DEFAULT_TOOLBAR`
- `ANDES_RICH_TEXT_DOCUMENT_TOOLBAR`: The toolbar of the document mode.
- `ANDES_RICH_TEXT_EMAIL_TOOLBAR`: The toolbar of the email mode.
- `ANDES_RICH_TEXT_LABELS`
- `ANDES_RICH_TEXT_LINK_PROTOCOLS`: The schemes a link may use.
- `ANDES_TEMPLATE_CHECK_LABELS`
- `ANDES_TEMPLATE_FORMATTERS`
- `ANDES_TEMPLATE_RENDERER`: Provides the renderer for every editor below an injector (the `renderer` input wins).
- `andesChannelWrite(profile: AndesChannelProfile, values: Readonly<Record<string, string>>, options?: AndesChannelWriteOptions): AndesChannelMessage`: The message a profile would send from `values` (`body` as HTML, the other fields as text), with its measures and whatever the channel cannot carry. It needs no document, though without a DOM the body's HTML is read as text only.
- `andesRichTextBrandTokens(brand: AndesRichTextBrand | null | undefined): AndesRichTextBrandTokens`
- `andesRichTextFromHtml(html: string): AndesRichTextBlock[]`: Reads pasted or stored HTML into blocks, dropping everything the model cannot hold (see the top of this file for the list). Always returns at least one block.
- `andesRichTextFromJson(input: unknown): AndesRichTextBlock[] | null`: Reads stored JSON (an object or a string) back into blocks. Nothing is trusted: unknown block types, marks and malformed runs are dropped, and every link goes through the URL check.
- `andesRichTextFromMarkdown(markdown: string): AndesRichTextBlock[]`: Reads Markdown into blocks. Always returns at least one block.
- `andesRichTextNormalizeLinkInput(raw: string | null | undefined): string | null`: What a person typed into a link field, as a safe URL: "me@example.com" becomes a `mailto:` link and "example.com" an `https:` one. `null` when it cannot be a safe link.
- `andesRichTextPageSize(page: AndesRichTextPage | null | undefined): { width: number; height: number; }`: The page size in millimetres.
- `andesRichTextSanitizeColor(raw: string | null | undefined): string | null`: A colour as `#rrggbb` (from `#rgb`, `#rrggbb` or `rgb(r, g, b)`), or `null`.
- `andesRichTextSanitizeHtml(html: string, options?: AndesRichTextHtmlOptions): string`: The HTML again, reduced to the allowed tags and attributes.
- `andesRichTextSanitizeImageSrc(raw: string | null | undefined): string | null`: An image source when it is safe to show and store: `http(s)`, a root path, `cid:` (an image attached to an email), a `{{ variable }}`, or a `data:image/...;base64,` URL of a raster type (SVG is refused: it can carry script). `null` otherwise.
- `andesRichTextSanitizeLink(raw: string | null | undefined): string | null`: A link target for a template: what `andesRichTextSanitizeUrl` accepts, or an address that starts with a `{{ variable }}` token (`{{ links.reset }}`, `{{ base }}/orders`). The merged value is the template engine's (or the sender's) to check: it is data, not markup.
- `andesRichTextSanitizeUrl(raw: string | null | undefined): string | null`: The URL when it is safe to store as a link, otherwise `null`. The returned text is the input trimmed, never rewritten.
- `andesRichTextToEmailHtml(blocks: readonly AndesRichTextBlock[], options?: AndesRichTextEmailOptions): string`: The blocks as a complete email: a doctype, the head email clients expect, the preheader, and the content in a centred, fluid column of presentation tables with inline styles.
- `andesRichTextToHtml(blocks: readonly AndesRichTextBlock[], options?: AndesRichTextHtmlOptions): string`: Writes the blocks as HTML (see the allowed tags and attributes above).
- `andesRichTextToInlineHtml(blocks: readonly AndesRichTextBlock[], options?: AndesRichTextExportOptions): string`: The blocks as HTML with every style written inline (no classes, no `<style>`).
- `andesRichTextToJson(blocks: readonly AndesRichTextBlock[]): AndesRichTextJson`: The document as plain data (`JSON.stringify` it to store it).
- `andesRichTextToMarkdown(blocks: readonly AndesRichTextBlock[]): string`: Writes the blocks as Markdown.
- `andesRichTextToPlainText(blocks: readonly AndesRichTextBlock[]): string`: The plain-text alternative of an email: headings in capitals, links as `text (address)`, buttons as `LABEL: address`, images as their alternative text, list items with markers, and variables and logic markers as their tokens.
- `andesRichTextToPrintHtml(blocks: readonly AndesRichTextBlock[], options?: AndesRichTextExportOptions & { readonly page?: AndesRichTextPage | null | undefined; readonly title?: string | undefined; readonly lang?: string | undefined; readonly dir?: "ltr" | "rtl" | undefined; readonly header?: readonly AndesRichTextBlock[] | undefined; readonly footer?: readonly AndesRichTextBlock[] | undefined; readonly firstHeader?: readonly AndesRichTextBlock[] | null | undefined; readonly firstFooter?: readonly AndesRichTextBlock[] | null | undefined; readonly marginBoxes?: boolean | undefined; }): string`: A standalone page for printing or saving as PDF: the page size and margins as `@page` rules, the header and footer in the page margins (with page numbers), and the content with inline styles. Page break blocks start a new page.
- `andesSmsSegments(text: string): AndesSmsSegments`: How a message is billed: one character outside the GSM alphabet turns the whole of it into UCS-2, and a long one loses room in every part to the header that joins them. A character that takes two units is never split between two parts.
- `andesTemplateCheck(blocks: readonly AndesRichTextBlock[], catalogue: readonly AndesTemplateVariable[] | null, formatters?: readonly AndesTemplateFormatter[] | null, labels?: AndesTemplateCheckLabels): AndesTemplateUsage`: The variables a document uses and what is wrong with them: paths the catalogue does not have (only checked when a catalogue is given), formatters the editor does not know (only when a formatter list is given), required variables without a fallback, unbalanced or empty logic blocks, loops over something that is not a list, and images without alternative text.
- `andesTemplateEngineRenderer`: The library's template engine behind the editor's renderer interface.
- `andesTemplateFlatten(tree: readonly AndesTemplateVariable[]): AndesTemplateVariableEntry[]`: The catalogue as a flat list with full paths (groups give their label to `group`).
- `andesTemplateParseVariable(inner: string): AndesRichTextVariableAtom | null`: Reads the inside of a value token (`user.name | upper ?? 'x'`) into a variable, or `null` when it is not one (a block token, an empty token, a path with odd characters).
- `andesTemplateSampleData(tree: readonly AndesTemplateVariable[]): Record<string, unknown>`: Sample data built from the catalogue's `sample` values (a list sample is its items).
- `andesTemplateSchema(tree: readonly AndesTemplateVariable[]): AndesTemplateSchema`: The editor's variable catalogue as the engine's schema.
- `provideAndesChannelProfiles(...profiles: readonly AndesChannelProfile[]): Provider`

## Tokens it reads

`--andes-avatar-background`, `--andes-avatar-box`, `--andes-avatar-foreground`, `--andes-button-size`, `--andes-color-accent`, `--andes-color-accent-hover`, `--andes-color-background`, `--andes-color-border`, `--andes-color-danger`, `--andes-color-danger-text`, `--andes-color-foreground`, `--andes-color-info`, `--andes-color-input`, `--andes-color-muted`, `--andes-color-muted-foreground`, `--andes-color-popover`, `--andes-color-popover-foreground`, `--andes-color-primary`, `--andes-color-primary-foreground`, `--andes-color-primary-text`, `--andes-color-success`, `--andes-color-success-text`, `--andes-color-warning`, `--andes-color-warning-foreground`, `--andes-color-warning-hover`, `--andes-command-border`, `--andes-command-list-max-height`, `--andes-control-height-md`, `--andes-control-height-sm`, `--andes-control-radius-md`, `--andes-em-0-04`, `--andes-em-0-1`, `--andes-em-0-125`, `--andes-em-0-15`, `--andes-em-0-75`, `--andes-em-0-85`, `--andes-em-0-875`, `--andes-em-0-9`, `--andes-font-family`, `--andes-font-family-mono`, `--andes-font-size-sm`, `--andes-font-size-xs`, `--andes-font-weight-bold`, `--andes-font-weight-semibold`, `--andes-kbd-bg`, `--andes-kbd-border`, `--andes-kbd-color`, `--andes-motion-duration-fast`, `--andes-motion-duration-mid`, `--andes-px-1`, `--andes-px-12`, `--andes-px-2`, `--andes-px-24`, `--andes-px-3`, `--andes-px-4`, `--andes-px-6`, `--andes-px-600`, `--andes-px-8`, `--andes-radius-full`, `--andes-radius-lg`, `--andes-radius-md`, `--andes-radius-sm`, `--andes-radius-xl`, `--andes-rich-text-background`, `--andes-rich-text-block-gap`, `--andes-rich-text-border-color`, `--andes-rich-text-chip-background`, `--andes-rich-text-chip-border`, `--andes-rich-text-chip-color`, `--andes-rich-text-code-background`, `--andes-rich-text-code-color`, `--andes-rich-text-divider-color`, `--andes-rich-text-font-size`, `--andes-rich-text-foreground`, `--andes-rich-text-indent`, `--andes-rich-text-line-height`, `--andes-rich-text-link-color`, `--andes-rich-text-logic-color`, `--andes-rich-text-padding`, `--andes-rich-text-page-background`, `--andes-rich-text-placeholder-color`, `--andes-rich-text-quote-border-color`, `--andes-rich-text-quote-color`, `--andes-rich-text-radius`, `--andes-rich-text-table-border`, `--andes-rich-text-toolbar-background`, `--andes-rich-text-toolbar-border-color`, `--andes-rich-text-toolbar-gap`, `--andes-rich-text-toolbar-padding`, `--andes-rich-text-toolbar-row-gap`, `--andes-rich-text-toolbar-separator`, `--andes-rte-brand-background`, `--andes-rte-brand-canvas`, `--andes-rte-brand-font`, `--andes-rte-brand-heading-font`, `--andes-rte-brand-link`, `--andes-rte-brand-muted`, `--andes-rte-brand-primary`, `--andes-rte-brand-text`, `--andes-rte-button-background`, `--andes-rte-button-color`, `--andes-rte-button-radius`, `--andes-rte-email-width`, `--andes-rte-page-height`, `--andes-rte-page-margin`, `--andes-rte-page-margin-inline`, `--andes-rte-page-margin-top`, `--andes-rte-page-width`, `--andes-rte-region-padding`, `--andes-shadow-lg`, `--andes-shadow-sm`, `--andes-size-0-25`, `--andes-size-0-5`, `--andes-size-0-75`, `--andes-size-1`, `--andes-size-1-25`, `--andes-size-1-5`, `--andes-size-10`, `--andes-size-12`, `--andes-size-128`, `--andes-size-144`, `--andes-size-16`, `--andes-size-160`, `--andes-size-18`, `--andes-size-2`, `--andes-size-2-5`, `--andes-size-2-75`, `--andes-size-24`, `--andes-size-26`, `--andes-size-3`, `--andes-size-3-25`, `--andes-size-3-5`, `--andes-size-4`, `--andes-size-4-5`, `--andes-size-40`, `--andes-size-48`, `--andes-size-5`, `--andes-size-5-5`, `--andes-size-56`, `--andes-size-6`, `--andes-size-64`, `--andes-size-7`, `--andes-size-72`, `--andes-size-8`, `--andes-size-80`, `--andes-size-9`, `--andes-size-90`, `--andes-size-96`, `--andes-space-1`, `--andes-space-2`, `--andes-space-3`, `--andes-space-4`, `--andes-swatch-0f172a`, `--andes-swatch-15-23-42-12`, `--andes-swatch-2563eb`, `--andes-swatch-5f6f86`, `--andes-swatch-cbd5e1`, `--andes-swatch-e2e8f0`, `--andes-swatch-f1f5f9`, `--andes-swatch-white`, `--andes-toolbar-gap`, `--andes-toolbar-padding`, `--andes-toolbar-row-gap`, `--andes-toolbar-separator`, `--andes-z-index-raised`, `--andes-z-index-raised-high`
