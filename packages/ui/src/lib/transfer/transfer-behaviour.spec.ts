import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesTransfer, type AndesTransferItem } from './transfer';

const ITEMS: AndesTransferItem[] = [
  { key: 'a', title: 'Alpha' },
  { key: 'b', title: 'Camión', description: 'Vehículo' },
  { key: 'c', title: 'Charlie' },
];

@Component({
  imports: [AndesTransfer],
  template: `
    <andes-transfer
      aria-label="Roles"
      showSearch
      [dataSource]="dataSource()"
      [(targetKeys)]="targetKeys"
      [oneWay]="oneWay()"
      [loading]="loading()"
      [selectAllLabel]="selectAllLabel()"
      [moveToLabel]="moveToLabel()"
    />
  `,
})
class HostComponent {
  readonly dataSource = signal<readonly AndesTransferItem[]>(ITEMS);
  readonly targetKeys = signal<readonly string[]>([]);
  readonly oneWay = signal(false);
  readonly loading = signal(false);
  readonly selectAllLabel = signal('Select all in');
  readonly moveToLabel = signal('Move selected to');
}

async function setup(configure?: (host: HostComponent) => void) {
  const fixture = TestBed.createComponent(HostComponent);
  configure?.(fixture.componentInstance);
  document.body.appendChild(fixture.nativeElement);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await settle();
  const root = fixture.nativeElement as HTMLElement;
  const all = <T extends Element = HTMLElement>(selector: string) =>
    Array.from(root.querySelectorAll<T>(selector));
  const one = <T extends Element = HTMLElement>(selector: string) =>
    all<T>(selector)[0] as T;
  const list = (side: 'source' | 'target') => `[data-list="${side}"]`;
  const titles = (side: 'source' | 'target') =>
    all(`${list(side)} .andes-transfer__item-title`).map((el) =>
      el.textContent?.trim(),
    );
  const click = async (element: HTMLElement) => {
    element.click();
    await settle();
  };
  const search = async (side: 'source' | 'target', value: string) => {
    const input = one<HTMLInputElement>(`${list(side)} input[type="text"]`);
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  };
  return {
    host: fixture.componentInstance,
    root,
    settle,
    all,
    one,
    list,
    titles,
    click,
    search,
  };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe('AndesTransfer behaviour', () => {
  describe('loading', () => {
    it('covers both lists and blocks moving while the data loads', async () => {
      const { host, settle, all, one } = await setup();
      host.loading.set(true);
      await settle();

      expect(all('andes-spinner')).toHaveLength(2);
      expect(
        one<HTMLInputElement>('[data-slot="transfer-select-all"] input')
          .disabled,
      ).toBe(true);

      host.loading.set(false);
      await settle();

      expect(
        one<HTMLInputElement>('[data-slot="transfer-select-all"] input')
          .disabled,
      ).toBe(false);
    });
  });

  describe('search', () => {
    it('finds an accented title typed without accents', async () => {
      const { search, titles } = await setup();

      await search('source', 'camion');

      expect(titles('source')).toEqual(['Camión']);
    });
  });

  describe('target keys', () => {
    it('lists a key once when the value repeats it', async () => {
      const { titles, one, list } = await setup((host) =>
        host.targetKeys.set(['a', 'a']),
      );

      expect(titles('target')).toEqual(['Alpha']);
      expect(
        one(`${list('target')} [data-slot="transfer-count"]`).textContent,
      ).toContain('1 item');
    });
  });

  describe('wording', () => {
    it('names the select-all boxes and the move buttons in the given words', async () => {
      const { one } = await setup((host) => {
        host.selectAllLabel.set('Seleccionar todo en');
        host.moveToLabel.set('Mover a');
      });

      expect(
        one('[data-slot="transfer-select-all"] input').getAttribute(
          'aria-label',
        ),
      ).toBe('Seleccionar todo en Available');
      expect(
        one('[data-slot="transfer-move-forward"] button').getAttribute(
          'aria-label',
        ),
      ).toBe('Mover a Selected');
    });
  });

  describe('focus', () => {
    it('stays on the move button after it has nothing left to move', async () => {
      const { all, one, click } = await setup();
      await click(all('[data-slot="transfer-item"]')[0] as HTMLElement);
      const forward = one<HTMLButtonElement>(
        '[data-slot="transfer-move-forward"] button',
      );
      forward.focus();

      await click(forward);

      expect(document.activeElement).toBe(forward);
      expect(forward.getAttribute('aria-disabled')).toBe('true');
    });

    it('goes to the next remove button after a one-way removal', async () => {
      const { all, one, list, click } = await setup((host) => {
        host.oneWay.set(true);
        host.targetKeys.set(['a', 'b']);
      });
      const first = one<HTMLButtonElement>(`${list('target')} li button`);
      first.focus();

      await click(first);

      expect(document.activeElement).toBe(
        all(`${list('target')} li button`)[0],
      );
      expect(document.activeElement?.getAttribute('aria-label')).toBe(
        'Remove Camión',
      );
    });

    it('leaves Enter and Space to the remove button that has focus', async () => {
      const { host, all, list, settle } = await setup((h) => {
        h.oneWay.set(true);
        h.targetKeys.set(['a', 'b']);
      });
      const second = all(`${list('target')} li button`)[1] as HTMLElement;
      const press = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
      });

      second.dispatchEvent(press);
      await settle();

      expect(press.defaultPrevented).toBe(false);
      expect(host.targetKeys()).toEqual(['a', 'b']);
    });

    it('goes to the destination list when the keyboard empties a list', async () => {
      const { one, list, settle } = await setup((host) =>
        host.dataSource.set([{ key: 'a', title: 'Alpha' }]),
      );
      const source = one(`${list('source')} [role="listbox"]`);
      source.focus();

      source.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
      await settle();

      expect(document.activeElement).toBe(
        one(`${list('target')} [role="listbox"]`),
      );
    });
  });

  describe('building blocks', () => {
    it('draws every button and field with an Andes component', async () => {
      const { all, search } = await setup((host) => host.targetKeys.set(['c']));
      await search('source', 'a');

      const loose = all('button, input, select, textarea').filter(
        (el) => !el.closest('andes-button, andes-checkbox, andes-input'),
      );

      expect(loose).toEqual([]);
    });
  });

  describe('narrow places', () => {
    it('lays the move buttons in a row once the lists stack', async () => {
      const resize: (() => void)[] = [];
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(callback: () => void) {
            resize.push(callback);
          }
          observe(): void {
            return;
          }
          disconnect(): void {
            return;
          }
        },
      );
      const { one, list, settle } = await setup();
      const root = one('[data-slot="transfer"]');
      Object.defineProperty(one(list('target')), 'offsetTop', {
        configurable: true,
        get: () => 300,
      });

      resize.forEach((notify) => notify());
      await settle();

      expect(root.classList).toContain('andes-transfer--stacked');

      Object.defineProperty(one(list('target')), 'offsetTop', {
        configurable: true,
        get: () => 0,
      });
      resize.forEach((notify) => notify());
      await settle();

      expect(root.classList).not.toContain('andes-transfer--stacked');
    });
  });
});
