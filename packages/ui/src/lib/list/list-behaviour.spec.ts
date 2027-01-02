import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesList, type AndesListSelectable } from './list';
import { AndesListItem } from './list-item';

interface Row {
  readonly id: number;
}

const rowsOf = (count: number): Row[] =>
  Array.from({ length: count }, (_, index) => ({ id: index + 1 }));

@Component({
  imports: [AndesList, AndesListItem],
  template: `
    <andes-list
      label="Team"
      [selectable]="selectable()"
      [(selected)]="selected"
    >
      @for (row of rows; track row.id) {
        <andes-list-item [value]="row.id" [disabled]="off().includes(row.id)"
          >Row {{ row.id }}</andes-list-item
        >
      }
    </andes-list>
  `,
})
class ProjectedHost {
  readonly rows = rowsOf(3);
  readonly selectable = signal<AndesListSelectable>('multiple');
  readonly selected = signal<unknown[]>([]);
  readonly off = signal<readonly number[]>([]);
}

@Component({
  imports: [AndesList, AndesListItem],
  template: `
    <ng-template #row let-item>
      <andes-list-item [value]="item.id">Row {{ item.id }}</andes-list-item>
    </ng-template>
    <andes-list
      label="Team"
      [dataSource]="data()"
      [itemTemplate]="row"
      [pageSize]="pageSize()"
      [(page)]="page"
      [virtualScroll]="virtual()"
      [itemSize]="40"
      [viewportHeight]="200"
      (endReached)="ends = ends + 1"
    />
  `,
})
class DataHost {
  readonly data = signal<Row[]>(rowsOf(20));
  readonly pageSize = signal<number | undefined>(undefined);
  readonly page = signal(1);
  readonly virtual = signal(false);
  ends = 0;
}

async function setup<T>(component: new () => T, configure?: (host: T) => void) {
  const fixture = TestBed.createComponent(component);
  configure?.(fixture.componentInstance);
  document.body.appendChild(fixture.nativeElement);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await settle();
  const root = fixture.nativeElement as HTMLElement;
  const all = (selector: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(selector));
  const row = (index: number) => {
    const found = all('andes-list-item')[index];
    if (!found) {
      throw new Error(`no row ${index}`);
    }
    return found;
  };
  return { host: fixture.componentInstance, root, settle, all, row };
}

const press = (target: HTMLElement, key: string, init?: KeyboardEventInit) => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('AndesList behaviour', () => {
  describe('tab stop', () => {
    it('is the first enabled row when the first row is disabled', async () => {
      const { row } = await setup(ProjectedHost, (host) => host.off.set([1]));

      expect(row(1).getAttribute('tabindex')).toBe('0');
      expect(row(2).getAttribute('tabindex')).toBe('-1');
    });

    it('moves on when the row that had it becomes disabled', async () => {
      const { host, row, settle } = await setup(ProjectedHost);

      host.off.set([1]);
      await settle();

      expect(row(1).getAttribute('tabindex')).toBe('0');
    });
  });

  describe('selection', () => {
    it('marks a selected row with an icon, not only with a colour', async () => {
      const { row, settle } = await setup(ProjectedHost);

      row(1).click();
      await settle();

      const mark = (index: number) =>
        row(index).querySelector('[data-slot="list-item-check"]');
      expect(mark(1)?.getAttribute('data-checked')).toBe('true');
      expect(mark(1)?.querySelector('ng-icon svg')).not.toBeNull();
      expect(mark(0)?.getAttribute('data-checked')).toBeNull();
    });

    it('draws no mark in a list that cannot be selected', async () => {
      const { all } = await setup(ProjectedHost, (host) =>
        host.selectable.set('none'),
      );

      expect(all('[data-slot="list-item-check"]')).toEqual([]);
    });

    it('selects every enabled row with Ctrl+A or Cmd+A, and clears them again', async () => {
      const { host, row, settle } = await setup(ProjectedHost, (h) =>
        h.off.set([2]),
      );

      const first = press(row(0), 'a', { ctrlKey: true });
      await settle();

      expect(first.defaultPrevented).toBe(true);
      expect(host.selected()).toEqual([1, 3]);

      press(row(0), 'a', { metaKey: true });
      await settle();

      expect(host.selected()).toEqual([]);
    });

    it('leaves Ctrl+A to the browser in a single selection', async () => {
      const { row } = await setup(ProjectedHost, (host) =>
        host.selectable.set('single'),
      );

      expect(press(row(0), 'a', { ctrlKey: true }).defaultPrevented).toBe(
        false,
      );
    });
  });

  describe('pages', () => {
    it('goes back to the last page when the data no longer reaches the current one', async () => {
      const { host, all, settle } = await setup(DataHost, (h) => {
        h.pageSize.set(5);
        h.page.set(4);
      });

      host.data.set(rowsOf(7));
      await settle();

      expect(host.page()).toBe(2);
      expect(
        all('andes-list-item').map((el) => el.textContent?.trim()),
      ).toEqual(['Row 6', 'Row 7']);
    });

    it('keeps the page while there is no data yet', async () => {
      const { host } = await setup(DataHost, (h) => {
        h.data.set([]);
        h.pageSize.set(5);
        h.page.set(3);
      });

      expect(host.page()).toBe(3);
    });
  });

  describe('virtual scrolling', () => {
    it('hides the empty viewport so that only the empty state is left', async () => {
      const { all } = await setup(DataHost, (host) => {
        host.virtual.set(true);
        host.data.set([]);
      });

      expect(all('cdk-virtual-scroll-viewport')[0]?.hidden).toBe(true);
      expect(all('andes-empty')).toHaveLength(1);
    });

    it('says once that the last row came into view, and again after more rows arrive', async () => {
      const { host, all, settle } = await setup(DataHost, (h) =>
        h.virtual.set(true),
      );
      const viewport = all('cdk-virtual-scroll-viewport')[0] as HTMLElement;
      const scrollTo = async (top: number) => {
        viewport.scrollTop = top;
        viewport.dispatchEvent(new Event('scroll'));
        await new Promise((resolve) => requestAnimationFrame(resolve));
        await settle();
      };
      Object.defineProperties(viewport, {
        scrollHeight: {
          configurable: true,
          get: () => host.data().length * 40,
        },
        clientHeight: { configurable: true, get: () => 200 },
      });

      await scrollTo(100);
      expect(host.ends).toBe(0);

      await scrollTo(600);
      await scrollTo(600);
      expect(host.ends).toBe(1);

      host.data.set(rowsOf(40));
      await settle();
      await scrollTo(1400);

      expect(host.ends).toBe(2);
    });
  });
});
