import { readFileSync } from 'node:fs';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import * as basicsStories from './calendar-1-basics.stories';
import * as selectionStories from './calendar-2-selection.stories';
import * as customizationStories from './calendar-3-customization.stories';
import * as navigatorStories from './calendar-4-navigator.stories';

/*
 * Mounts every story of the calendar through Storybook's own decorator chain, so a template that
 * uses a component its module metadata does not import fails here, and holds the files to the
 * house rules: one group per topic under "Calendar" (the navigator mode is one of them, not a
 * component of its own), no native control, and every navigator-mode story described and documented.
 */

const groups = [
  [
    'Data Display/Calendar/Basics',
    asModule(basicsStories),
    'calendar-1-basics',
  ],
  [
    'Data Display/Calendar/Selection',
    asModule(selectionStories),
    'calendar-2-selection',
  ],
  [
    'Data Display/Calendar/Customization',
    asModule(customizationStories),
    'calendar-3-customization',
  ],
  [
    'Data Display/Calendar/Navigator',
    asModule(navigatorStories),
    'calendar-4-navigator',
  ],
] as const;

const source = (file: string) =>
  readFileSync(`packages/ui/src/lib/calendar/${file}.stories.ts`, 'utf8');

describe('Calendar stories: the sidebar', () => {
  it('has one group per topic under Calendar, and no group of its own for the navigator mode', () => {
    expect(groups.map(([, module]) => module.default.title)).toEqual(
      groups.map(([title]) => title),
    );
    for (const [title] of groups) {
      expect(title.startsWith('Data Display/Calendar/')).toBe(true);
      expect(title).not.toContain('Calendar Navigator');
    }
  });

  it('keeps every story of the calendar, once', () => {
    const names = groups.flatMap(([, module]) =>
      storiesOf(module).map(([name]) => name),
    );

    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual(
      expect.arrayContaining([
        'Single',
        'Layout',
        'Fullscreen',
        'Selection',
        'Multiple',
        'Constraints',
        'PanelViewAndSelectSource',
        'PickerModes',
        'CustomCells',
        'CustomHeader',
        'CaptionDropdowns',
        'DateBinding',
        'HighlightWeek',
        'SideNavigator',
      ]),
    );
  });

  it.each(groups)(
    '%s uses library components for every control',
    (_title, _module, file) => {
      for (const element of NATIVE_CONTROLS) {
        expect(source(file).includes(element)).toBe(false);
      }
    },
  );
});

describe.each(groups)('Calendar stories: %s', (_title, module) => {
  it.each(storiesOf(module))('%s renders a calendar', (_name, story) => {
    const fixture = mountStory(resolveStory(module.default, story as AnyStory));
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelectorAll('andes-calendar').length,
    ).toBeGreaterThan(0);
  });
});

describe('Calendar stories: the navigator mode', () => {
  const module = asModule(navigatorStories);
  const text = source('calendar-4-navigator');

  it.each(storiesOf(module))(
    '%s is documented and has a description',
    (name, story) => {
      const at = text.indexOf(`export const ${name}:`);

      expect(at).toBeGreaterThan(0);
      expect(text.slice(0, at).trimEnd().endsWith('*/')).toBe(true);
      expect(
        (story as AnyStory).parameters?.docs?.description?.story?.length,
      ).toBeGreaterThan(20);
    },
  );

  it('"HighlightWeek" marks seven days', () => {
    const story = storiesOf(module).find(
      ([name]) => name === 'HighlightWeek',
    )?.[1];
    const fixture = mountStory(resolveStory(module.default, story as AnyStory));
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelectorAll('.andes-calendar__day--highlight'),
    ).toHaveLength(7);
  });
});
