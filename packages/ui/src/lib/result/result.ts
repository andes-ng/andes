import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  TemplateRef,
} from '@angular/core';
import clsx from 'clsx';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideInfo,
  lucideLoaderCircle,
  lucideTriangleAlert,
  lucideX,
} from '@ng-icons/lucide';

import { resolveSemantic, toStyleMap } from '../semantic-style';
import type {
  AndesResultClassNamesInput,
  AndesResultContent,
  AndesResultPart,
  AndesResultRole,
  AndesResultStatus,
  AndesResultStyleInfo,
  AndesResultStylesInput,
  AndesResultTemplateContext,
  AndesResultTitleLevel,
} from './result-types';

export type * from './result-types';

const ILLUSTRATED: readonly AndesResultStatus[] = ['403', '404', '500'];

/**
 * Failures that need attention right now are announced assertively; everything else (a finished
 * job, a missing page, a refused permission the user already knows about) is polite. A route
 * that renders a result on load should not shout over the page title.
 */
const ASSERTIVE: readonly AndesResultStatus[] = ['error', '500'];

/**
 * Outcome of an operation or a page: a status glyph (or an illustration for 403 / 404 / 500), a
 * title, a sub title, an optional body block and a row of follow-up actions.
 *
 * `icon` takes a template that replaces the visual, or `false` for none. `classNames` and
 * `styles` reach each part.
 *
 * Slots: `[slot=title]`, `[slot=subtitle]`, `[slot=extra]` (actions) and the default slot for
 * the body. Each text input wins over its slot.
 */
@Component({
  selector: 'andes-result',
  viewProviders: [
    provideIcons({
      lucideCheck,
      lucideInfo,
      lucideLoaderCircle,
      lucideTriangleAlert,
      lucideX,
    }),
  ],
  imports: [NgIcon, NgTemplateOutlet],
  templateUrl: './result.html',
  styleUrl: './result.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    // `role` and `title` are inputs here: forwarded to the inner element in the template, so
    // the host must not carry them too (a second live region, a hover tooltip over the page).
    '[attr.role]': 'null',
    '[attr.title]': 'null',
  },
})
export class AndesResult {
  readonly status = input<AndesResultStatus>('info');
  readonly title = input<AndesResultContent>(undefined);
  readonly subTitle = input<AndesResultContent>(undefined);
  /** A template replaces the built-in glyph or illustration; `false` draws no visual. */
  readonly icon = input<
    TemplateRef<AndesResultTemplateContext> | false | undefined
  >(undefined);
  /** Overrides the role derived from the status. */
  readonly role = input<AndesResultRole | undefined>(undefined);
  /** The title is exposed as a heading of this level. */
  readonly titleLevel = input<AndesResultTitleLevel>(2);
  /** Tighter padding, for a result placed inside a card or a panel. */
  readonly compact = input(false, { transform: booleanAttribute });

  /**
   * Classes for each part (`root`, `icon`, `title`, `subtitle`, `extra`, `body`), as an object
   * or a function of `{ props }`. They add to the classes the parts already have.
   */
  readonly classNames = input<AndesResultClassNamesInput | undefined>(
    undefined,
  );
  /** Inline styles for each part, as an object or a function of `{ props }`. */
  readonly styles = input<AndesResultStylesInput | undefined>(undefined);

  protected readonly customIcon = computed(() => this.icon() || null);

  protected readonly resolvedRole = computed<AndesResultRole>(
    () =>
      this.role() ?? (ASSERTIVE.includes(this.status()) ? 'alert' : 'status'),
  );

  protected readonly templateContext = computed(
    (): AndesResultTemplateContext => ({
      $implicit: this.status(),
      status: this.status(),
    }),
  );

  private readonly styleInfo = computed<AndesResultStyleInfo>(() => ({
    props: { status: this.status(), compact: this.compact() },
  }));

  private readonly ownClasses = computed(
    () => resolveSemantic(this.classNames(), this.styleInfo()) ?? {},
  );

  protected readonly classes = computed(() =>
    clsx(
      'andes-result',
      `andes-result--${this.status()}`,
      this.compact() && 'andes-result--compact',
      this.ownClasses().root,
    ),
  );

  /** The whole class list of each part below the root. */
  protected readonly partClasses = computed(() => {
    const own = this.ownClasses();
    const illustration =
      this.icon() === undefined && ILLUSTRATED.includes(this.status());
    return {
      icon: clsx(
        'andes-result__visual',
        illustration && 'andes-result__visual--illustration',
        own.icon,
      ),
      title: own.title ?? '',
      subtitle: own.subtitle ?? '',
      extra: own.extra ?? '',
      body: own.body ?? '',
    };
  });

  protected readonly styleMaps = computed(() => {
    const own = resolveSemantic(this.styles(), this.styleInfo()) ?? {};
    const map = (part: AndesResultPart) => toStyleMap(own[part]);
    return {
      root: map('root'),
      icon: map('icon'),
      title: map('title'),
      subtitle: map('subtitle'),
      extra: map('extra'),
      body: map('body'),
    };
  });

  protected asTemplate(
    content: AndesResultContent,
  ): TemplateRef<AndesResultTemplateContext> | null {
    return content instanceof TemplateRef ? content : null;
  }

  protected asText(content: AndesResultContent): string {
    return typeof content === 'string' ? content : '';
  }
}
