import { readFileSync } from 'node:fs';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import * as basicStories from './recurrence-picker-1-basics.stories';
import * as patternStories from './recurrence-picker-2-patterns.stories';
import * as formStories from './recurrence-picker-3-forms.stories';
import * as customStories from './recurrence-picker-4-customization.stories';
import * as rtlStories from './recurrence-picker-5-right-to-left.stories';
import * as darkStories from './recurrence-picker-6-dark.stories';
import * as useCaseStories from './recurrence-picker-7-use-cases.stories';

/*
 * Mounts every story of the Recurrence Picker, grouped by topic in the sidebar, through
 * Storybook's own decorator chain, so a template that uses a component its module metadata
 * does not import (an NG0304 in the browser, not a build error) fails here. It holds the
 * sidebar to its tree: one group per topic, every story described in a sentence and documented
 * in its source, and no native control in a story file.
 */

/** The sidebar, in order: one group per topic, and the file each one is written in. */
const modules = [
  [
    'Data Entry/Recurrence Picker/Basics',
    asModule(basicStories),
    'recurrence-picker-1-basics',
  ],
  [
    'Data Entry/Recurrence Picker/Patterns',
    asModule(patternStories),
    'recurrence-picker-2-patterns',
  ],
  [
    'Data Entry/Recurrence Picker/Forms',
    asModule(formStories),
    'recurrence-picker-3-forms',
  ],
  [
    'Data Entry/Recurrence Picker/Customization',
    asModule(customStories),
    'recurrence-picker-4-customization',
  ],
  [
    'Data Entry/Recurrence Picker/Right to left',
    asModule(rtlStories),
    'recurrence-picker-5-right-to-left',
  ],
  [
    'Data Entry/Recurrence Picker/Dark',
    asModule(darkStories),
    'recurrence-picker-6-dark',
  ],
  [
    'Data Entry/Recurrence Picker/Use cases',
    asModule(useCaseStories),
    'recurrence-picker-7-use-cases',
  ],
] as const;

const source = (file: string) =>
  readFileSync(
    `packages/ui/src/lib/recurrence-picker/${file}.stories.ts`,
    'utf8',
  );

describe('Recurrence Picker stories: the sidebar', () => {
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

    expect(total).toBeGreaterThanOrEqual(25);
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

describe.each(modules)('Recurrence Picker stories: %s', (_, module) => {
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
      const root: HTMLElement = fixture.nativeElement;

      expect(
        root.querySelectorAll('andes-recurrence-picker').length,
      ).toBeGreaterThan(0);
    },
  );
});

describe('Recurrence Picker stories: what a few of them promise', () => {
  const mount = (module: ReturnType<typeof asModule>, name: string) => {
    const story = storiesOf(module).find(([key]) => key === name)?.[1];
    const fixture = mountStory(resolveStory(module.default, story as AnyStory));
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };
  const dates = (root: HTMLElement) =>
    Array.from(root.querySelectorAll('[data-test="dates"] li')).map((item) =>
      item.textContent?.trim(),
    );

  it('"FourteenOnSevenOff" skips the seven days of rest', () => {
    const root = mount(asModule(patternStories), 'FourteenOnSevenOff');
    const text = root.querySelector('[data-test="value"]')?.textContent;

    expect(text).toContain('X-CYCLE=14,7');
    expect(dates(root)).toHaveLength(8);
    expect(dates(root)[0]).toBe('Wed, Mar 11, 2026');
  });

  it('"LastDayOfMonth" lists the end of each month', () => {
    const root = mount(asModule(patternStories), 'LastDayOfMonth');

    expect(dates(root).slice(0, 3)).toEqual([
      'Tue, Mar 31, 2026',
      'Thu, Apr 30, 2026',
      'Sun, May 31, 2026',
    ]);
  });

  it('"LeapDay" falls on leap years only', () => {
    const root = mount(asModule(patternStories), 'LeapDay');

    expect(dates(root)).toEqual([
      'Tue, Feb 29, 2028',
      'Sun, Feb 29, 2032',
      'Fri, Feb 29, 2036',
    ]);
  });

  it('"AsRruleText" writes text', () => {
    const root = mount(asModule(formStories), 'AsRruleText');

    expect(root.textContent).toContain('FREQ=MONTHLY;BYDAY=2WE');
  });
});
