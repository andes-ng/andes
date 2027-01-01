import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';

import { must } from '../../testing/must';
import { AndesAnchor, type AndesAnchorItem } from './anchor';
import { AndesAnchorLink } from './anchor-link';

const ITEMS: AndesAnchorItem[] = [
  { key: 'intro', href: '#intro', title: 'Introduction' },
  { key: 'faq', href: '#faq', title: 'FAQ' },
];

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  for (let turn = 0; turn < 3; turn++) {
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
}

async function render<T>(component: new () => T) {
  const fixture = TestBed.createComponent(component);
  document.body.appendChild(fixture.nativeElement);
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    host: fixture.componentInstance,
    root,
    find: (selector: string) => must(root.querySelector<HTMLElement>(selector)),
  };
}

/** Gives a jsdom element the scroll geometry a real scroller would report. */
function scrollable(element: HTMLElement, scrollTop: number): void {
  for (const [name, value] of Object.entries({
    scrollHeight: 1000,
    clientHeight: 200,
    scrollTop,
  })) {
    Object.defineProperty(element, name, { configurable: true, value });
  }
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('AndesAnchor reading progress', () => {
  @Component({
    imports: [AndesAnchor],
    template: `
      <andes-anchor
        [items]="items"
        [showProgress]="show()"
        [container]="scroller"
      />
      <div #scroller id="scroller"></div>
    `,
  })
  class ProgressHost {
    readonly items = ITEMS;
    readonly show = signal(true);
  }

  const progress = (root: HTMLElement) =>
    root
      .querySelector<HTMLElement>('.andes-anchor__progress')
      ?.style.getPropertyValue('--_progress');

  it('fills the line by how far the container has been scrolled', async () => {
    const { fixture, root, find } = await render(ProgressHost);
    const scroller = find('#scroller');

    scrollable(scroller, 200);
    scroller.dispatchEvent(new Event('scroll'));
    await settle(fixture);

    expect(progress(root)).toBe('0.25');
  });

  it('keeps filling while a clicked link scrolls the page', async () => {
    const { fixture, root, find } = await render(ProgressHost);
    const scroller = find('#scroller');
    const target = document.createElement('section');
    target.id = 'faq';
    scroller.appendChild(target);
    scroller.scrollTo = () => undefined;

    find('a[href="#faq"]').click();
    scrollable(scroller, 800);
    scroller.dispatchEvent(new Event('scroll'));
    await settle(fixture);

    expect(progress(root)).toBe('1');
  });

  it('draws no progress line unless asked', async () => {
    const { fixture, host, root } = await render(ProgressHost);

    host.show.set(false);
    await settle(fixture);

    expect(root.querySelector('.andes-anchor__progress')).toBeNull();
  });
});

describe('AndesAnchor built from headings', () => {
  @Component({
    imports: [AndesAnchor],
    template: `
      <andes-anchor [headingsFrom]="article" [headingSelector]="selector()" />
      <article #article>
        <h2>Getting started</h2>
        <h3 id="setup">Set up</h3>
        <h3>Getting started</h3>
        @if (extra()) {
          <h2>Ünits & taxes</h2>
        }
        <h4>Too deep</h4>
        <h2><span></span></h2>
      </article>
    `,
  })
  class HeadingsHost {
    readonly extra = signal(false);
    readonly selector = signal('h2, h3');
  }

  const links = (root: HTMLElement) =>
    Array.from(root.querySelectorAll('nav a'), (a) => [
      a.textContent?.trim(),
      a.getAttribute('href'),
    ]);

  it('lists the headings of the container, nested by level', async () => {
    const { root } = await render(HeadingsHost);

    expect(links(root)).toEqual([
      ['Getting started', '#getting-started'],
      ['Set up', '#setup'],
      ['Getting started', '#getting-started-2'],
    ]);
    expect(root.querySelectorAll('nav ul ul a')).toHaveLength(2);
  });

  it('gives a heading without an id the one its link points at', async () => {
    const { root } = await render(HeadingsHost);

    expect(root.querySelector('article h2')?.id).toBe('getting-started');
    expect(root.querySelector('#setup')?.textContent).toBe('Set up');
  });

  it('follows the headings the page adds later', async () => {
    const { fixture, host, root } = await render(HeadingsHost);

    host.extra.set(true);
    await settle(fixture);

    expect(links(root).at(-1)).toEqual(['Ünits & taxes', '#ünits-taxes']);
  });

  it('takes the headings the selector names', async () => {
    const { fixture, host, root } = await render(HeadingsHost);

    host.selector.set('h4');
    await settle(fixture);

    expect(links(root)).toEqual([['Too deep', '#too-deep']]);
  });
});

describe('AndesAnchor collapsing nested links', () => {
  const NESTED: AndesAnchorItem[] = [
    {
      key: 'a',
      href: '#a',
      title: 'A',
      children: [{ key: 'a1', href: '#a1', title: 'A one' }],
    },
    {
      key: 'b',
      href: '#b',
      title: 'B',
      children: [{ key: 'b1', href: '#b1', title: 'B one' }],
    },
  ];

  /** The titles of the links whose nested list is closed. */
  const closed = (root: HTMLElement) =>
    Array.from(root.querySelectorAll('.andes-anchor__nested[data-collapsed]'))
      .map((list) => list.previousElementSibling?.textContent?.trim())
      .sort();

  @Component({
    imports: [AndesAnchor],
    template: `<andes-anchor
      [items]="items"
      [collapseNested]="collapse()"
      [(activeLink)]="active"
    />`,
  })
  class ItemsHost {
    readonly items = NESTED;
    readonly collapse = signal(true);
    readonly active = signal<string | undefined>(undefined);
  }

  @Component({
    imports: [AndesAnchor, AndesAnchorLink],
    template: `<andes-anchor collapseNested [(activeLink)]="active">
      <andes-anchor-link href="#a" title="A">
        <andes-anchor-link href="#a1" title="A one">
          <andes-anchor-link href="#a2" title="A two" />
        </andes-anchor-link>
      </andes-anchor-link>
      <andes-anchor-link href="#b" title="B">
        <andes-anchor-link href="#b1" title="B one" />
      </andes-anchor-link>
    </andes-anchor>`,
  })
  class ProjectedHost {
    readonly active = signal<string | undefined>(undefined);
  }

  it('keeps only the active branch open', async () => {
    const { fixture, host, root } = await render(ItemsHost);

    host.active.set('#a');
    await settle(fixture);
    expect(closed(root)).toEqual(['B']);

    host.active.set('#b1');
    await settle(fixture);

    expect(closed(root)).toEqual(['A']);
  });

  it('closes every branch while no link is active', async () => {
    const { fixture, host, root } = await render(ItemsHost);

    host.active.set(undefined);
    await settle(fixture);

    expect(closed(root)).toEqual(['A', 'B']);
  });

  it('leaves every branch open unless asked', async () => {
    const { fixture, host, root } = await render(ItemsHost);

    host.collapse.set(false);
    await settle(fixture);

    expect(closed(root)).toEqual([]);
  });

  it('opens the whole path down to a projected link', async () => {
    const { fixture, host, root } = await render(ProjectedHost);

    host.active.set('#a2');
    await settle(fixture);
    expect(closed(root)).toEqual(['B']);

    host.active.set('#b');
    await settle(fixture);

    expect(closed(root)).toEqual(['A', 'A one']);
  });
});

describe('AndesAnchor on narrow screens', () => {
  let narrow = true;
  const listeners = new Set<() => void>();
  const queries: string[] = [];
  const original = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  beforeEach(() => {
    narrow = true;
    queries.length = 0;
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => {
        queries.push(query);
        return {
          get matches() {
            return query.includes('max-width') && narrow;
          },
          media: query,
          addEventListener: (_: string, fn: () => void) => listeners.add(fn),
          removeEventListener: (_: string, fn: () => void) =>
            listeners.delete(fn),
        };
      },
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    listeners.clear();
    if (original) {
      Object.defineProperty(window, 'matchMedia', original);
    } else {
      Reflect.deleteProperty(window, 'matchMedia');
    }
  });

  @Component({
    imports: [AndesAnchor, AndesAnchorLink],
    template: `
      <andes-anchor
        [items]="items"
        [compactBelow]="768"
        [smooth]="false"
        [(activeLink)]="active"
        (clicked)="clicks.push($event.link.href + ' ' + $event.event.type)"
      >
        <andes-anchor-link href="#more" title="More">
          <andes-anchor-link href="#even-more" title="Even more" />
        </andes-anchor-link>
      </andes-anchor>
      <section id="faq">FAQ</section>
    `,
  })
  class CompactHost {
    readonly items = ITEMS;
    readonly active = signal<string | undefined>(undefined);
    readonly clicks: string[] = [];
  }

  const toggle = (root: HTMLElement) =>
    root.querySelector<HTMLButtonElement>('andes-button button');
  const options = () =>
    Array.from(
      document.querySelectorAll<HTMLElement>('andes-dropdown-menu-item'),
    );

  it('shows a selector named after the section being read', async () => {
    const { fixture, host, root, find } = await render(CompactHost);

    host.active.set('#faq');
    await settle(fixture);

    expect(queries).toContain('(max-width: 767.98px)');
    expect(toggle(root)?.textContent?.trim()).toBe('FAQ');
    expect(toggle(root)?.getAttribute('aria-label')).toBe('On this page: FAQ');
    expect(find('nav').hasAttribute('data-compact')).toBe(true);
  });

  it('names the selector after the list while nothing is being read', async () => {
    const { fixture, host, root } = await render(CompactHost);

    host.active.set(undefined);
    await settle(fixture);

    expect(toggle(root)?.textContent?.trim()).toBe('On this page');
  });

  it('announces on the focused button that it opens a menu, and whether it is open', async () => {
    const { fixture, root } = await render(CompactHost);
    const state = () => [
      toggle(root)?.getAttribute('aria-haspopup'),
      toggle(root)?.getAttribute('aria-expanded'),
    ];

    expect(state()).toEqual(['menu', 'false']);
    expect(toggle(root)?.hasAttribute('aria-controls')).toBe(false);

    toggle(root)?.click();
    await settle(fixture);

    expect(state()).toEqual(['menu', 'true']);
    const controlled = toggle(root)?.getAttribute('aria-controls') ?? '';
    expect(document.getElementById(controlled)).not.toBeNull();

    toggle(root)?.click();
    await settle(fixture);

    expect(state()).toEqual(['menu', 'false']);
    expect(toggle(root)?.hasAttribute('aria-controls')).toBe(false);
  });

  it('offers every link, projected ones included, with its depth', async () => {
    const { fixture, root } = await render(CompactHost);

    toggle(root)?.click();
    await settle(fixture);

    expect(
      options().map((option) => [
        option.textContent?.trim(),
        option.getAttribute('data-level'),
      ]),
    ).toEqual([
      ['Introduction', '0'],
      ['FAQ', '0'],
      ['More', '0'],
      ['Even more', '1'],
    ]);
  });

  it('goes to the chosen section and closes', async () => {
    const { fixture, host, root, find } = await render(CompactHost);
    const scrolled = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => undefined);
    toggle(root)?.click();
    await settle(fixture);

    options()[1]?.querySelector('a')?.click();
    await settle(fixture);

    expect(host.clicks).toEqual(['#faq click']);
    expect(host.active()).toBe('#faq');
    expect(scrolled).toHaveBeenCalled();
    expect(options()).toHaveLength(0);
    expect(document.activeElement).toBe(find('#faq'));
    scrolled.mockRestore();
  });

  it('goes back to the list of links when the screen widens', async () => {
    const { fixture, root, find } = await render(CompactHost);

    narrow = false;
    listeners.forEach((listener) => listener());
    await settle(fixture);

    expect(toggle(root)).toBeNull();
    expect(find('nav').hasAttribute('data-compact')).toBe(false);
  });
});
