import { TestBed } from '@angular/core/testing';

import { must } from '../../testing/must';
import {
  asModule,
  mountStory,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import * as overview from './scroll-area-01-overview.stories';
import * as chat from './scroll-area-02-chat.stories';
import * as infinite from './scroll-area-03-infinite-list.stories';
import * as navigation from './scroll-area-04-side-navigation.stories';
import * as gallery from './scroll-area-05-horizontal-gallery.stories';
import * as motion from './scroll-area-06-motion-and-styling.stories';
import * as accessibility from './scroll-area-07-accessibility.stories';

const modules = [
  ['Overview', asModule(overview)],
  ['Chat', asModule(chat)],
  ['Infinite list', asModule(infinite)],
  ['Side navigation', asModule(navigation)],
  ['Horizontal gallery', asModule(gallery)],
  ['Motion and styling', asModule(motion)],
  ['Accessibility', asModule(accessibility)],
] as const;

async function mount(module: (typeof modules)[number][1], story: AnyStory) {
  const fixture = mountStory(resolveStory(module.default, story));
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, root: fixture.nativeElement as HTMLElement };
}

function story(module: (typeof modules)[number][1], name: string): AnyStory {
  return must(module[name] as AnyStory | undefined, `the story ${name}`);
}

/** A scroller 200px tall with its content; jsdom has no layout of its own. */
function scroller(root: HTMLElement, scrollHeight: number) {
  const element = must(
    root.querySelector<HTMLElement>('.andes-scroll-area__viewport'),
    'the scroller',
  );
  let top = 0;
  Object.defineProperties(element, {
    clientHeight: { configurable: true, get: () => 200 },
    scrollHeight: { configurable: true, get: () => scrollHeight },
    scrollTop: {
      configurable: true,
      get: () => top,
      set: (value: number) => {
        top = value;
      },
    },
  });
  const bar = must(
    root.querySelector<HTMLElement>('[data-slot="scroll-area-scrollbar"]'),
    'the scrollbar',
  );
  Object.defineProperty(bar, 'clientHeight', { get: () => 200 });
  return (position: number) => {
    top = position;
    element.dispatchEvent(new Event('scroll'));
  };
}

describe('AndesScrollArea stories', () => {
  afterEach(() => {
    vi.useRealTimers();
    sessionStorage.clear();
  });

  it('files every story under its topic', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([topic]) => `Layout/ScrollArea/${topic}`),
    );
  });

  it('mounts every story with a scroll area', async () => {
    let mounted = 0;
    for (const [, module] of modules) {
      for (const [name] of storiesOf(module)) {
        const one = story(module, name);
        TestBed.resetTestingModule();
        // `Default` wires its outputs to actions that only Storybook provides.
        const args = {
          scrolled: () => undefined,
          reachedStart: () => undefined,
          reachedEnd: () => undefined,
        };
        const { root } = await mount(module, {
          ...one,
          args: { ...args, ...one.args },
        });
        expect(root.querySelector('andes-scroll-area')).not.toBeNull();
        mounted++;
      }
    }
    expect(mounted).toBe(13);
  });

  it('adds a chat message and counts arrivals at the first one', async () => {
    const module = asModule(chat);
    const { fixture, root } = await mount(
      module,
      story(module, 'Conversation'),
    );
    const scrollTo = scroller(root, 1000);
    must(root.querySelector('button'), 'the receive button').click();
    fixture.detectChanges();
    expect(root.textContent).toContain('Message 13');
    scrollTo(500);
    scrollTo(0);
    fixture.detectChanges();
    expect(root.textContent).toContain('First message reached: 1');
  });

  it('loads the next page of the list at its end', async () => {
    const module = asModule(infinite);
    const { fixture, root } = await mount(module, story(module, 'LoadMore'));
    const scrollTo = scroller(root, 1000);
    vi.useFakeTimers();
    scrollTo(0); // the reader starts above the end
    scrollTo(800);
    fixture.detectChanges();
    expect(root.textContent).toContain('Loading more orders');
    vi.advanceTimersByTime(600);
    fixture.detectChanges();
    expect(root.textContent).toContain('40 of 80 orders');
  });

  it('hides and shows the side navigation', async () => {
    const module = asModule(navigation);
    const { fixture, root } = await mount(
      module,
      story(module, 'KeptPosition'),
    );
    const toggle = must(root.querySelector('button'), 'the toggle');
    toggle.click();
    fixture.detectChanges();
    expect(root.querySelector('andes-scroll-area')).toBeNull();
    toggle.click();
    fixture.detectChanges();
    expect(root.querySelector('andes-scroll-area')).not.toBeNull();
  });

  it('moves the gallery with its buttons', async () => {
    const module = asModule(gallery);
    const { root } = await mount(module, story(module, 'Gallery'));
    const viewport = must(
      root.querySelector<HTMLElement>('.andes-scroll-area__viewport'),
      'the scroller',
    );
    const scrollTo = vi.fn();
    Object.defineProperty(viewport, 'scrollTo', { value: scrollTo });
    must(
      root.querySelector<HTMLElement>('[aria-label="Next photos"]'),
      'the next button',
    ).click();
    expect(scrollTo).toHaveBeenCalledWith({ left: 200, behavior: 'smooth' });
  });
});
