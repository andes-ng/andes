import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesToolbar } from './toolbar';
import { AndesToolbarGroup } from './toolbar-group';
import { AndesToolbarItem } from './toolbar-item';

@Component({
  imports: [AndesToolbar, AndesToolbarGroup, AndesToolbarItem],
  template: `<andes-toolbar
    aria-label="Formatting"
    [layout]="layout()"
    (escaped)="escapes = escapes + 1"
  >
    <ng-container andesToolbarGroup>
      <ng-template andesToolbarItem>
        <button type="button">Bold</button>
      </ng-template>
      <ng-template andesToolbarItem>
        <button type="button" [disabled]="true">Italic</button>
      </ng-template>
      <ng-template andesToolbarItem key="link">
        <button type="button">Link</button>
      </ng-template>
    </ng-container>
    <ng-container andesToolbarGroup>
      <ng-template andesToolbarItem>
        <input aria-label="Width" />
      </ng-template>
      <ng-template andesToolbarItem [pinned]="true">
        <button type="button">Table</button>
      </ng-template>
    </ng-container>
  </andes-toolbar>`,
})
class Host {
  readonly layout = signal<'collapse' | 'wrap' | 'scroll'>('collapse');
  escapes = 0;
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await flush();
  const root: HTMLElement = fixture.nativeElement;
  const named = (name: string) =>
    Array.from(root.querySelectorAll('button')).find(
      (button) =>
        (button.textContent?.trim() || button.getAttribute('aria-label')) ===
        name,
    ) as HTMLButtonElement;
  const press = async (key: string) => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    await flush();
  };
  return {
    fixture,
    root,
    flush,
    named,
    press,
    host: fixture.componentInstance,
  };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('AndesToolbar', () => {
  it('is a named horizontal toolbar with its groups parted by decorative dividers', async () => {
    const { root } = await setup();
    const bar = root.querySelector('[role="toolbar"]');

    expect(bar?.getAttribute('aria-label')).toBe('Formatting');
    expect(bar?.getAttribute('aria-orientation')).toBe('horizontal');
    expect(root.querySelectorAll('andes-divider')).toHaveLength(1);
    expect(root.querySelector('[role="separator"]')).toBeNull();
  });

  it('is a single tab stop, leaving a text field its own', async () => {
    const { named, root } = await setup();

    expect(named('Bold').tabIndex).toBe(0);
    expect(named('Link').tabIndex).toBe(-1);
    expect(named('Table').tabIndex).toBe(-1);
    expect(root.querySelector('input')?.tabIndex).toBe(0);
  });

  it('moves with the arrow keys, Home and End, wrapping and skipping disabled controls', async () => {
    const { named, press } = await setup();
    named('Bold').focus();

    await press('ArrowRight');
    expect(document.activeElement).toBe(named('Link'));
    await press('ArrowRight');
    expect(document.activeElement).toBe(named('Table'));
    await press('ArrowRight');
    expect(document.activeElement).toBe(named('Bold'));
    await press('ArrowLeft');
    expect(document.activeElement).toBe(named('Table'));
    await press('Home');
    expect(document.activeElement).toBe(named('Bold'));
    await press('End');
    expect(document.activeElement).toBe(named('Table'));
    expect(named('Table').tabIndex).toBe(0);
    expect(named('Bold').tabIndex).toBe(-1);
  });

  it('reports Escape so that its owner can take the focus back', async () => {
    const { named, press, host } = await setup();
    named('Bold').focus();
    await press('Escape');

    expect(host.escapes).toBe(1);
  });

  describe('in a row too narrow for every control', () => {
    const sizes = ['offsetWidth', 'clientWidth'] as const;

    beforeEach(() => {
      for (const size of sizes) {
        Object.defineProperty(HTMLElement.prototype, size, {
          configurable: true,
          get(this: HTMLElement) {
            return this.classList.contains('andes-toolbar__row') ? 100 : 30;
          },
        });
      }
    });

    afterEach(() => {
      for (const size of sizes) {
        Reflect.deleteProperty(HTMLElement.prototype, size);
      }
    });

    const more = (root: HTMLElement) =>
      root.querySelector<HTMLButtonElement>(
        '[data-toolbar-more] button',
      ) as HTMLButtonElement;
    const panel = (root: HTMLElement) =>
      root.querySelector<HTMLElement>('.andes-toolbar__panel');

    it('puts the rest behind a More button but keeps pinned controls in the row', async () => {
      const { root, named, flush } = await setup();
      const row = root.querySelector('.andes-toolbar__row') as HTMLElement;

      expect(more(root).getAttribute('aria-label')).toBe('More');
      expect(more(root).getAttribute('aria-expanded')).toBe('false');
      expect(row.contains(named('Table'))).toBe(true);
      expect(named('Link')).toBeUndefined();

      more(root).click();
      await flush();
      expect(more(root).getAttribute('aria-expanded')).toBe('true');
      expect(panel(root)?.id).toBe(more(root).getAttribute('aria-controls'));
      expect(panel(root)?.contains(named('Link'))).toBe(true);

      document.body.dispatchEvent(new Event('pointerdown'));
      await flush();
      expect(panel(root)).toBeNull();
    });

    it('closes the panel with Escape and hands the focus back to More', async () => {
      const { root, press, flush, host } = await setup();
      more(root).focus();
      more(root).click();
      await flush();
      await press('Escape');

      expect(panel(root)).toBeNull();
      expect(document.activeElement).toBe(more(root));
      expect(host.escapes).toBe(0);
    });

    it('shows every control in several rows when asked to wrap', async () => {
      const { root, host, named, flush } = await setup();
      host.layout.set('wrap');
      await flush();

      expect(root.querySelector('[data-toolbar-more]')).toBeNull();
      expect(named('Link')).toBeDefined();
    });
  });
});
