import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { focused, pressKey } from '../../testing/keyboard';
import { must } from '../../testing/must';
import { AndesTree } from './tree';
import type { AndesTreeKey, AndesTreeNode } from './tree-types';

@Component({
  imports: [AndesTree],
  template: `<andes-tree
    aria-label="Folders"
    [nodes]="nodes"
    [(expandedKeys)]="expanded"
    [(selectedKeys)]="selected"
  />`,
})
class Host {
  readonly nodes: AndesTreeNode[] = [
    {
      key: 'docs',
      title: 'Documents',
      children: [{ key: 'cv', title: 'Resume' }],
    },
    { key: 'music', title: 'Music' },
  ];
  readonly expanded = signal<AndesTreeKey[]>([]);
  readonly selected = signal<AndesTreeKey[]>([]);
}

/** The keyboard contract of a tree view, from the WAI-ARIA Authoring Practices. */
describe('AndesTree keyboard and focus', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
    };
    await settle();
    const items = () =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
          '[role="treeitem"]',
        ),
      );
    const named = (title: string) =>
      must(
        items().find(
          (item) =>
            document
              .getElementById(item.getAttribute('aria-labelledby') ?? '')
              ?.textContent?.trim() === title,
        ),
        title,
      );
    const press = async (key: string) => {
      pressKey(focused(), key);
      await settle();
    };
    named('Documents').focus();
    return { host: fixture.componentInstance, items, named, press };
  }

  it('is a single tab stop', async () => {
    const { items } = await setup();

    expect(items().filter((item) => item.tabIndex === 0)).toHaveLength(1);
  });

  it('opens with ArrowRight, steps in, steps out and closes with ArrowLeft', async () => {
    const { host, named, press } = await setup();

    await press('ArrowRight');
    expect(host.expanded()).toEqual(['docs']);
    expect(focused()).toBe(named('Documents'));
    await press('ArrowRight');
    expect(focused()).toBe(named('Resume'));
    await press('ArrowLeft');
    expect(focused()).toBe(named('Documents'));
    await press('ArrowLeft');
    expect(host.expanded()).toEqual([]);
  });

  it('moves over the visible items with the arrows, Home and End', async () => {
    const { named, press } = await setup();

    await press('ArrowDown');
    expect(focused()).toBe(named('Music'));
    await press('ArrowUp');
    expect(focused()).toBe(named('Documents'));
    await press('End');
    expect(focused()).toBe(named('Music'));
    await press('Home');
    expect(focused()).toBe(named('Documents'));
  });

  it('selects the focused item with Enter and jumps to a typed title', async () => {
    const { host, named, press } = await setup();

    await press('m');
    expect(focused()).toBe(named('Music'));
    await press('Enter');

    expect(host.selected()).toEqual(['music']);
    expect(focused()).toBe(named('Music'));
  });
});
