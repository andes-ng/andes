import { Directionality } from '@angular/cdk/bidi';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterEveryRender,
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsis } from '@ng-icons/lucide';

import { AndesButton } from '../button';
import { AndesDivider } from '../divider';
import { AndesTooltip, AndesTooltipTrigger } from '../tooltip';
import { andesToolbarFit } from './toolbar-fit';
import { AndesToolbarGroup } from './toolbar-group';
import { AndesToolbarItem } from './toolbar-item';

/**
 * What a toolbar does with controls that do not fit its width: `collapse` keeps one row and puts
 * them behind a "More" button, `wrap` puts them on more rows, a group at a time, and `scroll` keeps
 * one row that scrolls sideways.
 */
export type AndesToolbarLayout = 'collapse' | 'wrap' | 'scroll';

export type AndesToolbarSize = 'sm' | 'md';

interface Group {
  readonly group: AndesToolbarGroup | null;
  readonly items: AndesToolbarItem[];
}

const CONTROLS =
  'input[type="file"], button, a[href], input, textarea, select, [role="button"], [role="combobox"], [tabindex]';

/** Controls that need the arrow keys for themselves keep a tab stop of their own. */
const TEXT_ENTRY =
  'input:not([type="checkbox"], [type="radio"], [type="button"], [type="file"]), textarea, [role="spinbutton"], [contenteditable="true"]';

let nextId = 0;

/**
 * A row of controls that is one `role="toolbar"` and one tab stop (a roving tabindex): the arrow
 * keys, Home and End move between the controls, and a text field keeps its own tab stop. Controls
 * are written as `andesToolbarItem` templates, gathered in `andesToolbarGroup`s.
 *
 * ```html
 * <andes-toolbar aria-label="Table tools">
 *   <ng-container andesToolbarGroup>
 *     <ng-template andesToolbarItem [pinned]="true">...</ng-template>
 *   </ng-container>
 * </andes-toolbar>
 * ```
 */
@Component({
  selector: 'andes-toolbar',
  imports: [
    AndesButton,
    AndesDivider,
    AndesTooltip,
    AndesTooltipTrigger,
    NgIcon,
    NgTemplateOutlet,
  ],
  viewProviders: [provideIcons({ lucideEllipsis })],
  templateUrl: './toolbar.html',
  styleUrl: './toolbar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'toolbar',
    '[attr.data-layout]': 'layout()',
    '[attr.data-size]': 'size()',
    '[attr.data-side]': 'panelSide()',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    // The bar is not a tab stop (its controls are, one at a time), so the delegated Escape of the
    // roving tabindex is heard here rather than on an element that would have to be focusable.
    '(keydown)': 'onKeydown($event)',
    '(focusin)': 'onFocusIn($event)',
  },
})
export class AndesToolbar {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly directionality = inject(Directionality);

  readonly layout = input<AndesToolbarLayout>('collapse');
  readonly size = input<AndesToolbarSize>('md');
  /** The name of the button that opens the controls that did not fit, and of its panel. */
  readonly moreLabel = input('More');
  /** Where the "More" panel opens. */
  readonly panelSide = input<'top' | 'bottom'>('bottom');
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly ariaLabelledby = input<string | undefined>(undefined, {
    alias: 'aria-labelledby',
  });
  /** Whether the "More" panel is open. */
  readonly moreOpen = model(false);
  /** Escape was pressed on a control, with no panel to close: the owner may take the focus. */
  readonly escaped = output<void>();

  private readonly items = contentChildren(AndesToolbarItem, {
    descendants: true,
  });
  private readonly bar = viewChild.required<ElementRef<HTMLElement>>('bar');

  protected readonly panelId = `andes-toolbar-panel-${nextId++}`;
  private readonly overflowed = signal<ReadonlySet<AndesToolbarItem>>(
    new Set(),
  );
  protected readonly naturalWidth = signal<number | null>(null);
  /** The width of each control, kept while it is not in the row. */
  private readonly widths = new WeakMap<AndesToolbarItem, number>();
  private activeIndex = 0;
  private readonly remeasure = signal(0);

