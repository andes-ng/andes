# Template engine

Templates with variables for notifications (email, push, in-app, text) and documents (print to
PDF). Plain TypeScript with no runtime dependency and no Angular: it runs in the browser, in a
worker and on a server. It never evaluates code (`eval`, `new Function` or a pattern built from
data are not used), so templates written by users are safe to render.

```ts
import { andesRenderTemplate } from '@andes-ng/ui';

andesRenderTemplate(
  '<p>Hi {{ user.name }}, you owe {{ total | currency:"PEN" }}</p>',
  {
    user: { name: 'Ana' },
    total: 1234.5,
  },
  { locale: 'es-PE' },
);
// <p>Hi Ana, you owe S/ 1,234.50</p>
```

## Syntax

| Write                                                    | Meaning                                                                    |
| -------------------------------------------------------- | -------------------------------------------------------------------------- |
| `{{ user.name }}`                                        | A value, escaped for where it lands.                                       |
| `{{ items[0].price }}`, `{{ items[-1] }}`                | List items from the start or the end; `{{ items.length }}` counts them.    |
| `{{ row['first name'] }}`                                | A field whose name is not a plain word.                                    |
| `{{ user.address?.city }}`                               | `?.` marks a value that may be missing: it is never reported as missing.   |
| `{{ total \| currency:'USD' }}`                          | A formatter with arguments (`:` or `,` between them); formatters chain.    |
| `{{ nickname ?? 'friend' }}`                             | A fallback for a missing or null value.                                    |
| `{{ nickname \| default:'friend' }}`                     | A fallback for a missing, null or empty value.                             |
| `{{{ trusted.html }}}` or `{{& trusted.html }}`          | Written without escaping (turn off with `allowRaw: false`).                |
| `{{#if a > 5 and not b}}…{{else if c}}…{{else}}…{{/if}}` | Conditions: `== != < <= > >=`, `and or not` (or `&& \|\| !`), parentheses. |
| `{{#unless done}}…{{/unless}}`                           | Renders when the condition is false.                                       |
| `{{#each items as item, i}}…{{else}}empty{{/each}}`      | A loop; `i` is the index (the key for an object).                          |
| `@index @number @first @last @length @key`               | Loop helpers; `@root.x` reads the top-level data, `this` the current item. |
| `{{#with customer as c}}…{{else}}…{{/with}}`             | A scope on one value, or the `else` when it is missing.                    |
| `{{> footer}}`, `{{> line item}}`                        | A partial from `options.partials`, optionally with its own context.        |
| `{{! note }}`, `{{!-- note with }} --}}`                 | Comments, never rendered.                                                  |
| `{{~ x ~}}`                                              | Trims the whitespace before / after the tag.                               |
| `\{{`                                                    | Literal braces.                                                            |

A block tag alone on its line removes that line, so plain-text templates do not fill with blank
lines (`standaloneLines: false` keeps them). An empty list, `''`, `0`, `false`, `null` and missing
values are false in conditions.

## Rendering

`andesRenderTemplate(template, data, options)` returns a string; `andesRenderTemplateDetailed` also returns
`missing` (the variables the data did not have) and `warnings` (values replaced for safety). The
template is source text or a tree from `andesParseTemplate`.

| Option                                       | Default                                               | Effect                                                                 |
| -------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------- |
| `escape`                                     | `html`                                                | `html` (by context), `attr`, `url`, `text`, `markdown`, `none`.        |
| `missing`                                    | `empty`                                               | `empty`, `keep` (the tag), `placeholder` (`[path]`), `error` (throws). |
| `placeholder`                                | `[path]`                                              | The text `placeholder` writes.                                         |
| `locale`, `timeZone`, `currency`, `now`      | `en`, runtime, `USD`, now                             | Used by the formatters.                                                |
| `formatters`                                 |                                                       | Custom formatters (functions or definitions), merged over built-ins.   |
| `partials`                                   |                                                       | Templates `{{> name}}` can include.                                    |
| `urlPolicy`, `imagePolicy`                   | http(s), mailto, tel, relative; https and data images | Allowed links and images.                                              |
| `maxIterations`, `maxOutputSize`, `maxDepth` | 10 000, 1 000 000, 32                                 | Limits that stop a runaway render.                                     |

### Escaping by context

In `html` mode the engine follows the template markup and escapes each value for its spot: HTML
text and quoted attributes are entity-escaped; an unquoted attribute value has every non
alphanumeric character escaped; a value at the start of `href`, `src` and other URL attributes
must use an allowed scheme (`javascript:` and friends, even with tabs or mixed case, become
`about:invalid#blocked`), images follow the image policy; a value later in a URL is encoded until
the scheme is settled; `style` values must be plain CSS values; values in `<script>` and in `on*`
handlers are left out. Each replacement is reported in `warnings`. Paths can never reach
`__proto__`, `constructor` or `prototype`, only own properties are read, and functions in the data
are never called.

