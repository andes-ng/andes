# anchor

## Use it for

A table of contents for the sections of one long page: it highlights the section being read and scrolls to a section on click. The links come from `items`, from projected `andes-anchor-link` elements or from the headings of the content (`headingsFrom`).

## Not for

- Switching between views where only one shows: `andes-tabs`.
- The path to the current page: `andes-breadcrumb`.
- Navigation between pages of an application: `andes-dropdown-menu` or the application's own navigation.

## Import

```ts
import { AndesAnchor, AndesAnchorLink } from '@andes-ng/ui';
```

## Example

```html
<andes-anchor
  label="On this page"
  [headingsFrom]="article"
  [offsetTop]="64"
  [compactBelow]="768"
  showProgress
  collapseNested
/>
<article #article>
  <h2>Summary</h2>
  <h2>Order lines</h2>
  <h3>Taxes</h3>
</article>
```

## API

### `AndesAnchor`

Selector: `andes-anchor`

Table-of-contents navigation that follows the page: the link of the section being read is
highlighted, clicking a link scrolls its section into view, and an ink bar slides to the
active link.

Supply `items`, point `headingsFrom` at the content, or project `andes-anchor-link` elements
(they can be nested).

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | input | `AndesAnchorItem[]` | `[]` | Data-driven links; the projected `andes-anchor-link` elements are added after these. |
| `headingsFrom` | input | `AndesAnchorContainer` | `undefined` | Builds links from the headings inside this element, after those of `items`, and keeps them up to date with the content. Takes the same references as `container`. |
| `headingSelector` | input | `string` | `'h2, h3'` | Which elements of `headingsFrom` become links; the heading level gives the nesting. |
| `activeLink` | two-way | `string \| undefined` | `undefined` | `href` of the highlighted link. Two-way: set it to highlight a link yourself. |
| `direction` | input | `AndesAnchorDirection` | `'vertical'` | — |
| `label` | input | `string` | `'On this page'` | Accessible name of the navigation landmark. |
| `offsetTop` | input | `number` | `0` | Distance, in pixels, from the top of the container at which a section counts as reached. |
| `bounds` | input | `number` | `5` | Extra tolerance, in pixels, when deciding that a section has been reached. |
| `targetOffset` | input | `number \| undefined` | `undefined` | Where a clicked section lands, from the top of the container. Defaults to `offsetTop`. |
| `container` | input | `AndesAnchorContainer` | `undefined` | Scroll container that holds the sections; the window when omitted. |
| `affix` | input | `boolean` | `false` | Keeps the anchor in view with sticky positioning at `offsetTop`. |
| `updateHash` | input | `boolean` | `false` | Writes the clicked link's hash into the address bar. |
| `hashHistory` | input | `AndesAnchorHashHistory` | `'replace'` | Whether the hash replaces the current history entry or adds a new one. |
| `smooth` | input | `boolean` | `true` | Scrolls smoothly (always instant under `prefers-reduced-motion`). |
| `focusTarget` | input | `boolean` | `true` | Moves keyboard focus to the section after a click so reading continues from there. |
| `showProgress` | input | `boolean` | `false` | Fills the indicator line with how far the container has been read. |
| `collapseNested` | input | `boolean` | `false` | Keeps only the nested links of the branch being read open. |
| `compactBelow` | input | `number \| undefined` | `undefined` | On viewports narrower than this many pixels the list becomes a compact selector that shows the section being read and opens the links on demand. |
| `changed` | output | `string \| undefined` | — | Emits the `href` of the newly highlighted link. |
| `clicked` | output | `AndesAnchorClickEvent` | — | Emits for every link activation, before scrolling; call `preventDefault()` to cancel it. |

Content slots: `default`

### `AndesAnchorLink`

Selector: `andes-anchor-link`

A link inside an `andes-anchor`. Nest links to build a hierarchy:

```html
<andes-anchor-link href="#guide" title="Guide">
  <andes-anchor-link href="#guide-setup" title="Setup" />
</andes-anchor-link>
```

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `href` | input | `string` | `required` | — |
| `title` | input | `string` | `''` | — |
| `target` | input | `string \| undefined` | `undefined` | — |

Content slots: `default`

## Types

```ts
interface AndesAnchorClickEvent {
  event: MouseEvent;
  link: AndesAnchorLinkRef;
}

type AndesAnchorContainer =
  | Window
  | HTMLElement
  | ElementRef<HTMLElement>
  | string
  | (() => Window | HTMLElement | null | undefined)
  | null
  | undefined;

type AndesAnchorDirection = 'vertical' | 'horizontal';

type AndesAnchorHashHistory = 'replace' | 'push';

interface AndesAnchorItem {
  key: string;
  href: string;
  title: string;
  target?: string;
  /** Nested links; shown as an indented group in vertical anchors, flattened in horizontal ones. */
  children?: AndesAnchorItem[];
}

interface AndesAnchorLinkRef {
  href: string;
  title: string;
  target?: string | undefined;
}
```

## Tokens it reads

`--andes-anchor-offset-top`, `--andes-color-border`, `--andes-color-focus-ring`, `--andes-color-foreground`, `--andes-color-primary`, `--andes-color-primary-ghost`, `--andes-color-primary-text`, `--andes-font-family`, `--andes-motion-duration-mid`, `--andes-motion-ease-in-out`, `--andes-motion-ease-out`, `--andes-px-1`, `--andes-px-2`, `--andes-radius-sm`, `--andes-size-1`, `--andes-size-2`, `--andes-size-4`, `--andes-size-6`, `--andes-size-8`, `--andes-text-font-size`, `--andes-text-line-height`, `--andes-z-index-raised`
