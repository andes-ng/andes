import { readFileSync } from 'node:fs';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import * as overviewStories from './timeline-01-overview.stories';
import * as modeStories from './timeline-02-modes-and-orientation.stories';
import * as markerStories from './timeline-03-markers-and-status.stories';
import * as labelStories from './timeline-04-labels-and-time.stories';
import * as pendingStories from './timeline-05-pending-and-order.stories';
import * as contentStories from './timeline-06-content-and-actions.stories';

/*
 * Mounts every Timeline story through Storybook's own decorator chain, so a template that uses
 * a component its module does not import fails here, presses every button, and holds the
 * sidebar to one group per topic with every story described in a sentence.
 */

const modules = [
  ['Overview', asModule(overviewStories), 'timeline-01-overview'],
  [
    'Modes and orientation',
    asModule(modeStories),
    'timeline-02-modes-and-orientation',
  ],
  [
    'Markers and status',
    asModule(markerStories),
    'timeline-03-markers-and-status',
  ],
  ['Labels and time', asModule(labelStories), 'timeline-04-labels-and-time'],
  [
    'Pending and order',
    asModule(pendingStories),
    'timeline-05-pending-and-order',
  ],
  [
    'Content and actions',
    asModule(contentStories),
    'timeline-06-content-and-actions',
  ],
] as const;

describe('Timeline stories: the sidebar', () => {
  it('has one group per topic in file order', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([topic]) => `Data Display/Timeline/${topic}`),
    );
    const files = modules.map(([, , file]) => file);
    expect([...files].sort()).toEqual(files);
  });

  it.each(modules)(
    '%s uses library components for every control',
    (_topic, _module, file) => {
      const source = readFileSync(
        `packages/ui/src/lib/timeline/${file}.stories.ts`,
        'utf8',
      );

      expect(NATIVE_CONTROLS.filter((tag) => source.includes(tag))).toEqual([]);
    },
  );
});

describe.each(modules)('Timeline stories: %s', (_topic, module) => {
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

    expect(root.querySelectorAll('andes-timeline-item').length).toBeGreaterThan(
      0,
    );
    for (const button of Array.from(root.querySelectorAll('button'))) {
      button.click();
      fixture.detectChanges();
    }
  });
});

describe('Timeline stories: what one of them promises', () => {
  it('"Load older entries" appends the rest and drops the button', async () => {
    const story = storiesOf(asModule(contentStories)).find(
      ([name]) => name === 'LoadMore',
    )?.[1] as AnyStory;
    const fixture = mountStory(
      resolveStory(contentStories.default as never, story),
    );
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelectorAll('andes-timeline-item')).toHaveLength(3);

    root.querySelector('button')?.click();
    await fixture.whenStable();

    expect(root.querySelectorAll('andes-timeline-item')).toHaveLength(6);
    expect(root.querySelector('button')).toBeNull();
  });
});
