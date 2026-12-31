import { AndesListNavigationItem } from '@andes-ng/primitives';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import {
  andesDetectKeyPlatform,
  andesParseShortcut,
  AndesKbd,
  AndesShortcut,
} from '../kbd';
import { AndesDropdownMenuRoot } from './dropdown-menu-root';
import { AndesDropdownMenuShortcut } from './dropdown-menu-shortcut';
import { AndesDropdownMenuLevel } from './dropdown-menu-types';

export type AndesDropdownMenuItemVariant = 'default' | 'destructive';

/**
 * A single selectable action inside a dropdown menu.
 *
 * `role="menuitem"`, the roving `tabindex`, and the `data-active`/`data-disabled`
 * styling hooks come from the composed `AndesListNavigationItem`. Give it a `key` to
 * have it reported through the root's `(itemClick)` and, when the root is
 * `selectable`, to make it selectable - it then becomes a `menuitemradio` (or a
 * `menuitemcheckbox` when `multiple`) with `aria-checked`.
 *
 * With `href` the item is a link: its content renders inside a real `<a>` (laid out
 * as `display: contents`, so it adds no box and takes no focus of its own), and every
 * activation goes through that anchor, so `target`, middle-click and modifier-click
 * behave like any link while the row keeps its `menuitem` role and arrow-key focus.
 *
 * See the class-level comment on `AndesDropdownMenuContent` for why this needs
 * `encapsulation: ViewEncapsulation.None`: its BEM class lives only in `host: {
 * class: ... }`, which emulated encapsulation's own-component-only scoping can never
 * match.
 */
@Component({
  selector: 'andes-dropdown-menu-item',
  hostDirectives: [
    {
      directive: AndesListNavigationItem,
      inputs: ['disabled', 'typeaheadLabel'],
    },
  ],
  imports: [
    NgTemplateOutlet,
    AndesDropdownMenuShortcut,
    AndesKbd,
    AndesShortcut,
  ],
  template: `
    <ng-template #body>
      <ng-content select="[slot=icon-start]" />
      <span
        class="andes-dropdown-menu__body"
        [class.andes-dropdown-menu__body--replaced]="confirming()"
      >
        <ng-content />
        <ng-content select="[slot=icon-end]" />
      </span>
      @if (confirming()) {
        <span class="andes-dropdown-menu__confirm">{{ confirmLabel() }}</span>
      }
      @if (shortcut(); as keys) {
        <andes-dropdown-menu-shortcut
          [andesShortcut]="keys"
          andesShortcutInFields
          [attr.data-disabled]="isDisabled() ? '' : null"
          (andesShortcutPressed)="press()"
        >
          <andes-kbd size="sm" separator="none" [shortcut]="keys" />
        </andes-dropdown-menu-shortcut>
      }
    </ng-template>
    @if (href(); as url) {
      <a
        #link
        class="andes-dropdown-menu__link"
        tabindex="-1"
        [attr.href]="isDisabled() ? null : url"
        [attr.target]="target() ?? null"
        [attr.rel]="linkRel()"
      >
        <ng-container *ngTemplateOutlet="body" />
      </a>
    } @else {
      <ng-container *ngTemplateOutlet="body" />
    }
  `,
  styleUrl: './dropdown-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'andes-dropdown-menu__item',
    '[attr.role]': 'role()',
    '[attr.aria-checked]': 'isSelectable() ? isSelected() : null',
    '[attr.data-selected]': 'isSelected() ? "" : null',
    '[attr.data-variant]': 'variant()',
    '[attr.aria-disabled]': 'isDisabled() || null',
    '[attr.aria-keyshortcuts]': 'ariaKeyShortcuts()',
    '[attr.data-confirming]': 'confirming() ? "" : null',
    '(focusout)': 'onFocusOut($event)',
    '(pointerleave)': 'onPointerLeave($event)',
    '(click)': 'activate($event)',
    '(keydown.enter)': 'onKeydownActivate($event)',
    '(keydown.space)': 'onKeydownActivate($event)',
    '(pointerenter)': 'onPointerEnter($event)',
  },
})
export class AndesDropdownMenuItem {
  /** Identifies the item in `(itemClick)`/`selectedKeys`. Optional for a plain action. */
  readonly key = input<string | undefined>(undefined);
  /** Styles the item red, for a destructive action. Default `'default'`. */
  readonly variant = input<AndesDropdownMenuItemVariant>('default');
  /**
   * Whether selecting the item closes the menu. Default `true`, except in a
   * `selectable` + `multiple` menu, where several picks in a row are the point.
   */
  readonly closeOnSelect = input<boolean | undefined, unknown>(undefined, {
    transform: (value: unknown) =>
      value === undefined || value === null
        ? undefined
        : booleanAttribute(value),
  });
  /** Makes the item a link to this URL. */
  readonly href = input<string | undefined>(undefined);
  /** Browsing context for `href`, e.g. `'_blank'`. */
  readonly target = input<string | undefined>(undefined);
  /** Link relationship. Defaults to `'noopener noreferrer'` with `target="_blank"`. */
  readonly rel = input<string | undefined>(undefined);
  /**
   * A combination or sequence (`'Mod+D'`, `'F2'`, `'G then I'`) drawn as key caps at the end
   * of the row. While the item is on screen, pressing it activates the item.
   */
  readonly shortcut = input<string | undefined>(undefined);
  /**
   * Makes the item ask twice: the first press only swaps the row's text for this label, the
   * second one activates it. Moving off the row or closing the menu stands it down.
   */
  readonly confirmLabel = input<string | undefined>(undefined);
  /** Emits when the item is activated by click, Enter, Space or its shortcut. */
  readonly activated = output<void>();

