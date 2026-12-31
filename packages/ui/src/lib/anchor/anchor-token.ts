import { InjectionToken, type Signal } from '@angular/core';

export interface AndesAnchorLinkRef {
  href: string;
  title: string;
  target?: string | undefined;
}

export interface AndesAnchorItem {
  key: string;
  href: string;
  title: string;
  target?: string;
  /** Nested links; shown as an indented group in vertical anchors, flattened in horizontal ones. */
  children?: AndesAnchorItem[];
}

export interface AndesAnchorClickEvent {
  event: MouseEvent;
  link: AndesAnchorLinkRef;
}

/** What a projected link needs from the anchor that contains it. */
export interface AndesAnchorHost {
  readonly activeLink: Signal<string | undefined>;
  readonly direction: Signal<'vertical' | 'horizontal'>;
  readonly collapseNested: Signal<boolean>;
  handleClick(event: MouseEvent, link: AndesAnchorLinkRef): void;
}

export const ANDES_ANCHOR = new InjectionToken<AndesAnchorHost>('ANDES_ANCHOR');
