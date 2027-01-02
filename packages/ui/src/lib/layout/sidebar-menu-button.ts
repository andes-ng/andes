import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  signal,
  ViewEncapsulation,
} from '@angular/core';

import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';

import { AndesTooltip, AndesTooltipTrigger } from '../tooltip';
import { AndesSidebarMenuItem } from './sidebar-parts';
import { AndesSidebarProvider } from './sidebar-provider';

export type AndesSidebarMenuButtonSize = 'sm' | 'md' | 'lg';
export type AndesSidebarMenuButtonVariant = 'default' | 'outline';

/**
 * An entry of a sidebar menu: a `<button>`, or an `<a>` when `href` is set. Project an icon and a
 * label; the label is clipped while the sidebar is collapsed to icons, where `tooltip` shows it on
 * hover and keyboard focus (its text should match the label).
 *
 * `active` highlights the current page and sets `aria-current="page"` on links. On a narrow
 * viewport, following a link closes the sidebar overlay.
 *
 * `[(expanded)]` makes a button fold the `andes-sidebar-menu-sub` of its item; pressed on the
 * icon rail it opens the sidebar so the entries can be reached.
 */
@Component({
  selector: 'andes-sidebar-menu-button',
  imports: [AndesTooltip, AndesTooltipTrigger, NgIcon, NgTemplateOutlet],
  viewProviders: [provideIcons({ lucideChevronRight })],
  templateUrl: './sidebar-menu-button.html',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'andes-sidebar-menu-button',
    'data-slot': 'sidebar-menu-button',
    // Forwarded to the real control; the host is not interactive.
    '[attr.aria-label]': 'null',
  },
})
export class AndesSidebarMenuButton {
  private readonly provider = inject(AndesSidebarProvider);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly item = inject(AndesSidebarMenuItem, { optional: true });

  readonly href = input<string | undefined>(undefined);
  readonly target = input<string | undefined>(undefined);
  readonly active = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly size = input<AndesSidebarMenuButtonSize>('md');
  readonly variant = input<AndesSidebarMenuButtonVariant>('default');
  /** Folds the item's submenu (buttons only); leave unset for a plain button. */
  readonly expanded = model<boolean | undefined>(undefined);
  /** Text shown beside the icon rail while collapsed. */
  readonly tooltip = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });

  protected readonly tipSide = signal<'left' | 'right'>('right');

  /** The tooltip only exists while the label is clipped: on desktop, collapsed to icons. */
  protected readonly tipEnabled = computed(
    () =>
      !!this.tooltip() &&
      this.provider.mode() === 'icon' &&
      !this.provider.isMobile(),
  );

  constructor() {
    effect(() => {
      const expanded = this.expanded();
      if (expanded !== undefined) {
        this.item?.expanded.set(expanded);
      }
    });
  }

  protected toggleSubmenu(): void {
    const expanded = this.expanded();
    if (expanded === undefined) {
      return;
    }
    if (this.provider.mode() === 'icon') {
      this.provider.setOpen(true);
      this.expanded.set(true);
    } else {
      this.expanded.set(!expanded);
    }
  }

  /** The tooltip opens away from the screen edge the sidebar is attached to. */
  protected aimTip(): void {
    const element = this.host.nativeElement;
    const view = element.ownerDocument.defaultView;
    const rtl = view?.getComputedStyle(element).direction === 'rtl';
    this.tipSide.set(
      (this.provider.side() === 'start') !== rtl ? 'right' : 'left',
    );
  }

  protected followLink(event: MouseEvent): void {
    const elsewhere =
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      this.target() === '_blank';
    // The page changed under the mobile overlay, so the overlay gets out of the way.
    if (!elsewhere && !this.disabled()) {
      this.provider.setOpenMobile(false);
    }
  }
}