## Formatters

`upper`, `lower`, `capitalize`, `titleCase`, `trim`, `truncate:n:ellipsis`, `replace:a:b`,
`prefix:x`, `suffix:x`, `default:x`, `number[:digits|'compact'|'integer']`,
`currency[:code[:display]]`, `percent[:digits]`, `round[:digits]`, `date[:style|'iso']`,
`time[:style]`, `datetime[:dateStyle[:timeStyle]]`, `relativeTime[:unit]`,
`list[:'conjunction'|'disjunction'|'unit'[:style]]`, `join[:separator]`, `first`, `last`,
`length`, `plural:one:other[:few[:many[:two[:zero]]]]` (`#` is the count), `pluralize:noun[:plural]`,
`yesno[:yes[:no]]`, `json[:indent]`, `escape`, `url`, `safeUrl`, `nl2br`, `stripTags`.

A custom formatter is a function `(value, args, context) => result` or a definition with
`format`, `input` and `output` types, `minArgs`, `maxArgs`, `description` and `example`, which
validation and pickers use. Return `andesMarkSafeHtml(html)` for trusted markup.

## Variables, schema and validation

- `andesExtractVariables(template)` lists each path used (`items[].price` for `item.price` inside
  `{{#each items as item}}`), whether it is required (no fallback, no `?.`, no `{{#if}}` guarding
  it), the type its use implies (`currency` means a number, `#each` a list, an `href` a URL) and
  where it appears. `andesVariablesToSchema` turns that list into a starting schema.
- An `AndesTemplateSchema` maps names to `{ type, label, description, required, example, default,
items, properties, open, group }`, with types `text`, `number`, `boolean`, `date`, `list`,
  `object`, `image`, `url`.
- `andesValidateTemplate(template, schema)` returns issues `{ severity, code, message, start, end,
path }`: syntax errors and unbalanced blocks, unknown variables (with a suggestion), properties
  read from a value without them, `#each` over a non-list, unknown formatters, wrong argument
  counts, formatters given the wrong type, unreachable branches, raw output, unknown partials and
  required schema variables never used.
- `andesSampleDataFromSchema(schema)` makes preview data from examples, defaults, types and names.

## Editors

`andesParseTemplate(source, { tolerant: true })` returns the tree with `errors` instead of throwing; a
broken tag stays as text. Every node and expression has a `loc` with offset, line and column.
`andesPrintTemplate(ast)` writes the tree back (text as typed, tags in a canonical spelling), and
`andesParseTemplateExpression` / `andesPrintTemplateExpression` work on one expression, e.g. a chip.

## Outputs

- `andesRenderHtml`, `andesRenderPlainText`, `andesRenderMarkdown`: the render with `brand.*` and `system.*` filled.
- `andesRenderEmailHtml({ subject, preheader, body, text?, styles?, layout? }, data, options)`: a
  table-based branded email (logo, card, footer with address, social links and unsubscribe link),
  styles inlined from a selector map, URLs made absolute with `baseUrl`, images given `alt`,
  `border` and block display, the subject, the preview text and a text alternative made with
  `andesHtmlToText`.
- `andesRenderNotification({ email, text, push, inApp }, data, options)`: every channel at once; push is
  plain text cut to its limits.
- `andesRenderDocument({ title, body, header, footer, page, pageNumbers, css }, data, options)`: a
  complete HTML document for the browser's print to PDF with `@page` size, orientation and
  margins, a header and a footer repeated on every page, page numbers, table headers repeated
  across pages and `.page-break`, `.keep-together` and `.num` helpers.
- `AndesTemplateOutputAdapter` and `andesRenderDocumentWith(adapter, …)`: plug in a PDF or word-processing
  library (or a headless browser on a server) without adding it to this package.

## Templates, brands and locales

`AndesTemplate` is the record a template is stored as (`id`, `name`, `channel`, `locale`,
`subject`, `body`, `variables`, `brand`, `version`). `andesDiffTemplates` and `andesDiffTemplateLines`
compare versions, `andesNextTemplateVersion` saves a change, `andesResolveTemplateLocale` picks the best
translation (`es-PE`, then `es`, a sibling such as `es-MX`, the fallbacks, the default), and
`andesTemplateDirection` tells right-to-left locales. `andesResolveBrand` turns a brand into `brand.*`
variables (logo, colors, fonts, footer, address, social links), `andesSystemVariables` builds
`system.*` (`now`, `year`, `today`, `locale`, `direction`, `unsubscribeUrl`…), and
`andesWithTemplateContext` adds both over the data, which can never override them.
