import { readFileSync } from 'node:fs';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  STORY_DRIVE_TIMEOUT,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import * as overviewStories from './space-01-overview.stories';
import * as sizeStories from './space-02-size-and-direction.stories';
import * as alignStories from './space-03-alignment-and-wrapping.stories';
import * as separatorStories from './space-04-separators.stories';
import * as groupStories from './space-05-compact-groups.stories';
import * as addonStories from './space-06-compact-addons.stories';
import * as layoutStories from './space-07-compact-layout.stories';
import * as compositionStories from './space-08-compositions-and-accessibility.stories';

/*
 * Mounts every Space story through Storybook's own decorator chain, so a template that uses a
 * component its module does not import fails here, presses every button, and holds the sidebar
 * to one group per topic with every story described in a sentence.
 */

const modules = [
  ['Overview', asModule(overviewStories), 'space-01-overview'],
  ['Size and direction', asModule(sizeStories), 'space-02-size-and-direction'],
  [
    'Alignment and wrapping',
    asModule(alignStories),
    'space-03-alignment-and-wrapping',
  ],
  ['Separators', asModule(separatorStories), 'space-04-separators'],
  ['Compact groups', asModule(groupStories), 'space-05-compact-groups'],
  ['Compact addons', asModule(addonStories), 'space-06-compact-addons'],
  ['Compact layout', asModule(layoutStories), 'space-07-compact-layout'],
  [
    'Compositions and accessibility',
    asModule(compositionStories),
    'space-08-compositions-and-accessibility',
  ],
] as const;

describe('Space stories: the sidebar', () => {
  it('has one group per topic in file order', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([topic]) => `Layout/Space/${topic}`),
    );
    const files = modules.map(([, , file]) => file);
    expect([...files].sort()).toEqual(files);
  });

  it.each(modules)(
    '%s uses library components for every control',
    (_topic, _module, file) => {
      const source = readFileSync(
        `packages/ui/src/lib/space/${file}.stories.ts`,
        'utf8',
      );

      expect(NATIVE_CONTROLS.filter((tag) => source.includes(tag))).toEqual([]);
    },
  );
});

describe.each(modules)('Space stories: %s', (_topic, module) => {
  const stories = storiesOf(module);

  it.each(stories)('%s is described in one sentence', (_name, story) => {
    const description = (story as AnyStory).parameters?.docs?.description
      ?.story;

    expect(description).toBeTruthy();
    expect(description).not.toMatch(/[.!?]\s+[A-Z]/);
  });

  it.each(stories)(
    '%s renders and its buttons work',
    async (_name, story) => {
      const fixture = mountStory(
        resolveStory(module.default, story as AnyStory),
      );
      const root: HTMLElement = fixture.nativeElement;
      await fixture.whenStable();

      expect(
        root.querySelectorAll('andes-space, andes-space-compact').length,
      ).toBeGreaterThan(0);
      for (const button of Array.from(root.querySelectorAll('button'))) {
        button.click();
        fixture.detectChanges();
      }
    },
    STORY_DRIVE_TIMEOUT,
  );
});
