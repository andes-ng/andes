import type { TemplateRef } from '@angular/core';

import type { AndesStyleMap } from '../semantic-style';

/**
 * `success`, `error`, `info`, `warning` and `processing` draw a tinted status glyph. `403`,
 * `404` and `500` draw a calm line illustration for the matching error page.
 */
export type AndesResultStatus =
  | 'success'
  | 'error'
  | 'info'
  | 'warning'
  | 'processing'
  | '403'
  | '404'
  | '500';

/** `alert` interrupts assistive tech right away; `status` waits for a pause. */
export type AndesResultRole = 'alert' | 'status';

export type AndesResultTitleLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Context handed to the `icon`, `title` and `subTitle` templates. */
export interface AndesResultTemplateContext {
  $implicit: AndesResultStatus;
  status: AndesResultStatus;
}

/** Text inputs take a plain string for the common case and a template for rich content. */
export type AndesResultContent =
  string | TemplateRef<AndesResultTemplateContext> | null | undefined;

/**
 * The parts `classNames` and `styles` reach: the panel (`root`), the status visual (`icon`), the
 * `title`, the `subtitle`, the actions row (`extra`) and the projected `body`.
 */
export type AndesResultPart =
  'root' | 'icon' | 'title' | 'subtitle' | 'extra' | 'body';

/** The state a `classNames` / `styles` function sees. */
export interface AndesResultStyleInfo {
  readonly props: {
    readonly status: AndesResultStatus;
    readonly compact: boolean;
  };
}

/** One class string per part. */
export type AndesResultClassNames = Partial<Record<AndesResultPart, string>>;

/** One style map per part; a bare number is pixels. */
export type AndesResultStyles = Partial<Record<AndesResultPart, AndesStyleMap>>;

/** `classNames` as an object, or as a function of the resolved state. */
export type AndesResultClassNamesInput =
  | AndesResultClassNames
  | ((info: AndesResultStyleInfo) => AndesResultClassNames);

/** `styles` as an object, or as a function of the resolved state. */
export type AndesResultStylesInput =
  AndesResultStyles | ((info: AndesResultStyleInfo) => AndesResultStyles);
