import * as basicStories from './result-1-basics.stories';
import * as statusStories from './result-2-statuses.stories';
import * as errorPageStories from './result-3-error-pages.stories';
import * as iconStories from './result-4-icon.stories';
import * as contentStories from './result-5-content.stories';
import * as actionStories from './result-6-actions.stories';
import * as layoutStories from './result-7-layout.stories';
import * as customisationStories from './result-8-customisation.stories';
import * as accessibilityStories from './result-9-accessibility.stories';
import { readLibFile } from '../../testing/source-file';
import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';

/*
 * Mounts every story of the Result, grouped by topic in the sidebar, through Storybook's own
 * decorator chain, and holds the sidebar to its tree: one group per topic, every story named
 * and described in a sentence, every input and slot shown somewhere, and no native control in a
 * story file. The numbers in the story file names keep the groups in this order: Storybook lists
 * story files alphabetically.
 */

/** The sidebar, in order: one group per topic, and the file each one is written in. */
const modules = [
  ['Basics', asModule(basicStories), 'result-1-basics'],
  ['Statuses', asModule(statusStories), 'result-2-statuses'],
  ['Error pages', asModule(errorPageStories), 'result-3-error-pages'],
  ['Icon', asModule(iconStories), 'result-4-icon'],
  ['Content', asModule(contentStories), 'result-5-content'],
  ['Actions', asModule(actionStories), 'result-6-actions'],
  ['Layout', asModule(layoutStories), 'result-7-layout'],
  ['Customisation', asModule(customisationStories), 'result-8-customisation'],
  ['Accessibility', asModule(accessibilityStories), 'result-9-accessibility'],
] as const;

const source = (file: string) => readLibFile('result', `${file}.stories.ts`);

describe('Result stories: the sidebar', () => {
  it('has one group per topic', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([topic]) => `Feedback/Result/${topic}`),
    );
  });

  it('has one story per example, with no name used twice', () => {
    const names = modules.flatMap(([, module]) =>
      storiesOf(module).map(([, story]) => (story as AnyStory).name),
    );

    expect(new Set(names).size).toBe(names.length);
  });

  it.each([
    'status="success"',
    'status="error"',
    'status="info"',
    'status="warning"',
    'status="processing"',
    'status="403"',
    'status="404"',
    'status="500"',
    '[title]=',
    '[subTitle]=',
    '[icon]="rocket"',
    '[icon]="false"',
    '[titleLevel]=',
    'role="alert"',
    'compact',
    '[classNames]=',
    '[styles]=',
    'slot="title"',
    'slot="subtitle"',
    'slot="extra"',
    '--andes-result-icon-size',
    '--andes-result-accent',
  ])('shows %s in at least one example', (use) => {
    expect(modules.some(([, , file]) => source(file).includes(use))).toBe(true);
  });

  it.each(modules)(
    '%s uses library components for every control',
    (_topic, _module, file) => {
      for (const element of [...NATIVE_CONTROLS, '<svg']) {
        expect(source(file).includes(element)).toBe(false);
      }
    },
  );
});

describe.each(modules)('Result stories: %s', (_topic, module) => {
  it.each(storiesOf(module))(
    '%s is named, described in one sentence and renders',
    (_name, value) => {
      const story = value as AnyStory;
      const description = story.parameters?.docs?.description?.story;

      expect(story.name).toBeTruthy();
      expect(description).toBeTruthy();
      expect(description).not.toMatch(/[.!?]\s+[A-Z]/);

      const fixture = mountStory(resolveStory(module.default, story));

      expect(
        (fixture.nativeElement as HTMLElement).querySelector('andes-result'),
      ).not.toBeNull();
    },
  );
});
