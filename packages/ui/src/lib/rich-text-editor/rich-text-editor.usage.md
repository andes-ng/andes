## Use it for

Writing text that keeps its formatting: comments, messages of a channel, emails and documents with variables,
templates, images and tables.

## Not for

- Plain text of several lines: `andes-textarea`.
- A single line of text: `andes-input`.

## Example

```html
<andes-rich-text-editor aria-label="Description" [(value)]="description" />
```

## Documents

`mode="document"` edits a page. `showOutline` lists its headings beside it and takes the reader to one; it is off by
default. `watermark` stamps the application's own text over the preview. `print()` writes the document without it; a
download hands it to the converter.

```html
<andes-rich-text-editor
  aria-label="Contract"
  mode="document"
  showOutline
  [watermark]="notice"
  [preview]="reviewing"
  [(value)]="contract"
/>
```

## Previews of a message

The preview of a channel or of an email sits beside the text, which stays editable, on a line the reader can move; on a
narrow editor they stack.

## The "/" menu

A "/" at the start of a line or after a space lists the blocks the editor allows (its channel, its policy and its
toolbar decide which), filtered as the writer types; it stays closed in addresses, code, table cells and read-only
editors. Escape leaves the "/" in the text. `slashMenu` turns it off, or adds and removes entries:

```ts
readonly slash = (own: readonly AndesCommandEntry[]) => [
  ...own,
  { value: 'app:sign-off', label: 'Add the sign-off', action: () => this.sign() },
];
```

```html
<andes-rich-text-editor aria-label="Notes" [slashMenu]="slash" />
```

## Links

Resting the pointer on a link of the text, or reaching it with the keyboard in a read-only editor, shows where it
leads.

## Find and replace

Ctrl or Cmd+F with the focus in the editor, or `'find'` in the toolbar, opens a bar that marks every match and walks
them with Enter and Shift+Enter. It matches case and whole words when asked, replaces one or all (all of them is one
undo step) and closes with Escape. A read-only editor searches but does not replace. The marks are drawn over the text:
they are not part of the value. Each header and footer region is searched on its own. Unless it matches case, what is replaced keeps its capitals: all upper case
or an initial capital. Its texts are the `find...`
entries of `labels`.

## Table cells

Select a block of cells by dragging, with Shift and a click, or with Shift and the arrows; the table bar and the context
menu then merge it, and a merged cell offers to split again. Merging keeps the text of every cell, and each action is
one undo step. A repeated row cannot be merged with other rows. `colspan` and `rowspan` are kept in the value, paste,
email and print; Markdown and plain text write the covered places as empty cells.

## Text size

```html
<andes-rich-text-editor aria-label="Notes" [fontSizes]="[12, 14, 18, 24]" />
```

The control shows only when `fontSizes` lists sizes, in pixels. Its first entry takes the size off. Sizes are kept from
8 to 96 pixels in the value, paste, email and print; a paste into an editor with no list, and channels that cannot carry
them, drop them.

## Downloading as Word or PDF

The library converts nothing and requests nothing. The application gives a converter per format, usually a call to its
own server, and the toolbar offers "Download Word" and "Download PDF" for the formats given. A toolbar you spell out
shows them only when it lists `'downloadWord'` and `'downloadPdf'`; `download('pdf', data)` starts one from your own
button.

```ts
readonly converters: AndesRichTextConverters = {
  pdf: async (request, { signal }) => {
    const response = await fetch('/api/documents/convert', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
      signal,
    });
    if (!response.ok) throw new Error(`Conversion failed (${response.status})`);
    return response.blob();
  },
};
```

```html
<andes-rich-text-editor
  aria-label="Contract"
  mode="document"
  [converters]="converters"
  [(value)]="contract"
/>
```

The request holds the format, a self-contained HTML page with the content, the title and a safe file name, the page
size and margins in millimetres, the header and footer as separate HTML (with `{{ system.page }}` and
`{{ system.pages }}` left for page numbers), those of a different first page, the watermark lines and the language.
Variables are merged as the preview shows them when there is `previewData` or the preview is on, and stay as tokens
otherwise. A converter returns a `Blob`, or an address to download from: `https:`, `blob:` or the application's own
origin. Another origin has to answer with `Content-Disposition: attachment`, and opens in a new tab otherwise. While it
works the editor shows progress and a cancel button, which aborts `signal`; a failure shows an error and "Try again".

The request comes from a browser, so the server treats it as untrusted, whatever the editor already removed:

- Require the application's authentication, and limit the body size, the number of pages and the time of one
  conversion.
- Render with scripting off and no network access. Where images must be fetched, allow only a list of hosts, and never
  private, loopback or link-local addresses, redirects included.
- Give the renderer no access to local files, run it without privileges and apart from other data, and delete its
  temporary files.
- Escape the title and the watermark wherever they are written as markup, and set the file name from your own rules.
- Answer an error with a status code; the editor shows its own message, not the server's.

## Version history

```html
<andes-rich-text-editor
  aria-label="Offer"
  [(value)]="offer"
  [versions]="versions()"
  [versionsLoading]="loading()"
  (versionSave)="save($event)"
  (versionRestore)="log($event)"
/>
```

Nothing shows while `versions` is `null`. The application keeps the versions: the editor stores and requests nothing.
`versionSave` carries the optional name and the text in the editor's `format`; add the stored version, with its id, date
and author, to the list. The panel lists them (a drawer on a narrow window), shows one as read-only text or as the lines
added and removed since, and restores it after asking, in one undo step, cleaned like any other input. A read-only
editor offers no restore. Dates follow `locale`. The comparison is of the plain text, so a change of format alone shows
no difference, and the header and footer of a document are not part of a version. A toolbar you spell out shows the
control only when it lists `'versions'`; `openVersions()` opens the panel from your own button.

## Objects and shortcuts

Images, tables, variables and other objects offer their actions in a floating bar and in a context menu (right click or
Shift+F10). On a narrow window the forms of those objects open in a drawer. The tooltips of the toolbar show the
shortcuts as key caps.
