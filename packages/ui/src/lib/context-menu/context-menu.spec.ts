import { Component, ErrorHandler, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { readFileSync } from 'node:fs';

import { AndesDropdownMenuCheckboxItem } from '../dropdown-menu';
import { AndesDropdownMenuItem } from '../dropdown-menu';
import { AndesDropdownMenuLabel } from '../dropdown-menu';
import { AndesDropdownMenuRadioItem } from '../dropdown-menu';
import { AndesDropdownMenuSeparator } from '../dropdown-menu';
import { AndesDropdownMenuShortcut } from '../dropdown-menu';
import { AndesDropdownMenuSub } from '../dropdown-menu';
import { AndesDropdownMenuSubContent } from '../dropdown-menu';
import { AndesDropdownMenuSubTrigger } from '../dropdown-menu';
import type { AndesDropdownMenuItemDef } from '../dropdown-menu';
import { AndesContextMenu } from './context-menu';
import { AndesContextMenuTrigger } from './context-menu-trigger';
import type {
  AndesContextMenuClickEvent,
  AndesContextMenuItemsResolver,
  AndesContextMenuOpenChange,
} from './context-menu-types';

/**
 * jsdom reports zero geometry for every element, which makes CDK's
 * `InteractivityChecker` treat them all as invisible and therefore untabbable.
 */
function withElementGeometry() {
  const descriptors = (['offsetWidth', 'offsetHeight'] as const).map(
    (prop) =>
      [
        prop,
        Object.getOwnPropertyDescriptor(HTMLElement.prototype, prop),
      ] as const,
  );

  beforeAll(() => {
    for (const [prop] of descriptors) {
      Object.defineProperty(HTMLElement.prototype, prop, {
        configurable: true,
        get: () => 1,
      });
    }
  });

  afterAll(() => {
    for (const [prop, descriptor] of descriptors) {
      if (descriptor) {
        Object.defineProperty(HTMLElement.prototype, prop, descriptor);
      } else {
        delete (HTMLElement.prototype as unknown as Record<string, unknown>)[
          prop
        ];
      }
    }
  });
}

/** `ListKeyManager` reads the deprecated-but-universal `KeyboardEvent.keyCode`. */
const KEY_CODES: Record<string, number> = {
  ArrowUp: 38,
  ArrowDown: 40,
  ArrowLeft: 37,
  ArrowRight: 39,
  Tab: 9,
  Enter: 13,
  Escape: 27,
  F10: 121,
  ContextMenu: 93,
  ' ': 32,
};

function pressKey(
  target: EventTarget,
  key: string,
  init: KeyboardEventInit = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  Object.defineProperty(event, 'keyCode', {
    get: () => KEY_CODES[key] ?? key.toUpperCase().charCodeAt(0),
  });
  target.dispatchEvent(event);
  return event;
}

/** jsdom has no `PointerEvent` constructor; a `MouseEvent` carries everything used. */
function pointer(
  target: EventTarget,
  type:
    | 'pointerdown'
    | 'pointermove'
    | 'pointerup'
    | 'pointercancel'
    | 'pointerleave',
  init: { x?: number; y?: number; pointerType?: string } = {},
): void {
  const event = new MouseEvent(type, {
    bubbles: true,
    clientX: init.x ?? 0,
    clientY: init.y ?? 0,
  });
  Object.defineProperties(event, {
    pointerType: { get: () => init.pointerType ?? 'mouse' },
    pointerId: { get: () => 1 },
    isPrimary: { get: () => true },
  });
  target.dispatchEvent(event);
}

function rightClick(
  target: EventTarget,
  x = 0,
  y = 0,
  init: MouseEventInit = {},
): MouseEvent {
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    button: 2,
    clientX: x,
    clientY: y,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

const sleep = () => new Promise((resolve) => setTimeout(resolve, 0));

async function settle(fixture: ComponentFixture<unknown>) {
  fixture.detectChanges();
  await fixture.whenStable();
  await sleep();
  fixture.detectChanges();
  await fixture.whenStable();
}

const byId = (id: string) => document.getElementById(id) as HTMLElement;
const itemByText = (text: string) =>
  Array.from(document.querySelectorAll<HTMLElement>('[role^="menuitem"]')).find(
    (item) => item.textContent?.includes(text),
  ) as HTMLElement;
const menus = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[role="menu"]'));

// ---------------------------------------------------------------------------

@Component({
  imports: [
    AndesContextMenu,
    AndesContextMenuTrigger,
    AndesDropdownMenuItem,
    AndesDropdownMenuCheckboxItem,
    AndesDropdownMenuRadioItem,
    AndesDropdownMenuSeparator,
    AndesDropdownMenuLabel,
    AndesDropdownMenuShortcut,
    AndesDropdownMenuSub,
    AndesDropdownMenuSubTrigger,
    AndesDropdownMenuSubContent,
  ],
  template: `
    <button type="button" id="outside">Outside</button>
    <andes-context-menu
      [(open)]="open"
      [disabled]="disabled()"
      [autoFocus]="autoFocus()"
      [longPressDelay]="longPressDelay()"
      [closeOnScroll]="closeOnScroll()"
      (openStateChange)="changes.push($event)"
      (itemClick)="clicks.push($event)"
    >
      <div
        id="area"
        tabindex="0"
        andesContextMenuTrigger
        [andesContextMenuContext]="{ id: 7 }"
        [andesContextMenuDisabled]="areaDisabled()"
      >
        <span id="inner">Right-click me</span>
      </div>

      <andes-dropdown-menu-item key="copy" id="copy">
        Copy
        <andes-dropdown-menu-shortcut>⌘C</andes-dropdown-menu-shortcut>
      </andes-dropdown-menu-item>
      <andes-dropdown-menu-item key="paste" id="paste" [disabled]="true">
        Paste
      </andes-dropdown-menu-item>
      <andes-dropdown-menu-item key="rename" id="rename">
        Rename
      </andes-dropdown-menu-item>
      <andes-dropdown-menu-separator />
      <andes-dropdown-menu-checkbox-item id="hidden" [(checked)]="hidden">
        Show hidden
      </andes-dropdown-menu-checkbox-item>
      <andes-dropdown-menu-label>View</andes-dropdown-menu-label>
      <andes-dropdown-menu-radio-item id="viewList" name="view" value="list">
        List
      </andes-dropdown-menu-radio-item>
      <andes-dropdown-menu-radio-item id="viewGrid" name="view" value="grid">
        Grid
      </andes-dropdown-menu-radio-item>
      <andes-dropdown-menu-sub key="share">
        <andes-dropdown-menu-sub-trigger id="shareTrigger">
          Share
        </andes-dropdown-menu-sub-trigger>
        <andes-dropdown-menu-sub-content>
          <andes-dropdown-menu-item key="email" id="email">
            Email
          </andes-dropdown-menu-item>
        </andes-dropdown-menu-sub-content>
      </andes-dropdown-menu-sub>
      <andes-dropdown-menu-item key="delete" id="delete" variant="destructive">
        Delete
      </andes-dropdown-menu-item>
    </andes-context-menu>
  `,
})
class HostComponent {
  readonly open = signal(false);
  readonly disabled = signal(false);
  readonly areaDisabled = signal(false);
  readonly autoFocus = signal(true);
  readonly longPressDelay = signal(30);
  readonly closeOnScroll = signal(true);
  readonly hidden = signal(false);
  readonly changes: AndesContextMenuOpenChange[] = [];
  readonly clicks: AndesContextMenuClickEvent[] = [];
}

@Component({
  imports: [AndesContextMenu, AndesContextMenuTrigger],
  template: `
    <andes-context-menu
      #menu="andesContextMenu"
      [items]="items"
      [selectable]="true"
      [(selectedKeys)]="selected"
      (itemClick)="clicks.push($event)"
    />
    <section
      id="outer"
      [andesContextMenuTrigger]="menu"
      [andesContextMenuContext]="'outer'"
    >
      <p id="outerText">Outer</p>
      <div
        id="rowA"
        [andesContextMenuTrigger]="menu"
        [andesContextMenuContext]="'row-a'"
      >
        Row A
      </div>
      <div
        id="rowB"
        [andesContextMenuTrigger]="menu"
        [andesContextMenuContext]="'row-b'"
      >
        Row B
      </div>
    </section>
  `,
})
class BoundHostComponent {
  readonly items: readonly AndesDropdownMenuItemDef[] = [
    { key: 'open', label: 'Open' },
    { key: 'archive', label: 'Archive' },
    { type: 'divider' },
    { key: 'remove', label: 'Remove', danger: true },
  ];
  readonly selected = signal<readonly string[]>([]);
  readonly clicks: AndesContextMenuClickEvent[] = [];
}

describe('AndesContextMenu', () => {
  withElementGeometry();

  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  beforeEach(async () => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  afterEach(() => {
    fixture.destroy();
    document
      .querySelectorAll('.andes-context-menu__anchor')
      .forEach((anchor) => anchor.remove());
  });

  const area = () => byId('area');
  const anchor = () =>
    document.querySelector<HTMLElement>('.andes-context-menu__anchor');

  async function openWithRightClick(x = 120, y = 80) {
    const event = rightClick(area(), x, y);
    await settle(fixture);
    return event;
  }

  describe('opening', () => {
    it('stays closed until asked', () => {
      expect(menus()).toHaveLength(0);
    });

    it('opens on right-click at the pointer and suppresses the native menu', async () => {
      const event = await openWithRightClick(120, 80);

      expect(event.defaultPrevented).toBe(true);
      expect(menus()).toHaveLength(1);
      expect(host.open()).toBe(true);
      expect(host.changes).toEqual([{ open: true, source: 'context-menu' }]);
      expect(anchor()?.style.left).toBe('120px');
      expect(anchor()?.style.top).toBe('80px');
    });

    it('opens from a right-click on a descendant of the area', async () => {
      rightClick(byId('inner'), 5, 6);
      await settle(fixture);

      expect(menus()).toHaveLength(1);
    });

    it('anchors the panel below and aligned to the start of the point', async () => {
      await openWithRightClick();
      const pane = document.querySelector('.andes-overlay-pane');
      const panel = menus()[0];

      expect(pane).toBeTruthy();
      expect(panel?.getAttribute('data-side')).toBe('bottom');
      expect(panel?.getAttribute('data-align')).toBe('start');
    });

    it('does not open on a left click', async () => {
      area().click();
      await settle(fixture);

      expect(menus()).toHaveLength(0);
    });

    it('leaves the native menu alone outside the area', async () => {
      const event = rightClick(byId('outside'), 4, 4);
      await settle(fixture);

      expect(event.defaultPrevented).toBe(false);
      expect(menus()).toHaveLength(0);
    });

    it('leaves the native menu alone while the menu is disabled', async () => {
      host.disabled.set(true);
      await settle(fixture);

      const event = rightClick(area(), 1, 1);
      await settle(fixture);

      expect(event.defaultPrevented).toBe(false);
      expect(menus()).toHaveLength(0);
    });

    it('leaves the native menu alone while the area is disabled', async () => {
      host.areaDisabled.set(true);
      await settle(fixture);

      const event = rightClick(area(), 1, 1);
      await settle(fixture);

      expect(event.defaultPrevented).toBe(false);
      expect(menus()).toHaveLength(0);
      expect(area().hasAttribute('data-disabled')).toBe(true);
    });

    it('closes when it becomes disabled while open', async () => {
      await openWithRightClick();
      host.disabled.set(true);
      await settle(fixture);

      expect(menus()).toHaveLength(0);
      expect(host.open()).toBe(false);
    });

    it('moves to the new point on a second right-click instead of stacking', async () => {
      await openWithRightClick(10, 10);
      rightClick(area(), 50, 60);
      await settle(fixture);

      expect(menus()).toHaveLength(1);
      expect(
        document.querySelectorAll('.andes-context-menu__anchor'),
      ).toHaveLength(1);
      expect(anchor()?.style.left).toBe('50px');
      expect(anchor()?.style.top).toBe('60px');
      expect(host.changes).toEqual([{ open: true, source: 'context-menu' }]);
    });

    it('removes its point anchor when closed', async () => {
      await openWithRightClick();
      pressKey(document.body, 'Escape');
      await settle(fixture);

      expect(anchor()).toBeNull();
    });

    it('marks the area with data-state', async () => {
      expect(area().getAttribute('data-state')).toBe('closed');
      await openWithRightClick();
      expect(area().getAttribute('data-state')).toBe('open');
    });

    it('opens through the open binding, at the area', async () => {
      host.open.set(true);
      await settle(fixture);

      expect(menus()).toHaveLength(1);
    });

    it('exposes the area context while open and reports it on item clicks', async () => {
      await openWithRightClick();
      byId('rename').click();
      await settle(fixture);

      expect(host.clicks).toHaveLength(1);
      expect(host.clicks[0]?.key).toBe('rename');
      expect(host.clicks[0]?.context).toEqual({ id: 7 });
    });
  });

  describe('keyboard', () => {
    function stubRect(element: HTMLElement, left: number, top: number) {
      element.getBoundingClientRect = () =>
        ({
          left,
          top,
          right: left + 100,
          bottom: top + 40,
          width: 100,
          height: 40,
          x: left,
          y: top,
          toJSON: () => ({}),
        }) as DOMRect;
    }

    it('opens at the focused element from the context-menu key', async () => {
      stubRect(area(), 30, 40);
      area().focus();
      const event = pressKey(area(), 'ContextMenu');
      await settle(fixture);

      expect(event.defaultPrevented).toBe(true);
      expect(menus()).toHaveLength(1);
      expect(anchor()?.style.left).toBe('30px');
      expect(anchor()?.style.top).toBe('40px');
      expect(host.changes).toEqual([{ open: true, source: 'keyboard' }]);
    });

    it('opens from Shift+F10', async () => {
      stubRect(area(), 5, 6);
      pressKey(area(), 'F10', { shiftKey: true });
      await settle(fixture);

      expect(menus()).toHaveLength(1);
    });

    it('ignores a bare F10', async () => {
      pressKey(area(), 'F10');
      await settle(fixture);

      expect(menus()).toHaveLength(0);
    });

    it('opens at the focused descendant, not the whole area', async () => {
      stubRect(byId('inner'), 77, 88);
      pressKey(byId('inner'), 'ContextMenu');
      await settle(fixture);

      expect(anchor()?.style.left).toBe('77px');
      expect(anchor()?.style.top).toBe('88px');
    });

    it('treats a coordinate-less contextmenu event as the keyboard gesture', async () => {
      stubRect(area(), 12, 14);
      const event = rightClick(area(), 0, 0, { button: 0 });
      await settle(fixture);

      expect(event.defaultPrevented).toBe(true);
      expect(anchor()?.style.left).toBe('12px');
      expect(host.changes[0]?.source).toBe('keyboard');
    });

    it('does not touch the keys while disabled', async () => {
      host.disabled.set(true);
      await settle(fixture);
      const event = pressKey(area(), 'ContextMenu');

      expect(event.defaultPrevented).toBe(false);
    });

    it('moves focus to the first enabled item on open', async () => {
      area().focus();
      await openWithRightClick();

      expect(document.activeElement).toBe(byId('copy'));
    });

    it('leaves focus where it was with autoFocus off', async () => {
      host.autoFocus.set(false);
      await settle(fixture);
      area().focus();
      await openWithRightClick();

      expect(menus()).toHaveLength(1);
      expect(document.activeElement).toBe(area());
    });

    it('moves through the items with the arrow keys, skipping disabled ones', async () => {
      await openWithRightClick();

      pressKey(byId('copy'), 'ArrowDown');
      fixture.detectChanges();
      expect(document.activeElement).toBe(byId('rename'));

      pressKey(byId('rename'), 'ArrowUp');
      fixture.detectChanges();
      expect(document.activeElement).toBe(byId('copy'));
    });

    it('closes on Escape and returns focus to the element it came from', async () => {
      area().focus();
      await openWithRightClick();
      expect(document.activeElement).toBe(byId('copy'));

      pressKey(document.body, 'Escape');
      await settle(fixture);

      expect(menus()).toHaveLength(0);
      expect(document.activeElement).toBe(area());
      expect(host.changes.at(-1)).toEqual({
        open: false,
        source: 'escape-key',
      });
    });

    it('closes on Tab', async () => {
      area().focus();
      await openWithRightClick();
      pressKey(byId('copy'), 'Tab');
      await settle(fixture);

      expect(menus()).toHaveLength(0);
      expect(host.changes.at(-1)?.source).toBe('tab-out');
    });

    it('opens a submenu with ArrowRight and closes only it with ArrowLeft', async () => {
      await openWithRightClick();
      byId('shareTrigger').focus();
      pressKey(byId('shareTrigger'), 'ArrowRight');
      await settle(fixture);
      expect(menus()).toHaveLength(2);
      expect(document.activeElement).toBe(byId('email'));

      pressKey(byId('email'), 'ArrowLeft');
      await settle(fixture);
      expect(menus()).toHaveLength(1);
      expect(document.activeElement).toBe(byId('shareTrigger'));
    });
  });

  describe('dismissal', () => {
    it('closes on a click outside', async () => {
      await openWithRightClick();
      byId('outside').click();
      await settle(fixture);

      expect(menus()).toHaveLength(0);
      expect(host.changes.at(-1)).toEqual({
        open: false,
        source: 'outside-click',
      });
    });

    it('closes on a click on the area itself', async () => {
      await openWithRightClick();
      area().click();
      await settle(fixture);

      expect(menus()).toHaveLength(0);
    });

    it('closes when the native menu is requested elsewhere on the page', async () => {
      await openWithRightClick();
      rightClick(byId('outside'), 3, 3);
      await settle(fixture);

      expect(menus()).toHaveLength(0);
    });

    it('does not count the release of the opening right button as a click away', async () => {
      await openWithRightClick();
      document.body.dispatchEvent(
        new MouseEvent('auxclick', { bubbles: true, button: 2 }),
      );
      await settle(fixture);

      expect(menus()).toHaveLength(1);
    });

    it('keeps the native menu out of the panel', async () => {
      await openWithRightClick();
      const event = rightClick(byId('rename'), 1, 1);

      expect(event.defaultPrevented).toBe(true);
    });

    it('closes when the page scrolls, but not when the panel does', async () => {
      await openWithRightClick();
      menus()[0]?.dispatchEvent(new Event('scroll'));
      await settle(fixture);
      expect(menus()).toHaveLength(1);

      document.dispatchEvent(new Event('scroll'));
      await settle(fixture);
      expect(menus()).toHaveLength(0);
      expect(host.changes.at(-1)?.source).toBe('scroll');
    });

    it('closes on a window resize', async () => {
      await openWithRightClick();
      window.dispatchEvent(new Event('resize'));
      await settle(fixture);

      expect(menus()).toHaveLength(0);
    });

    it('stays put on scroll with closeOnScroll off', async () => {
      host.closeOnScroll.set(false);
      await settle(fixture);
      await openWithRightClick();
      document.dispatchEvent(new Event('scroll'));
      await settle(fixture);

      expect(menus()).toHaveLength(1);
    });
  });

  describe('items', () => {
    it('closes after a plain item and reports its key path', async () => {
      await openWithRightClick();
      byId('copy').click();
      await settle(fixture);

      expect(host.clicks.map((click) => click.key)).toEqual(['copy']);
      expect(host.clicks[0]?.keyPath).toEqual(['copy']);
      expect(menus()).toHaveLength(0);
      expect(host.changes.at(-1)).toEqual({ open: false, source: 'item' });
    });

    it('does not activate a disabled item', async () => {
      await openWithRightClick();
      byId('paste').click();
      await settle(fixture);

      expect(host.clicks).toHaveLength(0);
      expect(menus()).toHaveLength(1);
    });

    it('keeps the menu open for checkbox and radio items', async () => {
      await openWithRightClick();

      byId('hidden').click();
      fixture.detectChanges();
      expect(host.hidden()).toBe(true);
      expect(byId('hidden').getAttribute('aria-checked')).toBe('true');

      byId('viewGrid').click();
      fixture.detectChanges();
      expect(byId('viewGrid').getAttribute('aria-checked')).toBe('true');
      expect(byId('viewList').getAttribute('aria-checked')).toBe('false');
      expect(menus()).toHaveLength(1);
    });

    it('reports the full key path of a submenu item', async () => {
      await openWithRightClick();
      byId('shareTrigger').click();
      await settle(fixture);
      byId('email').click();
      await settle(fixture);

      expect(host.clicks[0]?.keyPath).toEqual(['email', 'share']);
      expect(menus()).toHaveLength(0);
    });

    it('has the menu roles', async () => {
      await openWithRightClick();

      expect(menus()[0]?.getAttribute('role')).toBe('menu');
      expect(byId('copy').getAttribute('role')).toBe('menuitem');
      expect(byId('hidden').getAttribute('role')).toBe('menuitemcheckbox');
      expect(byId('viewList').getAttribute('role')).toBe('menuitemradio');
      expect(byId('shareTrigger').getAttribute('aria-haspopup')).toBe('menu');
      expect(byId('delete').getAttribute('data-variant')).toBe('destructive');
    });
  });

  describe('long press', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    /** Moves the clock past the 30ms press delay of the host, then renders what it did. */
    async function elapse(ms = 60) {
      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    }

    it('opens under the finger after the delay', async () => {
      pointer(area(), 'pointerdown', { x: 40, y: 50, pointerType: 'touch' });
      expect(menus()).toHaveLength(0);
      await elapse();

      expect(menus()).toHaveLength(1);
      expect(anchor()?.style.left).toBe('40px');
      expect(anchor()?.style.top).toBe('50px');
      expect(host.changes).toEqual([{ open: true, source: 'long-press' }]);
    });

    it('also works for a pen', async () => {
      pointer(area(), 'pointerdown', { pointerType: 'pen' });
      await elapse();

      expect(menus()).toHaveLength(1);
    });

    it('does not open if the finger lifts first', async () => {
      pointer(area(), 'pointerdown', { pointerType: 'touch' });
      pointer(area(), 'pointerup', { pointerType: 'touch' });
      await elapse();

      expect(menus()).toHaveLength(0);
    });

    it('does not open if the finger drifts', async () => {
      pointer(area(), 'pointerdown', { x: 0, y: 0, pointerType: 'touch' });
      pointer(area(), 'pointermove', { x: 30, y: 0, pointerType: 'touch' });
      await elapse();

      expect(menus()).toHaveLength(0);
    });

    it('tolerates a small wobble', async () => {
      pointer(area(), 'pointerdown', { x: 0, y: 0, pointerType: 'touch' });
      pointer(area(), 'pointermove', { x: 4, y: 3, pointerType: 'touch' });
      await elapse();

      expect(menus()).toHaveLength(1);
    });

    it('is ignored for a mouse', async () => {
      pointer(area(), 'pointerdown', { pointerType: 'mouse' });
      await elapse();

      expect(menus()).toHaveLength(0);
    });

    it('is off with a zero delay', async () => {
      host.longPressDelay.set(0);
      await elapse(0);
      pointer(area(), 'pointerdown', { pointerType: 'touch' });
      await elapse();

      expect(menus()).toHaveLength(0);
    });

    it('survives the lift-off click, then closes on the next outside click', async () => {
      pointer(area(), 'pointerdown', { pointerType: 'touch' });
      await elapse();

      pointer(area(), 'pointerup', { pointerType: 'touch' });
      area().click();
      await elapse(0);
      expect(menus()).toHaveLength(1);

      byId('outside').click();
      await elapse(0);
      expect(menus()).toHaveLength(0);
    });

    it('does not reopen from the contextmenu event a phone sends after the press', async () => {
      pointer(area(), 'pointerdown', { x: 40, y: 50, pointerType: 'touch' });
      await elapse();
      rightClick(area(), 41, 51, { button: 0 });
      await elapse(0);

      expect(menus()).toHaveLength(1);
      expect(anchor()?.style.left).toBe('40px');
      expect(host.changes).toHaveLength(1);
    });
  });

  describe('motion and styling contract', () => {
    const css = readFileSync(
      'packages/ui/src/lib/dropdown-menu/dropdown-menu.css',
      'utf8',
    );

    it('inherits the shared exit animation for a closing panel', () => {
      expect(css).toMatch(
        /\.andes-dropdown-menu__content\[data-andes-closing\]/,
      );
      expect(css).toMatch(/animation: andes-dropdown-menu-exit/);
    });

    it('turns animation off for reduced motion', () => {
      // Enter and exit both sit inside the no-preference query.
      const query = css.indexOf(
        '@media (prefers-reduced-motion: no-preference)',
      );
      expect(query).toBeGreaterThan(-1);
      expect(
        css.indexOf('animation: andes-dropdown-menu-enter'),
      ).toBeGreaterThan(query);
      expect(css.indexOf('[data-andes-closing]')).toBeGreaterThan(query);
    });

    /** Lays the panel out at a corner, as the overlay would. */
    function layOutPanelAt(left: number, top: number) {
      return vi
        .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
        .mockImplementation(() => new DOMRect(left, top, 100, 100));
    }

    it('grows out of the corner that sits on the pointer', async () => {
      const layout = layOutPanelAt(200, 200);
      await openWithRightClick(200, 200);

      expect(menus()[0]?.style.transformOrigin).toBe('left top');
      layout.mockRestore();
    });

    it('grows from the other corner once flipped away from the edges', async () => {
      const layout = layOutPanelAt(100, 100);
      await openWithRightClick(200, 200);

      expect(menus()[0]?.style.transformOrigin).toBe('right bottom');
      layout.mockRestore();
    });

    it('opens without motion from the keyboard', async () => {
      pressKey(area(), 'ContextMenu');
      await settle(fixture);

      expect(menus()[0]?.hasAttribute('data-instant')).toBe(true);
    });

    it('animates an opening from the pointer', async () => {
      await openWithRightClick();

      expect(menus()[0]?.hasAttribute('data-instant')).toBe(false);
    });

    it('scales only when motion is welcome, leaving faster than it came', () => {
      const own = readFileSync(
        'packages/ui/src/lib/context-menu/context-menu.css',
        'utf8',
      );
      const query = own.indexOf(
        '@media (prefers-reduced-motion: no-preference)',
      );

      expect(
        own.indexOf('animation: andes-context-menu-enter'),
      ).toBeGreaterThan(query);
      expect(own).toMatch(
        /andes-context-menu-enter var\(--andes-motion-duration-mid/,
      );
      expect(own).toMatch(
        /andes-context-menu-exit var\(--andes-motion-duration-fast/,
      );
    });

    it('renders the panel on the shared panel class, with the font set on its root', async () => {
      await openWithRightClick();

      expect(menus()[0]?.classList).toContain('andes-dropdown-menu__content');
      expect(css).toMatch(
        /\.andes-dropdown-menu__content \{[^}]*font-family: var\(--andes-font-family\)/,
      );
    });
  });
});

describe('AndesContextMenu bound to areas', () => {
  withElementGeometry();

  let fixture: ComponentFixture<BoundHostComponent>;
  let host: BoundHostComponent;

  beforeEach(async () => {
    fixture = TestBed.createComponent(BoundHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  afterEach(() => fixture.destroy());

  it('serves several areas from one menu, each with its own context', async () => {
    rightClick(byId('rowA'), 10, 10);
    await settle(fixture);
    itemByText('Archive').click();
    await settle(fixture);

    rightClick(byId('rowB'), 20, 20);
    await settle(fixture);
    itemByText('Archive').click();
    await settle(fixture);

    expect(host.clicks.map((click) => click.context)).toEqual([
      'row-a',
      'row-b',
    ]);
  });

  it('lets the innermost area win', async () => {
    rightClick(byId('rowA'), 10, 10);
    await settle(fixture);

    expect(menus()).toHaveLength(1);
    itemByText('Open').click();
    await settle(fixture);
    expect(host.clicks[0]?.context).toBe('row-a');
  });

  it('falls back to the outer area outside the rows', async () => {
    rightClick(byId('outerText'), 10, 10);
    await settle(fixture);
    itemByText('Open').click();
    await settle(fixture);

    expect(host.clicks[0]?.context).toBe('outer');
  });

  it('renders the items array and reports the matching entry', async () => {
    rightClick(byId('rowA'), 10, 10);
    await settle(fixture);

    expect(menus()[0]?.querySelectorAll('[role="separator"]')).toHaveLength(1);
    byId('rowA').click();
    await settle(fixture);
    rightClick(byId('rowA'), 10, 10);
    await settle(fixture);

    const remove = Array.from(
      menus()[0]?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [],
    ).find((item) => item.textContent?.includes('Remove'));
    remove?.click();
    await settle(fixture);

    expect(host.clicks.at(-1)?.item).toEqual({
      key: 'remove',
      label: 'Remove',
      danger: true,
    });
    expect(host.selected()).toEqual(['remove']);
  });

  it('leaves no point anchor behind once destroyed', async () => {
    rightClick(byId('rowA'), 10, 10);
    await settle(fixture);
    fixture.destroy();

    expect(
      document.querySelectorAll('.andes-context-menu__anchor'),
    ).toHaveLength(0);
  });
});

@Component({
  imports: [
    AndesContextMenu,
    AndesContextMenuTrigger,
    AndesDropdownMenuItem,
    AndesDropdownMenuSub,
    AndesDropdownMenuSubTrigger,
    AndesDropdownMenuSubContent,
  ],
  template: `
    <andes-context-menu (itemClick)="clicks.push($event.key)">
      <div id="board" tabindex="0" andesContextMenuTrigger>Board</div>
      <andes-dropdown-menu-item id="dup" key="duplicate" shortcut="Ctrl+D">
        Duplicate
      </andes-dropdown-menu-item>
      <andes-dropdown-menu-item key="lock" shortcut="Ctrl+L" [disabled]="true">
        Lock
      </andes-dropdown-menu-item>
      <andes-dropdown-menu-sub key="more">
        <andes-dropdown-menu-sub-trigger>More</andes-dropdown-menu-sub-trigger>
        <andes-dropdown-menu-sub-content>
          <andes-dropdown-menu-item key="move" shortcut="Ctrl+M">
            Move
          </andes-dropdown-menu-item>
        </andes-dropdown-menu-sub-content>
      </andes-dropdown-menu-sub>
    </andes-context-menu>
    <andes-context-menu
      #listed="andesContextMenu"
      [items]="items"
      (itemClick)="clicks.push($event.key)"
    />
    <div id="list" tabindex="0" [andesContextMenuTrigger]="listed">List</div>
  `,
})
class ShortcutHostComponent {
  readonly items: readonly AndesDropdownMenuItemDef[] = [
    { key: 'rename', label: 'Rename', shortcut: 'F2' },
  ];
  readonly clicks: string[] = [];
}

describe('AndesContextMenu item shortcuts', () => {
  withElementGeometry();

  let fixture: ComponentFixture<ShortcutHostComponent>;
  let host: ShortcutHostComponent;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ShortcutHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  afterEach(() => fixture.destroy());

  async function open(area = 'board') {
    rightClick(byId(area), 10, 10);
    await settle(fixture);
  }

  it('shows the shortcut as key caps and announces it on the item', async () => {
    await open();

    expect(byId('dup').querySelectorAll('andes-kbd kbd').length).toBe(2);
    expect(byId('dup').getAttribute('aria-keyshortcuts')).toBe('Control+D');
  });

  it('runs the item and closes when its shortcut is pressed', async () => {
    await open();
    const event = pressKey(byId('dup'), 'd', { ctrlKey: true });
    await settle(fixture);

    expect(host.clicks).toEqual(['duplicate']);
    expect(event.defaultPrevented).toBe(true);
    expect(menus()).toHaveLength(0);
  });

  it('ignores the shortcut while the menu is closed', async () => {
    const event = pressKey(byId('board'), 'd', { ctrlKey: true });
    await settle(fixture);

    expect(host.clicks).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });

  it('leaves the shortcut of a disabled item to the browser', async () => {
    await open();
    const event = pressKey(byId('dup'), 'l', { ctrlKey: true });
    await settle(fixture);

    expect(host.clicks).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });

  it('keeps the shortcut of a closed submenu asleep', async () => {
    await open();
    const event = pressKey(byId('dup'), 'm', { ctrlKey: true });
    await settle(fixture);

    expect(host.clicks).toEqual([]);
    expect(event.defaultPrevented).toBe(false);
  });

  it('takes the shortcut from an items array entry', async () => {
    await open('list');
    pressKey(document.body, 'F2');
    await settle(fixture);

    expect(host.clicks).toEqual(['rename']);
  });
});

@Component({
  imports: [AndesContextMenu, AndesContextMenuTrigger, AndesDropdownMenuItem],
  template: `
    <andes-context-menu (itemClick)="clicks.push($event.key)">
      <div id="card" tabindex="0" andesContextMenuTrigger>Card</div>
      <andes-dropdown-menu-item id="open" key="open">
        Open
      </andes-dropdown-menu-item>
      <andes-dropdown-menu-item
        id="trash"
        key="trash"
        variant="destructive"
        confirmLabel="Press again to delete"
        shortcut="Ctrl+D"
      >
        Delete
      </andes-dropdown-menu-item>
    </andes-context-menu>
  `,
})
class ConfirmHostComponent {
  readonly clicks: string[] = [];
}

describe('AndesContextMenu items that confirm', () => {
  withElementGeometry();

  let fixture: ComponentFixture<ConfirmHostComponent>;
  let host: ConfirmHostComponent;

  beforeEach(async () => {
    fixture = TestBed.createComponent(ConfirmHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
    await open();
  });

  afterEach(() => fixture.destroy());

  async function open() {
    rightClick(byId('card'), 10, 10);
    await settle(fixture);
  }

  const armed = () => byId('trash').hasAttribute('data-confirming');

  async function press(init: MouseEventInit = {}) {
    byId('trash').dispatchEvent(
      new MouseEvent('click', { bubbles: true, ...init }),
    );
    await settle(fixture);
  }

  it('asks for a second press instead of running on the first', async () => {
    await press();

    expect(host.clicks).toEqual([]);
    expect(menus()).toHaveLength(1);
    expect(armed()).toBe(true);
    expect(byId('trash').textContent).toContain('Press again to delete');
  });

  it('runs on the second press', async () => {
    await press();
    await press();

    expect(host.clicks).toEqual(['trash']);
    expect(menus()).toHaveLength(0);
  });

  it('does not take the second half of a double click as the confirmation', async () => {
    await press({ detail: 1 });
    await press({ detail: 2 });

    expect(host.clicks).toEqual([]);
    expect(armed()).toBe(true);
  });

  it('does not take a held key as the confirmation', async () => {
    byId('trash').focus();
    pressKey(byId('trash'), 'Enter');
    pressKey(byId('trash'), 'Enter', { repeat: true });
    await settle(fixture);

    expect(host.clicks).toEqual([]);
    expect(armed()).toBe(true);
  });

  it('confirms through the keyboard with two presses', async () => {
    byId('trash').focus();
    pressKey(byId('trash'), 'Enter');
    pressKey(byId('trash'), 'Enter');
    await settle(fixture);

    expect(host.clicks).toEqual(['trash']);
  });

  it('asks twice when run by its shortcut too', async () => {
    pressKey(byId('open'), 'd', { ctrlKey: true });
    await settle(fixture);
    expect(host.clicks).toEqual([]);
    expect(document.activeElement).toBe(byId('trash'));

    pressKey(byId('trash'), 'd', { ctrlKey: true });
    await settle(fixture);
    expect(host.clicks).toEqual(['trash']);
  });

  it('stands down when focus moves to another item', async () => {
    byId('trash').focus();
    await press();
    byId('open').focus();
    await settle(fixture);

    expect(armed()).toBe(false);
    expect(byId('trash').textContent).not.toContain('Press again');
  });

  it('stands down when the menu closes', async () => {
    await press();
    pressKey(document.body, 'Escape');
    await settle(fixture);
    await open();

    expect(armed()).toBe(false);
  });
});

describe('AndesContextMenu items that confirm, with a mouse', () => {
  it('stands down when the pointer leaves the row', async () => {
    const fixture = TestBed.createComponent(ConfirmHostComponent);
    await settle(fixture);
    rightClick(byId('card'), 10, 10);
    await settle(fixture);
    byId('trash').click();
    await settle(fixture);

    pointer(byId('trash'), 'pointerleave', { pointerType: 'mouse' });
    await settle(fixture);

    expect(byId('trash').hasAttribute('data-confirming')).toBe(false);
    fixture.destroy();
  });
});

interface PendingItems {
  readonly context: unknown;
  readonly resolve: (items: readonly AndesDropdownMenuItemDef[]) => void;
  readonly reject: (error: Error) => void;
}

@Component({
  imports: [AndesContextMenu, AndesContextMenuTrigger],
  template: `
    <andes-context-menu
      #menu="andesContextMenu"
      [items]="load"
      (itemClick)="clicks.push($event)"
    />
    <div
      id="first"
      tabindex="0"
      [andesContextMenuTrigger]="menu"
      andesContextMenuContext="first"
    >
      First
    </div>
    <div
      id="second"
      tabindex="0"
      [andesContextMenuTrigger]="menu"
      andesContextMenuContext="second"
    >
      Second
    </div>
  `,
})
class AsyncHostComponent {
  readonly requests: PendingItems[] = [];
  readonly clicks: AndesContextMenuClickEvent[] = [];
  readonly load: AndesContextMenuItemsResolver = (context) =>
    new Promise((resolve, reject) =>
      this.requests.push({ context, resolve, reject }),
    );
}

@Component({
  imports: [AndesContextMenu, AndesContextMenuTrigger],
  template: `
    <andes-context-menu [items]="load">
      <div id="direct" andesContextMenuTrigger>Direct</div>
    </andes-context-menu>
  `,
})
class DirectItemsHostComponent {
  readonly load: AndesContextMenuItemsResolver = (context) => [
    { key: 'copy', label: `Copy ${context ?? 'direct'}` },
  ];
}

describe('AndesContextMenu with items that load', () => {
  withElementGeometry();

  let fixture: ComponentFixture<AsyncHostComponent>;
  let host: AsyncHostComponent;
  const errors: unknown[] = [];

  beforeEach(async () => {
    errors.length = 0;
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ErrorHandler,
          useValue: { handleError: (error: unknown) => errors.push(error) },
        },
      ],
    });
    fixture = TestBed.createComponent(AsyncHostComponent);
    host = fixture.componentInstance;
    await settle(fixture);
  });

  afterEach(() => fixture.destroy());

  async function open(area = 'first') {
    byId(area).focus();
    rightClick(byId(area), 10, 10);
    await settle(fixture);
  }

  async function answer(request: number, label: string) {
    host.requests[request]?.resolve([{ key: label, label }]);
    await settle(fixture);
  }

  it('asks for the items of the area it opens from, showing a loading row', async () => {
    await open('second');

    expect(host.requests.map((request) => request.context)).toEqual(['second']);
    expect(menus()[0]?.textContent).toContain('Loading');
    expect(menus()[0]?.getAttribute('aria-busy')).toBe('true');
    expect(document.activeElement).toBe(menus()[0]);
  });

  it('replaces the loading row with the items and focuses the first', async () => {
    await open();
    await answer(0, 'Rename');

    expect(menus()[0]?.textContent).not.toContain('Loading');
    expect(menus()[0]?.hasAttribute('aria-busy')).toBe(false);
    expect(document.activeElement).toBe(itemByText('Rename'));

    itemByText('Rename').click();
    await settle(fixture);
    expect(host.clicks[0]?.item).toEqual({ key: 'Rename', label: 'Rename' });
  });

  it('ignores the answer for an area it has since left', async () => {
    await open('first');
    await open('second');
    await answer(1, 'Second item');
    await answer(0, 'First item');

    expect(menus()[0]?.textContent).toContain('Second item');
    expect(menus()[0]?.textContent).not.toContain('First item');
  });

  it('asks again on the next opening, never showing the old items', async () => {
    await open();
    await answer(0, 'Rename');
    pressKey(document.body, 'Escape');
    await settle(fixture);
    await open();

    expect(host.requests).toHaveLength(2);
    expect(menus()[0]?.textContent).toContain('Loading');
    expect(menus()[0]?.textContent).not.toContain('Rename');
  });

  it('closes with Escape while loading and returns focus to the area', async () => {
    await open();
    pressKey(menus()[0] as HTMLElement, 'Escape');
    await settle(fixture);

    expect(menus()).toHaveLength(0);
    expect(document.activeElement).toBe(byId('first'));
  });

  it('shows items answered at once, without a loading row', async () => {
    const direct = TestBed.createComponent(DirectItemsHostComponent);
    await settle(direct);
    rightClick(byId('direct'), 1, 1);
    await settle(direct);

    expect(menus()[0]?.textContent).toContain('Copy direct');
    expect(menus()[0]?.textContent).not.toContain('Loading');
    direct.destroy();
  });

  it('says the actions could not load and reports the error', async () => {
    await open();
    host.requests[0]?.reject(new Error('offline'));
    await settle(fixture);

    expect(menus()[0]?.textContent).toContain('Could not load the actions');
    expect(errors).toEqual([new Error('offline')]);
  });
});
