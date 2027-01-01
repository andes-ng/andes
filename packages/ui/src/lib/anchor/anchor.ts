import { NgTemplateOutlet, isPlatformBrowser } from '@angular/common';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';
import {
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  PLATFORM_ID,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

import { AndesButton } from '../button';
import {
  AndesDropdownMenu,
  AndesDropdownMenuContent,
  AndesDropdownMenuItem,
  AndesDropdownMenuTrigger,
  type AndesDropdownMenuClickEvent,
} from '../dropdown-menu';
import { andesAnchorHeadingItems } from './anchor-headings';
import { AndesAnchorLink } from './anchor-link';
import {
  andesAnchorActiveHref,
  andesAnchorTargetId,
  type AndesAnchorSection,
} from './anchor-scroll';
import {
  ANDES_ANCHOR,
  type AndesAnchorClickEvent,
  type AndesAnchorHost,
  type AndesAnchorItem,
  type AndesAnchorLinkRef,
} from './anchor-token';

export type {
  AndesAnchorClickEvent,
  AndesAnchorItem,
  AndesAnchorLinkRef,
} from './anchor-token';

export type AndesAnchorDirection = 'vertical' | 'horizontal';
export type AndesAnchorHashHistory = 'replace' | 'push';

/** The scroll container that holds the sections: an element, `window`, a selector or a function. */
export type AndesAnchorContainer =
  | Window
  | HTMLElement
  | ElementRef<HTMLElement>
  | string
  | (() => Window | HTMLElement | null | undefined)
  | null
  | undefined;

/** How long scrolling must be quiet before the highlight follows the scroll position again. */
const SCROLL_SETTLE_MS = 120;
/** Safety net: the highlight resumes following the scroll position after this long at most. */
const SCROLL_LOCK_MAX_MS = 1500;

/**
 * Table-of-contents navigation that follows the page: the link of the section being read is
 * highlighted, clicking a link scrolls its section into view, and an ink bar slides to the
 * active link.
 *
 * Supply `items`, point `headingsFrom` at the content, or project `andes-anchor-link` elements
 * (they can be nested).
 */
@Component({
  selector: 'andes-anchor',
  imports: [
    NgTemplateOutlet,
    NgIcon,
    AndesButton,
    AndesDropdownMenu,
    AndesDropdownMenuContent,
    AndesDropdownMenuItem,
    AndesDropdownMenuTrigger,
  ],
  viewProviders: [provideIcons({ lucideChevronDown })],
  templateUrl: './anchor.html',
  styleUrls: ['./anchor-link.css', './anchor.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: ANDES_ANCHOR, useExisting: AndesAnchor }],
  host: {
    '[attr.data-affix]': 'affix() ? "" : null',
    '[style.--andes-anchor-offset-top]': 'affix() ? offsetTop() + "px" : null',
  },
})
export class AndesAnchor implements AndesAnchorHost {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  private readonly ink = viewChild.required<ElementRef<HTMLElement>>('ink');

  /** Data-driven links; the projected `andes-anchor-link` elements are added after these. */
  readonly items = input<AndesAnchorItem[]>([]);
  /**
   * Builds links from the headings inside this element, after those of `items`, and keeps them
   * up to date with the content. Takes the same references as `container`.
   */
  readonly headingsFrom = input<AndesAnchorContainer>(undefined);
  /** Which elements of `headingsFrom` become links; the heading level gives the nesting. */
  readonly headingSelector = input('h2, h3');
  /** `href` of the highlighted link. Two-way: set it to highlight a link yourself. */
  readonly activeLink = model<string | undefined>(undefined);
  readonly direction = input<AndesAnchorDirection>('vertical');
  /** Accessible name of the navigation landmark. */
  readonly label = input('On this page');
  /** Distance, in pixels, from the top of the container at which a section counts as reached. */
  readonly offsetTop = input(0, { transform: numberAttribute });
  /** Extra tolerance, in pixels, when deciding that a section has been reached. */
  readonly bounds = input(5, { transform: numberAttribute });
  /** Where a clicked section lands, from the top of the container. Defaults to `offsetTop`. */
  readonly targetOffset = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });
  /** Scroll container that holds the sections; the window when omitted. */
  readonly container = input<AndesAnchorContainer>(undefined);
  /** Keeps the anchor in view with sticky positioning at `offsetTop`. */
  readonly affix = input(false, { transform: booleanAttribute });
  /** Writes the clicked link's hash into the address bar. */
  readonly updateHash = input(false, { transform: booleanAttribute });
  /** Whether the hash replaces the current history entry or adds a new one. */
  readonly hashHistory = input<AndesAnchorHashHistory>('replace');
  /** Scrolls smoothly (always instant under `prefers-reduced-motion`). */
  readonly smooth = input(true, { transform: booleanAttribute });
  /** Moves keyboard focus to the section after a click so reading continues from there. */
  readonly focusTarget = input(true, { transform: booleanAttribute });

  /** Fills the indicator line with how far the container has been read. */
  readonly showProgress = input(false, { transform: booleanAttribute });

  /** Keeps only the nested links of the branch being read open. */
  readonly collapseNested = input(false, { transform: booleanAttribute });

  /**
   * On viewports narrower than this many pixels the list becomes a compact selector that shows
   * the section being read and opens the links on demand.
   */
  readonly compactBelow = input<number | undefined, unknown>(undefined, {
    transform: optionalNumber,
  });

  /** Emits the `href` of the newly highlighted link. */
  readonly changed = output<string | undefined>();
  /** Emits for every link activation, before scrolling; call `preventDefault()` to cancel it. */
  readonly clicked = output<AndesAnchorClickEvent>();

  /** How far the container has been scrolled, from 0 to 1. */
  protected readonly progress = signal(0);

  private readonly projected = contentChildren(AndesAnchorLink, {
    descendants: true,
  });

  private readonly projectedElements = contentChildren(AndesAnchorLink, {
    descendants: true,
    read: ElementRef<HTMLElement>,
  });

  protected readonly compact = signal(false);

  /** Every link in reading order, with how deeply it is nested: what the selector offers. */
  protected readonly options = computed(() => {
    const elements = this.projectedElements();
    return [
      ...withLevels(this.allItems()),
      ...this.projected().map((link, index) => ({
        href: link.href(),
        title: link.title(),
        target: link.target(),
        level: linkDepth(elements[index]?.nativeElement),
      })),
    ];
  });
  protected readonly current = computed(() =>
    this.options().find((option) => option.href === this.activeLink()),
  );

  private readonly headingItems = signal<AndesAnchorItem[]>([]);
  private readonly allItems = computed(() => [
    ...this.items(),
    ...this.headingItems(),
  ]);

  protected readonly visibleItems = computed(() =>
    this.direction() === 'horizontal'
      ? flatten(this.allItems())
      : this.allItems(),
  );

  private readonly hrefs = computed(() => [
    ...flatten(this.allItems()).map((item) => item.href),
    ...this.projected().map((link) => link.href()),
  ]);

  private attached = false;
  private scrollContainer: Window | HTMLElement | null = null;
  private teardown: (() => void) | null = null;
  private headingObserver: MutationObserver | null = null;
  private frame: number | null = null;
  private settleTimer: ReturnType<typeof setTimeout> | undefined;
  private lockTimer: ReturnType<typeof setTimeout> | undefined;
  private locked = false;
  private inkReady = false;
  private readyFrame: number | null = null;

  private get view(): (Window & typeof globalThis) | null {
    return this.host.nativeElement.ownerDocument.defaultView;
  }

  constructor() {
    afterNextRender(() => {
      this.attached = true;
      this.watchHeadings();
      this.attach();
    });

    effect(() => {
      this.headingsFrom();
      this.headingSelector();
      untracked(() => {
        if (this.attached) {
          this.watchHeadings();
        }
      });
    });

    afterRenderEffect((onCleanup) => {
      const width = this.compactBelow();
      // Just under the breakpoint, so that the named width itself counts as wide.
      const media =
        width === undefined
          ? undefined
          : this.view?.matchMedia?.(`(max-width: ${width - 0.02}px)`);
      if (!media) {
        this.compact.set(false);
        return;
      }
      const read = () => this.compact.set(media.matches);
      read();
      media.addEventListener?.('change', read);
      onCleanup(() => media.removeEventListener?.('change', read));
    });

    effect(() => {
      this.container();
      untracked(() => {
        if (this.attached) {
          this.attach();
        }
      });
    });

    effect(() => {
      this.hrefs();
      this.offsetTop();
      this.bounds();
      this.targetOffset();
      this.showProgress();
      untracked(() => this.scheduleSpy());
    });

    // The ink follows the active link once the DOM reflects the new state.
    afterRenderEffect(() => {
      this.activeLink();
      this.visibleItems();
      this.direction();
      this.projected();
      this.collapseNested();
      this.compact();
      this.placeInk();
    });

    this.destroyRef.onDestroy(() => {
      this.detach();
      this.headingObserver?.disconnect();
      this.attached = false;
      if (this.readyFrame !== null) {
        this.view?.cancelAnimationFrame?.(this.readyFrame);
      }
    });
  }

  isActive(href: string): boolean {
    return this.activeLink() === href;
  }

  protected isCollapsed(item: AndesAnchorItem): boolean {
    return this.collapseNested() && !holds(item, this.activeLink());
  }

  /** Scrolls the section a link points at into view, exactly as clicking the link would. */
  scrollTo(href: string): void {
    const element = this.findTarget(href);
    if (!element) {
      return;
    }
    this.lockSpy();
    this.setActive(href);
    this.scrollToElement(element);
  }

  // --- Headings ---------------------------------------------------------------------------

  /** Reads the headings now and again whenever the content that holds them changes. */
  private watchHeadings(): void {
    this.headingObserver?.disconnect();
    this.headingObserver = null;
    if (!this.browser) {
      return;
    }
    const found = this.resolve(this.headingsFrom());
    const root =
      found && isWindow(found)
        ? this.host.nativeElement.ownerDocument.body
        : found;
    if (!root) {
      // A fresh empty array would still count as a change and queue a needless recompute.
      if (this.headingItems().length) {
        this.headingItems.set([]);
      }
      return;
    }
    const read = () => {
      const items = andesAnchorHeadingItems(
        root,
        this.headingSelector(),
        this.host.nativeElement,
      );
      // Rendering these links mutates a region that holds the anchor: set only real changes.
      if (JSON.stringify(items) !== JSON.stringify(this.headingItems())) {
        this.headingItems.set(items);
      }
    };
    read();
    const Observer = this.view?.MutationObserver;
    if (Observer) {
      this.headingObserver = new Observer(read);
      this.headingObserver.observe(root, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }
  }

  // --- Click ------------------------------------------------------------------------------

  protected onItemClick(event: MouseEvent, item: AndesAnchorItem): void {
    this.handleClick(event, {
      href: item.href,
      title: item.title,
      target: item.target,
    });
  }

  protected onOptionClick({ key, event }: AndesDropdownMenuClickEvent): void {
    const option = this.options().find((candidate) => candidate.href === key);
    if (option) {
      // The selector's items are links, so what activates one is always a click.
      this.handleClick(event as MouseEvent, option);
    }
  }

  handleClick(event: MouseEvent, link: AndesAnchorLinkRef): void {
    this.clicked.emit({ event, link });
    if (
      event.defaultPrevented ||
      event.button > 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      (link.target && link.target !== '_self')
    ) {
      return;
    }
    const element = this.findTarget(link.href);
    if (!element) {
      // Not a section on this page: let the browser follow the link.
      return;
    }
    event.preventDefault();
    this.lockSpy();
    this.setActive(link.href);
    this.scrollToElement(element);
    if (this.updateHash()) {
      this.writeHash(link.href);
    }
    if (this.focusTarget()) {
      focusWithoutScrolling(element);
    }
  }

  // --- Active link ------------------------------------------------------------------------

  private setActive(href: string | undefined): void {
    if (href === this.activeLink()) {
      return;
    }
    this.activeLink.set(href);
    this.changed.emit(href);
  }

  /** Recomputes which section is being read from the current scroll position. */
  private updateActive(): void {
    if (!this.browser || !this.attached || this.locked) {
      return;
    }
    const top = this.containerTop();
    const sections: AndesAnchorSection[] = [];
    for (const href of this.hrefs()) {
      const element = this.findTarget(href);
      if (element) {
        sections.push({ href, top: element.getBoundingClientRect().top - top });
      }
    }
    const threshold = this.landingOffset() + this.bounds();
    this.setActive(
      andesAnchorActiveHref(sections, threshold, this.atScrollEnd()),
    );
  }

  private updateProgress(): void {
    if (!this.showProgress()) {
      return;
    }
    const { top, visible, total } = this.scrollRange();
    const range = total - visible;
    this.progress.set(range > 0 ? Math.min(1, Math.max(0, top / range)) : 0);
  }

  private spy(): void {
    this.updateProgress();
    this.updateActive();
  }

  private scheduleSpy(): void {
    if (!this.browser || !this.attached || this.frame !== null) {
      return;
    }
    const view = this.view;
    if (!view?.requestAnimationFrame) {
      this.spy();
      return;
    }
    this.frame = view.requestAnimationFrame(() => {
      this.frame = null;
      this.spy();
    });
  }

  private scrollRange(): { top: number; visible: number; total: number } {
    const container = this.scrollContainer;
    if (container && !isWindow(container)) {
      return {
        top: container.scrollTop,
        visible: container.clientHeight,
        total: container.scrollHeight,
      };
    }
    const view = this.view;
    const root = this.host.nativeElement.ownerDocument.documentElement;
    return {
      top: view?.scrollY ?? 0,
      visible: view?.innerHeight ?? 0,
      total: root.scrollHeight,
    };
  }

  private atScrollEnd(): boolean {
    const { top, visible, total } = this.scrollRange();
    return total > visible && top + visible >= total - 1;
  }

  private landingOffset(): number {
    return this.targetOffset() ?? this.offsetTop();
  }

  // --- Scrolling --------------------------------------------------------------------------

  private containerTop(): number {
    const container = this.scrollContainer;
    if (!container || isWindow(container)) {
      return 0;
    }
    return container.getBoundingClientRect().top + container.clientTop;
  }

  private findTarget(href: string): HTMLElement | null {
    const doc = this.host.nativeElement.ownerDocument;
    const id = andesAnchorTargetId(
      href,
      doc.defaultView?.location.href ?? 'http://localhost/',
    );
    return id ? doc.getElementById(id) : null;
  }

  private prefersReducedMotion(): boolean {
    const view = this.host.nativeElement.ownerDocument.defaultView;
    return !!view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  }

  private scrollToElement(element: HTMLElement): void {
    const container = this.scrollContainer;
    const behavior: ScrollBehavior =
      this.smooth() && !this.prefersReducedMotion() ? 'smooth' : 'instant';
    const delta =
      element.getBoundingClientRect().top -
      this.containerTop() -
      this.landingOffset();
    if (!container || isWindow(container)) {
      const view = this.host.nativeElement.ownerDocument.defaultView;
      view?.scrollTo({ top: (view.scrollY ?? 0) + delta, behavior });
    } else {
      container.scrollTo({ top: container.scrollTop + delta, behavior });
    }
  }

  /** Holds the highlight steady while a programmatic scroll passes over other sections. */
  private lockSpy(): void {
    this.locked = true;
    clearTimeout(this.lockTimer);
    this.lockTimer = setTimeout(() => this.unlockSpy(), SCROLL_LOCK_MAX_MS);
    this.armSettle();
  }

  private armSettle(): void {
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => this.unlockSpy(), SCROLL_SETTLE_MS);
  }

  private unlockSpy(): void {
    clearTimeout(this.settleTimer);
    clearTimeout(this.lockTimer);
    this.locked = false;
  }

  private writeHash(href: string): void {
    const view = this.host.nativeElement.ownerDocument.defaultView;
    const hash = href.slice(href.indexOf('#'));
    try {
      if (this.hashHistory() === 'push') {
        view?.history.pushState(null, '', hash);
      } else {
        view?.history.replaceState(null, '', hash);
      }
    } catch {
      // Sandboxed frames can refuse history changes; the scroll still happened.
    }
  }

  // --- Listeners --------------------------------------------------------------------------

  /** The element or window a reference such as `container` points at. */
  private resolve(value: AndesAnchorContainer): Window | HTMLElement | null {
    const doc = this.host.nativeElement.ownerDocument;
    let resolved: Window | HTMLElement | null | undefined;
    if (typeof value === 'function') {
      resolved = value();
    } else if (typeof value === 'string') {
      resolved = doc.querySelector<HTMLElement>(value);
    } else if (value instanceof ElementRef) {
      resolved = value.nativeElement;
    } else {
      resolved = value;
    }
    return resolved ?? null;
  }

  private attach(): void {
    this.detach();
    if (!this.browser) {
      return;
    }
    const view = this.host.nativeElement.ownerDocument.defaultView;
    const container = this.resolve(this.container());
    this.scrollContainer = container;
    const source: EventTarget | null = container ?? view;

    const onScroll = () => {
      if (this.locked) {
        // The highlight stays put, but the reading progress keeps up with the scroll.
        this.armSettle();
      }
      this.scheduleSpy();
    };
    const onScrollEnd = () => {
      this.unlockSpy();
      this.scheduleSpy();
    };
    const onResize = () => this.scheduleSpy();

    source?.addEventListener('scroll', onScroll, { passive: true });
    source?.addEventListener('scrollend', onScrollEnd);
    view?.addEventListener('resize', onResize);
    this.teardown = () => {
      source?.removeEventListener('scroll', onScroll);
      source?.removeEventListener('scrollend', onScrollEnd);
      view?.removeEventListener('resize', onResize);
    };
    this.spy();
  }

  private detach(): void {
    this.teardown?.();
    this.teardown = null;
    this.unlockSpy();
    if (this.frame !== null) {
      this.view?.cancelAnimationFrame?.(this.frame);
    }
    this.frame = null;
  }

  // --- Ink --------------------------------------------------------------------------------

  /** Focus leaving has not landed anywhere yet, so the branch is measured a moment later. */
  protected onFocusLeave(): void {
    queueMicrotask(() => this.placeInk());
  }

  protected placeInk(): void {
    if (!this.browser) {
      return;
    }
    const root = this.host.nativeElement;
    const ink = this.ink().nativeElement;
    const active = this.activeLink();
    // Looked up by href rather than by `aria-current`, which is only written on the next render.
    const link = active
      ? Array.from(root.querySelectorAll<HTMLElement>('a')).find(
          (candidate) => candidate.getAttribute('href') === active,
        )
      : undefined;
    if (!link) {
      ink.removeAttribute('data-visible');
      return;
    }
    const horizontal = this.direction() === 'horizontal';
    const offset = horizontal ? link.offsetLeft : link.offsetTop;
    const size = horizontal ? link.offsetWidth : link.offsetHeight;
    // The bar is one pixel long and scaled to the link, so moving it never costs a layout.
    ink.style.transform = horizontal
      ? `translateX(${offset}px) scaleX(${size})`
      : `translateY(${offset}px) scaleY(${size})`;
    ink.setAttribute('data-visible', '');
    if (!this.inkReady) {
      // The first placement jumps into position; only later moves slide.
      this.inkReady = true;
      const enable = () => ink.setAttribute('data-ready', '');
      const view = this.view;
      if (view?.requestAnimationFrame) {
        this.readyFrame = view.requestAnimationFrame(enable);
      } else {
        enable();
      }
    }
  }
}