  private readonly positions = computed(
    () => new Map(this.items().map((item, index) => [item, index])),
  );

  private readonly groups = computed<Group[]>(() => {
    const groups: Group[] = [];
    for (const item of this.items()) {
      const last = groups[groups.length - 1];
      if (last && last.group === item.group) {
        last.items.push(item);
      } else {
        groups.push({ group: item.group, items: [item] });
      }
    }
    return groups;
  });

  protected readonly rowGroups = computed(() => this.part(false));
  protected readonly overflowGroups = computed(() => this.part(true));

  private part(overflow: boolean): Group[] {
    const overflowed = this.overflowed();
    return this.groups()
      .map(({ group, items }) => ({
        group,
        items: items.filter((item) => overflowed.has(item) === overflow),
      }))
      .filter((group) => group.items.length > 0);
  }

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterEveryRender({
      mixedReadWrite: () => {
        this.remeasure();
        this.measure();
        this.syncTabStops();
      },
    });
    afterNextRender(() => {
      const element = this.host.nativeElement;
      const doc = element.ownerDocument;
      const bar = this.bar().nativeElement;
      const outside = (event: Event) => {
        const target = event.target as Element;
        // What a control of the panel opens lives in an overlay outside the bar: still inside.
        if (
          this.moreOpen() &&
          !element.contains(target) &&
          !target.closest('.cdk-overlay-container')
        ) {
          this.moreOpen.set(false);
        }
      };
      // Captured, so a group of toggles inside does not move the focus a second time.
      const move = (event: KeyboardEvent) => this.onArrow(event);
      doc.addEventListener('pointerdown', outside, true);
      bar.addEventListener('keydown', move, true);
      const Observer = doc.defaultView?.ResizeObserver;
      const resize = Observer
        ? new Observer(() => this.remeasure.update((n) => n + 1))
        : null;
      resize?.observe(element);
      destroyRef.onDestroy(() => {
        doc.removeEventListener('pointerdown', outside, true);
        bar.removeEventListener('keydown', move, true);
        resize?.disconnect();
      });
    });
  }

  /** Moves focus to the control that holds the toolbar's tab stop. */
  focus(): void {
    const controls = this.controls();
    const active = controls[this.activeIndex];
    const target =
      active && !isDisabled(active)
        ? active
        : controls.find((control) => !isDisabled(control));
    target?.focus();
  }

  /** Opens the "More" panel when the control named `key` is inside it. */
  reveal(key: string): void {
    if ([...this.overflowed()].some((item) => item.key() === key)) {
      this.moreOpen.set(true);
    }
  }

  protected indexOf(item: AndesToolbarItem): number {
    return this.positions().get(item) ?? -1;
  }

  protected toggleMore(): void {
    this.moreOpen.update((open) => !open);
  }

  private measure(): void {
    if (this.layout() !== 'collapse') {
      this.setOverflowed(new Set());
      this.naturalWidth.set(null);
      return;
    }
    const items = this.items();
    const root = this.host.nativeElement;
    const row = root.querySelector<HTMLElement>('.andes-toolbar__row');
    if (!row) return;
    for (const element of Array.from(
      row.querySelectorAll<HTMLElement>('[data-toolbar-item]'),
    )) {
      const item = items[Number(element.dataset['toolbarItem'])];
      if (item && element.offsetWidth > 0) {
        this.widths.set(item, element.offsetWidth);
      }
    }
    const view = root.ownerDocument.defaultView;
    const group = row.querySelectorAll<HTMLElement>('.andes-toolbar__group')[1];
    const style = group && view?.getComputedStyle(group);
    const gap = parseFloat(style?.columnGap ?? '') || 0;
    const separator = parseFloat(style?.paddingInlineStart ?? '') || 0;
    const groups = this.groups().map((entry) =>
      entry.items.map((item) => ({
        width: this.widths.get(item) ?? 0,
        pinned: item.pinned(),
      })),
    );
    const overflow = andesToolbarFit(
      { groups, gap, separator },
      row.clientWidth,
      this.size() === 'sm' ? 24 : 32,
    );
    this.setOverflowed(new Set(items.filter((_, i) => overflow[i])));
    const natural = groups.reduce(
      (total, controls, i) =>
        total +
        (i > 0 ? separator : 0) +
        controls.reduce(
          (width, control, j) => width + control.width + (j > 0 ? gap : 0),
          0,
        ),
      0,
    );
    this.naturalWidth.set(natural || null);
  }

  private setOverflowed(next: ReadonlySet<AndesToolbarItem>): void {
    const current = this.overflowed();
    if (
      current.size !== next.size ||
      [...next].some((item) => !current.has(item))
    ) {
      this.overflowed.set(next);
    }
  }

  // ------------------------------------------------------------ roving tabindex

  /** One element for each control the arrow keys reach, in reading order. */
  private controls(): HTMLElement[] {
    const bar = this.host.nativeElement;
    const out: HTMLElement[] = [];
    for (const item of Array.from(
      bar.querySelectorAll<HTMLElement>(
        '.andes-toolbar__item, [data-toolbar-more]',
      ),
    )) {
      if (item.querySelector(TEXT_ENTRY)) continue;
      const file = item.querySelector<HTMLElement>('input[type="file"]');
      const found = Array.from(item.querySelectorAll<HTMLElement>(CONTROLS));
      const outermost = file
        ? [file]
        : found.filter(
            (control) =>
              !found.some(
                (other) => other !== control && other.contains(control),
              ),
          );
      // What a control holds or hides is never a second stop.
      for (const control of found) {
        if (!outermost.includes(control)) control.tabIndex = -1;
      }
      out.push(...outermost);
    }
    return out;
  }

  private syncTabStops(): void {
    // The button component forwards no `aria-expanded`, so it is set on its real button.
    const more = this.host.nativeElement.querySelector(
      '[data-toolbar-more] button',
    );
    more?.setAttribute('aria-expanded', String(this.moreOpen()));
    if (this.moreOpen()) more?.setAttribute('aria-controls', this.panelId);
    else more?.removeAttribute('aria-controls');
    const controls = this.controls();
    let active = Math.min(this.activeIndex, controls.length - 1);
    const current = controls[active];
    if (!current || isDisabled(current)) {
      active = Math.max(
        controls.findIndex((control) => !isDisabled(control)),
        0,
      );
    }
    controls.forEach((control, i) => {
      control.tabIndex = i === active ? 0 : -1;
    });
  }

  protected onFocusIn(event: FocusEvent): void {
    const index = this.controls().indexOf(event.target as HTMLElement);
    if (index !== -1) {
      this.activeIndex = index;
      this.syncTabStops();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    if (this.moreOpen()) {
      this.moreOpen.set(false);
      this.host.nativeElement
        .querySelector<HTMLButtonElement>('[data-toolbar-more] button')
        ?.focus();
      return;
    }
    this.escaped.emit();
  }

  private onArrow(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    const controls = this.controls();
    const current = controls.indexOf(target);
    // A control with its list open moves through the list.
    if (current === -1 || target.getAttribute('aria-expanded') === 'true') {
      return;
    }
    const forward = this.directionality.value === 'rtl' ? -1 : 1;
    let step: number;
    let index: number;
    switch (event.key) {
      case 'ArrowRight':
        step = forward;
        index = current + step;
        break;
      case 'ArrowLeft':
        step = -forward;
        index = current + step;
        break;
      case 'Home':
        step = 1;
        index = 0;
        break;
      case 'End':
        step = -1;
        index = controls.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    for (let tries = 0; tries < controls.length; tries++) {
      index = (index + controls.length) % controls.length;
      const next = controls[index];
      if (next && !isDisabled(next)) {
        this.activeIndex = index;
        this.syncTabStops();
        next.focus();
        return;
      }
      index += step;
    }
  }
}

function isDisabled(control: HTMLElement): boolean {
  return (
    control.hasAttribute('disabled') ||
    control.getAttribute('aria-disabled') === 'true'
  );
}