  protected readonly navItem = inject(AndesListNavigationItem);
  protected readonly isDisabled = this.navItem.disabled;

  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly announcer = inject(LiveAnnouncer);
  protected readonly confirming = signal(false);

  constructor() {
    // Projected items outlive the panel, so closing has to stand them down.
    effect(() => {
      if (!this.root.isOpen()) {
        this.confirming.set(false);
      }
    });
  }

  /** ARIA has no notation for a sequence, so only a single combination is announced. */
  protected readonly ariaKeyShortcuts = computed(() => {
    const steps = andesParseShortcut(this.shortcut() ?? '');
    const [step] = steps;
    if (!step || steps.length > 1) {
      return null;
    }
    const mac =
      andesDetectKeyPlatform(this.document.defaultView?.navigator) === 'mac';
    const names: Record<string, string> = {
      mod: mac ? 'Meta' : 'Control',
      ctrl: 'Control',
      cmd: 'Meta',
      option: 'Alt',
    };
    return step.map((key) => names[key.toLowerCase()] ?? key).join('+');
  });

  private readonly root = inject(AndesDropdownMenuRoot);
  private readonly level = inject(AndesDropdownMenuLevel);
  private readonly link = viewChild<ElementRef<HTMLAnchorElement>>('link');

  protected readonly linkRel = computed(
    () =>
      this.rel() ?? (this.target() === '_blank' ? 'noopener noreferrer' : null),
  );

  protected readonly isSelectable = computed(
    () => this.root.isSelectable() && this.key() !== undefined,
  );
  protected readonly isSelected = computed(() => {
    const key = this.key();
    return (
      this.isSelectable() && key !== undefined && this.root.isKeySelected(key)
    );
  });
  protected readonly role = computed(() => {
    if (!this.isSelectable()) {
      return 'menuitem';
    }
    return this.root.isMultiple() ? 'menuitemcheckbox' : 'menuitemradio';
  });

  protected activate(event: Event): void {
    if (this.isDisabled()) {
      event.preventDefault();
      return;
    }
    const label = this.confirmLabel();
    if (label && !this.confirming()) {
      event.preventDefault();
      this.confirming.set(true);
      this.host.focus();
      void this.announcer.announce(label, 'assertive');
      return;
    }
    // The second half of a double click is the same press, not a confirmation.
    if (label && event instanceof MouseEvent && event.detail > 1) {
      event.preventDefault();
      return;
    }
    // A link item activates through its anchor, so the browser follows the link. A
    // click on the row's padding (outside the anchor's content) is forwarded to it;
    // the anchor's click then bubbles back here as the real activation.
    const link = this.link()?.nativeElement;
    if (
      link &&
      !(event.target instanceof Node && link.contains(event.target))
    ) {
      link.click();
      return;
    }
    this.confirming.set(false);
    this.activated.emit();
    const key = this.key();
    this.root.activateItem({
      key,
      keyPath:
        key === undefined
          ? this.level.keyPath()
          : [key, ...this.level.keyPath()],
      event,
      closeOnSelect:
        this.closeOnSelect() ??
        this.root.closeOnSelect() ??
        !(this.root.isSelectable() && this.root.isMultiple()),
    });
  }

  /** A shortcut goes through the same click a pointer would, links included. */
  protected press(): void {
    // A closing panel is still on screen for its exit; it takes no more commands.
    if (this.root.isOpen()) {
      this.host.click();
    }
  }

  /**
   * The item is a `<andes-dropdown-menu-item>` custom element, not a native
   * `<button>`, precisely so Enter/Space activation can be handled once, explicitly,
   * here - rather than juggling a native button's own click-on-Enter/Space behavior
   * (which browsers implement inconsistently and jsdom does not implement at all)
   * alongside a duplicate explicit handler.
   */
  protected onKeydownActivate(event: Event): void {
    event.preventDefault();
    // A held key repeats; that must not answer its own question.
    if (this.confirmLabel() && (event as KeyboardEvent).repeat) {
      return;
    }
    this.activate(event);
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (!(next instanceof Node && this.host.contains(next))) {
      this.confirming.set(false);
    }
  }

  /** A finger "leaves" every time it lifts, so only a mouse stands the item down. */
  protected onPointerLeave(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      this.confirming.set(false);
    }
  }

  /** Pointing at a sibling is the cue to close this level's open submenu. */
  protected onPointerEnter(event: PointerEvent): void {
    if (event.pointerType !== 'touch') {
      this.level.openChild()?.scheduleClose();
    }
  }
}
