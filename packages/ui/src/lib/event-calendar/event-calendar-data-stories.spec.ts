import { readFileSync } from 'node:fs';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import * as integrationStories from './event-calendar-11-integration.stories';
import * as ruleStories from './event-calendar-10-rules.stories';
import * as sourceStories from './event-calendar-9-sources.stories';

/*
 * Mounts every story of the data, rules and integration topics of the Event Calendar through
 * Storybook's own decorator chain, and holds them to the same rules as the other topics: one
 * sentence of description, a comment in the source, library components for every control.
 */
const modules = [
  [
    'Data Display/Event Calendar/Event sources',
    asModule(sourceStories),
    'event-calendar-9-sources',
  ],
  [
    'Data Display/Event Calendar/Rules',
    asModule(ruleStories),
    'event-calendar-10-rules',
  ],
  [
    'Data Display/Event Calendar/Integration',
    asModule(integrationStories),
    'event-calendar-11-integration',
  ],
] as const;

const source = (file: string) =>
  readFileSync(`packages/ui/src/lib/event-calendar/${file}.stories.ts`, 'utf8');

describe('Event Calendar data stories: the sidebar', () => {
  it('has one group per topic', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([title]) => title),
    );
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

describe.each(modules)('Event Calendar data stories: %s', (_, module) => {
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

describe('Event Calendar data stories: what a few of them promise', () => {
  const mount = (module: ReturnType<typeof asModule>, name: string) => {
    const story = storiesOf(module).find(([key]) => key === name)?.[1];
    const fixture = mountStory(resolveStory(module.default, story as AnyStory));
    fixture.detectChanges();
    return fixture;
  };

  it('"BusinessHoursPerDay" shades the lunch gap and the Sunday', () => {
    const root = mount(asModule(ruleStories), 'BusinessHoursPerDay')
      .nativeElement as HTMLElement;
    const off = (key: string) =>
      root
        .querySelector(`[data-cell][data-start="${key}"]`)
        ?.hasAttribute('data-off');

    expect(off('2026-03-11T12:30')).toBe(false);
    expect(off('2026-03-11T13:00')).toBe(true);
    expect(off('2026-03-15T10:00')).toBe(true);
  });

  it('"BackgroundEvents" draws bands and lists no background event', () => {
    const root = mount(asModule(ruleStories), 'BackgroundEvents')
      .nativeElement as HTMLElement;

    expect(
      root.querySelectorAll('.andes-event-calendar__band').length,
    ).toBeGreaterThan(1);
    expect(root.textContent).toContain('Closed for lunch');
  });

  it('"ExternalDrop" has draggable cards and a droppable calendar', () => {
    const root = mount(asModule(integrationStories), 'ExternalDrop')
      .nativeElement as HTMLElement;

    expect(root.querySelectorAll('[data-event-draggable]')).toHaveLength(4);
    expect(
      root
        .querySelector('andes-event-calendar')
        ?.hasAttribute('data-drop-armed'),
    ).toBe(false);
  });

  it('"FromAFunction" asks for the week it shows', async () => {
    const fixture = mount(asModule(sourceStories), 'FromAFunction');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('request 1');
  });

  it('"ValidRange" dims the days before the first one', () => {
    const root = mount(asModule(sourceStories), 'ValidRange')
      .nativeElement as HTMLElement;

    expect(
      root
        .querySelector('.andes-event-calendar__day[data-start="2026-03-02"]')
        ?.hasAttribute('data-blocked'),
    ).toBe(true);
    expect(
      root
        .querySelector('.andes-event-calendar__day[data-start="2026-03-10"]')
        ?.hasAttribute('data-blocked'),
    ).toBe(false);
  });
});
