import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AndesListNavigation } from '@andes-ng/primitives';

import { focused, pressKey, withElementGeometry } from '../../testing/keyboard';
import { must } from '../../testing/must';
import { AndesDropdownMenu } from './dropdown-menu';
import { AndesDropdownMenuContent } from './dropdown-menu-content';
import { AndesDropdownMenuItem } from './dropdown-menu-item';
import { AndesDropdownMenuSub } from './dropdown-menu-sub';
import { AndesDropdownMenuSubContent } from './dropdown-menu-sub-content';
import { AndesDropdownMenuSubTrigger } from './dropdown-menu-sub-trigger';
import { AndesDropdownMenuTrigger } from './dropdown-menu-trigger';

@Component({
  imports: [
    AndesDropdownMenu,
    AndesDropdownMenuTrigger,
    AndesDropdownMenuContent,
    AndesDropdownMenuItem,
    AndesDropdownMenuSub,
    AndesDropdownMenuSubTrigger,
    AndesDropdownMenuSubContent,
  ],
  template: `
    <andes-dropdown-menu>
      <button type="button" id="trigger" andesDropdownMenuTrigger>
        Actions
      </button>
      <andes-dropdown-menu-content>
        <andes-dropdown-menu-item id="edit">Edit</andes-dropdown-menu-item>
        <andes-dropdown-menu-item id="move">Move</andes-dropdown-menu-item>
        <andes-dropdown-menu-sub>
          <andes-dropdown-menu-sub-trigger id="share"
            >Share</andes-dropdown-menu-sub-trigger
          >
          <andes-dropdown-menu-sub-content>
            <andes-dropdown-menu-item id="mail">Mail</andes-dropdown-menu-item>
          </andes-dropdown-menu-sub-content>
        </andes-dropdown-menu-sub>
      </andes-dropdown-menu-content>
    </andes-dropdown-menu>
  `,
})
class Host {}

/** The keyboard contract of a menu button, from the WAI-ARIA Authoring Practices. */
describe('AndesDropdownMenu keyboard and focus', () => {
  withElementGeometry();

  const byId = (id: string): HTMLElement =>
    must(document.getElementById(id) ?? undefined, id);
  const menus = () => document.querySelectorAll('[role="menu"]');

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve));
    };
    const press = async (key: string) => {
      pressKey(focused(), key);
      await settle();
    };
    byId('trigger').focus();
    return { fixture, settle, press };
  }

  it('moves no focus once destroyed, even if it was about to focus the last item', async () => {
    const { fixture } = await setup();
    const focusLast = vi.spyOn(AndesListNavigation.prototype, 'focusLast');
    vi.useFakeTimers();
    try {
      pressKey(focused(), 'ArrowUp');
      fixture.destroy();
      await vi.runAllTimersAsync();
    } finally {
      vi.useRealTimers();
    }

    expect(focusLast).not.toHaveBeenCalled();
    focusLast.mockRestore();
  });

  it('opens with ArrowDown on the first item and with ArrowUp on the last', async () => {
    const { press } = await setup();

    await press('ArrowDown');
    expect(focused()).toBe(byId('edit'));

    await press('Escape');
    await press('ArrowUp');
    expect(focused()).toBe(byId('share'));
  });

  it('moves with the arrows, wrapping at both ends, and jumps with Home and End', async () => {
    const { press } = await setup();
    await press('ArrowDown');

    await press('ArrowUp');
    expect(focused()).toBe(byId('share'));
    await press('ArrowDown');
    expect(focused()).toBe(byId('edit'));
    await press('End');
    expect(focused()).toBe(byId('share'));
    await press('Home');
    expect(focused()).toBe(byId('edit'));
  });

  it('jumps to the item that starts with a typed character', async () => {
    const { press } = await setup();
    await press('ArrowDown');

    await press('m');

    await vi.waitFor(() => expect(focused()).toBe(byId('move')));
  });

  it('opens a submenu with ArrowRight and returns to its item with ArrowLeft', async () => {
    const { press } = await setup();
    await press('ArrowDown');
    await press('End');

    await press('ArrowRight');
    expect(focused()).toBe(byId('mail'));

    await press('ArrowLeft');
    expect(focused()).toBe(byId('share'));
    expect(menus()).toHaveLength(1);
  });

  it('mirrors the submenu arrows when the menu reads right to left', async () => {
    const { press } = await setup();
    await press('ArrowDown');
    // On the parent panel only, as a menu mounted in <body> carries its own direction.
    // The submenu's panel inherits nothing from it.
    must(menus()[0] as HTMLElement | undefined, 'menu').dir = 'rtl';
    await press('End');

    await press('ArrowLeft');
    expect(focused()).toBe(byId('mail'));

    await press('ArrowRight');
    expect(focused()).toBe(byId('share'));
    expect(menus()).toHaveLength(1);
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const { press } = await setup();
    await press('ArrowDown');

    await press('Escape');

    expect(menus()).toHaveLength(0);
    expect(focused()).toBe(byId('trigger'));
  });

  it('closes on Tab and lets focus leave from the trigger', async () => {
    const { press } = await setup();
    await press('ArrowDown');

    await press('Tab');

    expect(menus()).toHaveLength(0);
    expect(focused()).toBe(byId('trigger'));
  });
});
