import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  Renderer2,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpRight } from '@ng-icons/lucide';

import { AndesLinkAnchor } from './link-anchor';
import { AndesText } from './text';
import {
  AndesTypographyCopyConfig,
  AndesTypographyEllipsisConfig,
  AndesTypographyFeature,
  AndesTypographySize,
  AndesTypographyType,
  featureAttribute,
} from './typography-types';

/**
 * An anchor with the typography treatment: link colour, external-link affordance, a disabled
 * state, and the same truncation and copy button as `andes-text` (the label is an `andes-text`
 * inside, so they behave identically). An `a[andesLinkAnchor]` inside replaces the anchor it
 * draws, for navigation inside the application.
 */
@Component({
  selector: 'andes-link',
  viewProviders: [provideIcons({ lucideArrowUpRight })],
  imports: [NgIcon, AndesText],
  templateUrl: './link.html',
  styleUrl: './link.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'link',
    '[attr.data-type]': 'type() ?? null',
    '[attr.data-disabled]': 'disabled() ? "" : null',
  },
})
export class AndesLink {
  readonly href = input<string | undefined>(undefined);
  readonly target = input<string | undefined>(undefined);
  readonly rel = input<string | undefined>(undefined);
  readonly download = input<string | boolean | undefined>(undefined);
  /**
   * Opens in a new tab with `noopener noreferrer` and shows an arrow glyph. An explicit
   * `target` or `rel` still wins.
   */
  readonly external = input(false, { transform: booleanAttribute });
  /** Announced for external links, in the user's language. */
  readonly externalLabel = input('(opens in a new tab)');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly type = input<AndesTypographyType | undefined>(undefined);
  readonly size = input<AndesTypographySize>('md');
  readonly ellipsis = input<
    AndesTypographyFeature<AndesTypographyEllipsisConfig>,
    boolean | AndesTypographyEllipsisConfig | string | null | undefined
  >(false, { transform: featureAttribute });
  readonly expanded = model(false);
  readonly copyable = input<
    AndesTypographyFeature<AndesTypographyCopyConfig>,
    boolean | AndesTypographyCopyConfig | string | null | undefined
  >(false, { transform: featureAttribute });
  readonly copied = output<string>();
  readonly truncated = output<boolean>();

  protected readonly anchor = contentChild(AndesLinkAnchor, {
    read: ElementRef<HTMLAnchorElement>,
  });

  protected readonly resolvedTarget = computed(
    () => this.target() ?? (this.external() ? '_blank' : null),
  );

  protected readonly resolvedRel = computed(() => {
    const rel = this.rel();
    if (rel !== undefined) {
      return rel;
    }
    return this.resolvedTarget() === '_blank' ? 'noopener noreferrer' : null;
  });

  protected readonly resolvedDownload = computed(() => {
    const value = this.download();
    return value === true || value === '' ? '' : value ? value : null;
  });

  constructor() {
    // Written on the element, so the directive on it needs nothing public.
    const renderer = inject(Renderer2);
    effect(() => {
      const anchor = this.anchor()?.nativeElement;
      if (!anchor) {
        return;
      }
      if (this.disabled()) {
        renderer.setAttribute(anchor, 'aria-disabled', 'true');
        renderer.setAttribute(anchor, 'tabindex', '-1');
      } else {
        renderer.removeAttribute(anchor, 'aria-disabled');
        renderer.removeAttribute(anchor, 'tabindex');
      }
    });

    // A router listens on the projected anchor itself, so a disabled link has to stop the
    // click on its way down, before the anchor hears it.
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const block = (event: Event) => {
      if (this.anchor() && this.disabled()) {
        this.onClick(event);
      }
    };
    host.addEventListener('click', block, true);
    inject(DestroyRef).onDestroy(() =>
      host.removeEventListener('click', block, true),
    );
  }

  protected onClick(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
}
