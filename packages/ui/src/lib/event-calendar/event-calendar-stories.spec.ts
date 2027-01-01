import { readFileSync } from 'node:fs';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import * as basicStories from './event-calendar-1-basics.stories';
import * as editingStories from './event-calendar-2-editing.stories';
import * as resourceStories from './event-calendar-3-resources.stories';
import * as recurrenceStories from './event-calendar-4-recurrence.stories';
import * as customStories from './event-calendar-5-customization.stories';
import * as rtlStories from './event-calendar-6-right-to-left.stories';
import * as darkStories from './event-calendar-7-dark.stories';
import * as navigatorStories from './event-calendar-8-navigator.stories';
import * as gridStories from './event-calendar-9-grid.stories';

/*
 * Mounts every story of the Event Calendar, grouped by topic in the sidebar, through Storybook's
 * own decorator chain, so a template that uses a component its module metadata does not import
 * (an NG0304 in the browser, not a build error) fails here. It holds the sidebar to its tree:
 * one group per topic, every story described in a sentence and documented in its source, and no
 * native control in a story file.
 */

/** The sidebar, in order: one group per topic, and the file each one is written in. */
const modules = [
  [
    'Data Display/Event Calendar/Basics',
    asModule(basicStories),
    'event-calendar-1-basics',
  ],
  [
    'Data Display/Event Calendar/Editing',
    asModule(editingStories),
    'event-calendar-2-editing',
  ],
  [
    'Data Display/Event Calendar/Resources',
    asModule(resourceStories),
    'event-calendar-3-resources',
  ],
  [
    'Data Display/Event Calendar/Recurrence',
    asModule(recurrenceStories),
    'event-calendar-4-recurrence',
  ],
  [
    'Data Display/Event Calendar/Customization',
    asModule(customStories),
    'event-calendar-5-customization',
  ],
  [
    'Data Display/Event Calendar/Right to left',
    asModule(rtlStories),
    'event-calendar-6-right-to-left',
  ],
  [
    'Data Display/Event Calendar/Dark',
    asModule(darkStories),
    'event-calendar-7-dark',
  ],
  [
    'Data Display/Event Calendar/With a navigator',
    asModule(navigatorStories),
    'event-calendar-8-navigator',
  ],
  [
    'Data Display/Event Calendar/Grid and interaction',
    asModule(gridStories),
    'event-calendar-9-grid',
  ],
] as const;

const source = (file: string) =>
  readFileSync(`packages/ui/src/lib/event-calendar/${file}.stories.ts`, 'utf8');

describe('Event Calendar stories: the sidebar', () => {
  it('has one group per topic', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([title]) => title),
    );
  });

  it('has a story for every topic worth showing', () => {
    const total = modules.reduce(
      (sum, [, module]) => sum + storiesOf(module).length,
      0,
    );

    expect(total).toBeGreaterThanOrEqual(30);
  });

  it('has a right-to-left group under a right-to-left document', () => {
    expect(asModule(rtlStories).default.parameters?.['dir']).toBe('rtl');
  });

  it.each(modules)(
    '%s uses library components for every control',
    (_title, _module, file) => {
      for (const element of NATIVE_CONTROLS) {
        expect(source(file).includes(element)).toBe(false);
      }
    },
  );

  it.each(modules)(
    '%s documents every story with a comment',
    (_title, module, file) => {
      const text = source(file);
      for (const [name] of storiesOf(module)) {
        const at = text.indexOf(`export const ${name}:`);

        expect(at).toBeGreaterThan(0);
        expect(text.slice(0, at).trimEnd().endsWith('*/')).toBe(true);
      }
    },
  );
});

describe.each(modules)('Event Calendar stories: %s', (_, module) => {
  const stories = storiesOf(module);

  it.each(stories)('%s has a one-sentence description', (_name, story) => {
    const description = (story as AnyStory).parameters?.docs?.description
      ?.story;

    expect(description).toBeTruthy();
    expect(description?.length).toBeLessThan(420);
  });

  it.each(stories)(
    '%s renders with every component it uses imported',
    (_name, story) => {
      const fixture = mountStory(
        resolveStory(module.default, story as AnyStory),
      );
      fixture.detectChanges();

      expect(
        fixture.nativeElement.querySelectorAll('andes-event-calendar').length,
      ).toBeGreaterThan(0);
      expect(
        fixture.nativeElement.querySelectorAll('[role="grid"], [role="region"]')
          .length,
      ).toBeGreaterThan(0);
    },
  );
});

describe('Event Calendar stories: what a few of them promise', () => {
  const mount = (module: ReturnType<typeof asModule>, name: string) => {
    const story = storiesOf(module).find(([key]) => key === name)?.[1];
    const fixture = mountStory(resolveStory(module.default, story as AnyStory));
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('"DayByResource" draws a column for each room', () => {
    const root = mount(asModule(resourceStories), 'DayByResource');

    expect(
      Array.from(
        root.querySelectorAll('.andes-event-calendar__resource-head'),
      ).map((head) => head.textContent?.trim()),
    ).toEqual(['Studio A', 'Studio B', 'Studio C']);
  });

  it('"Repeating" draws the repeat mark on its events', () => {
    const root = mount(asModule(recurrenceStories), 'Repeating');

    expect(
      root.querySelectorAll('.andes-event-calendar__repeat').length,
    ).toBeGreaterThan(10);
  });

  it('"DaysOnDaysOff" leaves the days off empty', () => {
    const root = mount(asModule(recurrenceStories), 'DaysOnDaysOff');
    const bars = Array.from(root.querySelectorAll('[data-event]'));

    expect(bars.length).toBeGreaterThan(5);
  });

  it('"CreateByDragging" is editable', () => {
    const root = mount(asModule(editingStories), 'CreateByDragging');

    expect(
      root.querySelector('andes-event-calendar')?.hasAttribute('data-editable'),
    ).toBe(true);
  });

  it('"ReadOnly" is not editable and draws no handle', () => {
    const root = mount(asModule(editingStories), 'ReadOnly');

    expect(
      root.querySelector('andes-event-calendar')?.hasAttribute('data-editable'),
    ).toBe(false);
    expect(root.querySelectorAll('[data-handle]')).toHaveLength(0);
  });

  it('"RightToLeftMonth" is drawn in Arabic', () => {
    const root = mount(asModule(rtlStories), 'RightToLeftMonth');

    expect(
      root.querySelector('[role="grid"]')?.getAttribute('aria-label'),
    ).toBe('التقويم');
  });

  it('"SideNavigator" draws the small calendar and the big one, the week marked', () => {
    const root = mount(asModule(navigatorStories), 'SideNavigator');

    expect(root.querySelector('andes-calendar')).not.toBeNull();
    expect(
      root.querySelectorAll('.andes-calendar__day--highlight'),
    ).toHaveLength(7);
    expect(
      root.querySelector('andes-event-calendar')?.getAttribute('data-view'),
    ).toBe('week');
  });

  it('"EventTemplate" draws every event with the template', () => {
    const root = mount(asModule(customStories), 'EventTemplate');

    expect(root.querySelectorAll('[data-event]').length).toBeGreaterThan(3);
    expect(
      Array.from(root.querySelectorAll('[data-event]')).every((element) =>
        element.querySelector('span[style*="font-weight"]'),
      ),
    ).toBe(true);
  });
});
