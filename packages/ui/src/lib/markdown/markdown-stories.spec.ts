import { readFileSync } from 'node:fs';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import * as overviewStories from './markdown-01-overview.stories';
import * as textStories from './markdown-02-text-and-structure.stories';
import * as linkStories from './markdown-03-links-and-images.stories';
import * as codeStories from './markdown-04-code.stories';
import * as tableStories from './markdown-05-tables.stories';
import * as citationStories from './markdown-06-citations.stories';
import * as streamingStories from './markdown-07-streaming.stories';
import * as layoutStories from './markdown-08-layout.stories';
import * as customisationStories from './markdown-09-customisation.stories';
import * as safetyStories from './markdown-10-safety-and-accessibility.stories';
import * as compositionStories from './markdown-11-compositions.stories';
import * as extensionStories from './markdown-12-extensions.stories';

/*
 * Mounts every story of the Markdown, grouped by topic in the sidebar, through Storybook's own
 * decorator chain, so a template that uses a component its module metadata does not import (an
 * NG0304 in the browser, not a build error), or a handler that throws, fails here. It presses
 * every library button of a story, lets the streams type themselves out, and holds the sidebar
 * to its tree: one group per topic, every story named and described in a sentence, and no
 * native control in a story file. The zero-padded numbers in the story file names keep the
 * groups in this order: Storybook lists story files alphabetically.
 */

const modules = [
  [
    'Data Display/Markdown/Overview',
    asModule(overviewStories),
    'markdown-01-overview',
  ],
  [
    'Data Display/Markdown/Text and structure',
    asModule(textStories),
    'markdown-02-text-and-structure',
  ],
  [
    'Data Display/Markdown/Links and images',
    asModule(linkStories),
    'markdown-03-links-and-images',
  ],
  ['Data Display/Markdown/Code', asModule(codeStories), 'markdown-04-code'],
  [
    'Data Display/Markdown/Tables',
    asModule(tableStories),
    'markdown-05-tables',
  ],
  [
    'Data Display/Markdown/Citations',
    asModule(citationStories),
    'markdown-06-citations',
  ],
  [
    'Data Display/Markdown/Streaming',
    asModule(streamingStories),
    'markdown-07-streaming',
  ],
  [
    'Data Display/Markdown/Typography and layout',
    asModule(layoutStories),
    'markdown-08-layout',
  ],
  [
    'Data Display/Markdown/Customisation',
    asModule(customisationStories),
    'markdown-09-customisation',
  ],
  [
    'Data Display/Markdown/Safety and accessibility',
    asModule(safetyStories),
    'markdown-10-safety-and-accessibility',
  ],
  [
    'Data Display/Markdown/Compositions',
    asModule(compositionStories),
    'markdown-11-compositions',
  ],
  [
    'Data Display/Markdown/Extensions',
    asModule(extensionStories),
    'markdown-12-extensions',
  ],
] as const;

describe('Markdown stories: the sidebar', () => {
  it('has one group per topic, with no story name repeated in a group', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([title]) => title),
    );
    for (const [, module] of modules) {
      const names = storiesOf(module).map(
        ([, story]) => (story as AnyStory).name,
      );

      expect(new Set(names).size).toBe(names.length);
    }
  });

  it('has a story for every topic worth showing', () => {
    const total = modules.reduce(
      (sum, [, module]) => sum + storiesOf(module).length,
      0,
    );

    expect(total).toBeGreaterThanOrEqual(55);
  });

  it('numbers its story files with two digits so the groups sort in order', () => {
    const files = modules.map(([, , file]) => file);

    expect([...files].sort()).toEqual(files);
  });

  it.each(modules)(
    '%s uses library components for every control',
    (_title, _module, file) => {
      const source = readFileSync(
        `packages/ui/src/lib/markdown/${file}.stories.ts`,
        'utf8',
      );

      for (const element of NATIVE_CONTROLS) {
        expect(source.includes(element)).toBe(false);
      }
    },
  );
});

