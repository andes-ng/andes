import { readFileSync } from 'node:fs';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import * as overviewStories from './masonry-01-overview.stories';
import * as columnStories from './masonry-02-columns-and-gutter.stories';
import * as placementStories from './masonry-03-placement.stories';
import * as wideStories from './masonry-04-wide-items.stories';
import * as contentStories from './masonry-05-changing-content.stories';
import * as accessibilityStories from './masonry-06-accessibility.stories';

/*
 * Mounts every Masonry story through Storybook's own decorator chain, so a template that uses
 * a component its module does not import fails here, presses every button, and holds the
 * sidebar to one group per topic with every story described in a sentence.
 */

const modules = [
  ['Overview', asModule(overviewStories), 'masonry-01-overview'],
  [
    'Columns and gutter',
    asModule(columnStories),
    'masonry-02-columns-and-gutter',
  ],
  ['Placement and order', asModule(placementStories), 'masonry-03-placement'],
  ['Wide items', asModule(wideStories), 'masonry-04-wide-items'],
  ['Changing content', asModule(contentStories), 'masonry-05-changing-content'],
  [
    'Accessibility and direction',
    asModule(accessibilityStories),
    'masonry-06-accessibility',
  ],
] as const;

describe('Masonry stories: the sidebar', () => {
  it('has one group per topic in file order', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([topic]) => `Layout/Masonry/${topic}`),
    );
    const files = modules.map(([, , file]) => file);
    expect([...files].sort()).toEqual(files);
  });

  it.each(modules)(
    '%s uses library components for every control',
    (_topic, _module, file) => {
      const source = readFileSync(
        `packages/ui/src/lib/masonry/${file}.stories.ts`,
        'utf8',
      );

      expect(NATIVE_CONTROLS.filter((tag) => source.includes(tag))).toEqual([]);
    },
  );
});

describe.each(modules)('Masonry stories: %s', (_topic, module) => {
  const stories = storiesOf(module);

  it.each(stories)('%s is described in one sentence', (_name, story) => {
    const description = (story as AnyStory).parameters?.docs?.description
      ?.story;

    expect(description).toBeTruthy();
    expect(description).not.toMatch(/[.!?]\s+[A-Z]/);
  });

  it.each(stories)('%s renders and its buttons work', async (_name, story) => {
    const fixture = mountStory(resolveStory(module.default, story as AnyStory));
    const root: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();

    expect(
      root.querySelectorAll('[data-slot="masonry-item"]').length,
    ).toBeGreaterThan(0);
    for (const button of Array.from(root.querySelectorAll('button'))) {
      button.click();
      fixture.detectChanges();
    }
  });
});
