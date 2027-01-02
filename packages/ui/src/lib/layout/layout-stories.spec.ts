import { readFileSync } from 'node:fs';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  STORY_DRIVE_TIMEOUT,
  type AnyStory,
} from '../../testing/story-mount';
import * as overviewStories from './layout-01-overview.stories';
import * as siderStories from './layout-02-sider.stories';
import * as responsiveStories from './layout-03-responsive-and-pinned.stories';
import * as sidebarStories from './layout-04-sidebar.stories';
import * as navigationStories from './layout-05-sidebar-navigation.stories';
import * as stateStories from './layout-06-sidebar-state.stories';
import * as shellStories from './layout-07-app-shell.stories';

/*
 * Mounts every Layout story through Storybook's own decorator chain, so a template that uses a
 * component its module does not import fails here, presses every button, and holds the Storybook
 * sidebar to one group per topic with every story described in a sentence.
 */

const modules = [
  ['Overview', asModule(overviewStories), 'layout-01-overview'],
  ['Sider', asModule(siderStories), 'layout-02-sider'],
  [
    'Responsive and pinned',
    asModule(responsiveStories),
    'layout-03-responsive-and-pinned',
  ],
  ['Sidebar', asModule(sidebarStories), 'layout-04-sidebar'],
  [
    'Sidebar navigation',
    asModule(navigationStories),
    'layout-05-sidebar-navigation',
  ],
  ['Sidebar state', asModule(stateStories), 'layout-06-sidebar-state'],
  ['App shell', asModule(shellStories), 'layout-07-app-shell'],
] as const;

describe('Layout stories: the sidebar of Storybook', () => {
  it('has one group per topic in file order', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([topic]) => `Layout/Layout/${topic}`),
    );
    const files = modules.map(([, , file]) => file);
    expect([...files].sort()).toEqual(files);
  });

  it.each(modules)(
    '%s draws every control with a library component',
    (_topic, _module, file) => {
      const source = readFileSync(
        `packages/ui/src/lib/layout/${file}.stories.ts`,
        'utf8',
      );

      expect(NATIVE_CONTROLS.filter((tag) => source.includes(tag))).toEqual([]);
    },
  );
});

describe.each(modules)('Layout stories: %s', (_topic, module) => {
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
        root.querySelector('andes-layout, andes-layout-header, andes-sidebar'),
      ).not.toBeNull();
      for (const button of Array.from(root.querySelectorAll('button'))) {
        button.click();
        fixture.detectChanges();
      }
    },
    STORY_DRIVE_TIMEOUT,
  );
});