describe.each(modules)('Markdown stories: %s', (_, module) => {
  const stories = storiesOf(module);

  it.each(stories)('%s has a name', (_name, story) => {
    expect((story as AnyStory).name).toBeTruthy();
  });

  it.each(stories)('%s has a one-sentence description', (_name, story) => {
    const description = (story as AnyStory).parameters?.docs?.description
      ?.story;

    expect(description).toBeTruthy();
    expect(description?.length).toBeLessThan(420);
    // One sentence: no full stop followed by another capitalised sentence.
    expect(description).not.toMatch(/[.!?]\s+[A-Z]/);
  });

  describe.each(stories)('%s', (_name, story) => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('renders with every component it uses imported, and every control works', async () => {
      const fixture = mountStory(
        resolveStory(module.default, story as AnyStory),
      );
      const root: HTMLElement = fixture.nativeElement;
      const settle = async (ms = 50) => {
        fixture.detectChanges();
        await vi.advanceTimersByTimeAsync(ms);
        fixture.detectChanges();
      };
      await settle();

      const isEmptyStory = (story as AnyStory).name === 'Empty text';
      expect(root.querySelectorAll('andes-markdown').length).toBeGreaterThan(0);
      expect(isEmptyStory || (root.textContent ?? '').trim() !== '').toBe(true);
      // No document may bring a script, a frame or an inline handler into the page.
      expect(
        root.querySelector(
          'script, iframe, object, embed, [onerror], [onclick]',
        ),
      ).toBeNull();

      for (const control of Array.from(
        root.querySelectorAll('andes-button, [role="switch"]'),
      )) {
        if (control.hasAttribute('disabled')) {
          continue;
        }
        (control as HTMLElement).click();
        await settle(100);
      }
      for (const copy of Array.from(
        root.querySelectorAll('.andes-markdown__code-copy button'),
      )) {
        (copy as HTMLElement).click();
        await settle(100);
      }
      // Let the streams type themselves out.
      await settle(8000);
    });
  });
});

describe('Markdown stories: what a few of them promise', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const find = (module: ReturnType<typeof asModule>, name: string) => {
    const entry = storiesOf(module).find(
      ([, story]) => (story as AnyStory).name === name,
    );
    if (!entry) {
      throw new Error(`No story named ${name}`);
    }
    return entry[1] as AnyStory;
  };

  const mount = (module: ReturnType<typeof asModule>, name: string) =>
    mountStory(resolveStory(module.default, find(module, name)));

  it('"Hostile input" draws no link, image or element from the text', async () => {
    const fixture = mount(asModule(safetyStories), 'Hostile input');
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(50);
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelector('a')).toBeNull();
    expect(root.querySelector('img')).toBeNull();
    expect(root.textContent).toContain('alert("script")');
  });

  it('"Streaming reply" grows while it types and ends settled', async () => {
    const fixture = mount(asModule(streamingStories), 'Streaming reply');
    const root: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(300);
    fixture.detectChanges();
    const early = root.querySelector('andes-markdown');

    expect(early?.getAttribute('aria-busy')).toBe('true');
    const partial = root.textContent?.length ?? 0;

    await vi.advanceTimersByTimeAsync(10_000);
    fixture.detectChanges();

    expect(
      root.querySelector('andes-markdown')?.hasAttribute('aria-busy'),
    ).toBe(false);
    expect(root.textContent?.length ?? 0).toBeGreaterThan(partial);
    expect(root.querySelector('table')).not.toBeNull();
    expect(root.querySelector('andes-markdown-code')).not.toBeNull();
  });

  it('"Right to left" keeps the code left to right', () => {
    const fixture = mount(asModule(layoutStories), 'Right to left');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(root.querySelector('code[dir="ltr"]')).not.toBeNull();
  });

  it('"Custom heading" replaces the heading elements', () => {
    const fixture = mount(asModule(customisationStories), 'Custom heading');
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelector('h1,h2,h3')).toBeNull();
    expect(root.querySelectorAll('[role="heading"]').length).toBeGreaterThan(3);
  });
});