function flatten(items: readonly AndesAnchorItem[]): AndesAnchorItem[] {
  return items.flatMap(({ children = [], ...item }) => [
    item,
    ...flatten(children),
  ]);
}

/** `undefined`, `null` and `''` stay unset. */
function optionalNumber(value: unknown): number | undefined {
  return value === undefined || value === null || value === ''
    ? undefined
    : numberAttribute(value);
}

function withLevels(
  items: readonly AndesAnchorItem[],
  level = 0,
): (AndesAnchorLinkRef & { level: number })[] {
  return items.flatMap((item) => [
    { href: item.href, title: item.title, target: item.target, level },
    ...withLevels(item.children ?? [], level + 1),
  ]);
}

/** How many links a projected link sits inside. */
function linkDepth(element: HTMLElement | undefined): number {
  let depth = 0;
  let parent = element?.parentElement;
  while ((parent = parent?.closest('andes-anchor-link'))) {
    depth++;
    parent = parent.parentElement;
  }
  return depth;
}

/** Whether `href` is this item or one nested under it. */
function holds(item: AndesAnchorItem, href: string | undefined): boolean {
  return (
    item.href === href || !!item.children?.some((child) => holds(child, href))
  );
}

function isWindow(value: Window | HTMLElement): value is Window {
  // Works across frames, where `instanceof Window` does not.
  return (value as Window).window === value;
}

const NATIVELY_FOCUSABLE = 'a[href],button,input,select,textarea,[tabindex]';

function focusWithoutScrolling(element: HTMLElement): void {
  if (!element.matches(NATIVELY_FOCUSABLE)) {
    element.setAttribute('tabindex', '-1');
    const release = () => {
      element.removeAttribute('tabindex');
      element.removeEventListener('blur', release);
    };
    element.addEventListener('blur', release);
  }
  element.focus({ preventScroll: true });
}
