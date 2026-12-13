import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
  type StoryModule,
} from '../../testing/story-mount';
import * as playgroundStories from './template-1-playground.stories';
import * as syntaxStories from './template-2-syntax.stories';
import * as notificationStories from './template-3-notifications.stories';
import * as documentStories from './template-4-documents.stories';
import * as validationStories from './template-5-validation.stories';
import * as localizationStories from './template-6-localization.stories';
import * as securityStories from './template-7-security.stories';

/*
 * Mounts every template story through Storybook's own decorator chain, so a template that uses a
 * part its module metadata does not import fails here, clicks every button, and holds the sidebar
 * to its tree: one group per topic, every story named and described in one sentence, and no
 * native control in a story file (the sample markup lives in the story kit).
 */

const modules: [string, StoryModule, string][] = [
  [
    'Guides/Templates/Playground',
    asModule(playgroundStories),
    'template-1-playground',
  ],
  ['Guides/Templates/Syntax', asModule(syntaxStories), 'template-2-syntax'],
  [
    'Guides/Templates/Notifications',
    asModule(notificationStories),
    'template-3-notifications',
  ],
  [
    'Guides/Templates/Documents',
    asModule(documentStories),
    'template-4-documents',
  ],
  [
    'Guides/Templates/Schema and validation',
    asModule(validationStories),
    'template-5-validation',
  ],
  [
    'Guides/Templates/Localization',
    asModule(localizationStories),
    'template-6-localization',
  ],
  [
    'Guides/Templates/Security',
    asModule(securityStories),
    'template-7-security',
  ],
];

const here = dirname(fileURLToPath(import.meta.url));

describe('Template stories: the sidebar', () => {
  it('has one group per topic, in order', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([title]) => title),
    );
  });

  it('names every story once across the groups', () => {
    const names = modules.flatMap(([, module]) =>
      storiesOf(module).map(([, story]) => (story as AnyStory).name),
    );
    expect(names.length).toBeGreaterThanOrEqual(20);
    expect(new Set(names).size).toBe(names.length);
  });

  it.each(modules)(
    '%s uses library components for every control',
    (_title, _module, file) => {
      const source = readFileSync(join(here, `${file}.stories.ts`), 'utf8');
      for (const element of [...NATIVE_CONTROLS, '<svg', '<iframe']) {
        expect(source.includes(element), element).toBe(false);
      }
    },
  );
});

describe.each(modules)('Template stories: %s', (_title, module) => {
  const stories = storiesOf(module);

  it.each(stories)('%s has a one-sentence description', (_name, story) => {
    const description = (story as AnyStory).parameters?.docs?.description
      ?.story;
    expect(description).toBeTruthy();
    expect(description?.length).toBeLessThan(420);
    expect(description).not.toMatch(/[.!?]\s+[A-Z]/);
  });

  describe.each(stories)('%s', (_name, story) => {
    beforeEach(() => {
      Object.assign(URL, {
        createObjectURL: vi.fn(() => 'blob:story'),
        revokeObjectURL: vi.fn(),
      });
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
        () => undefined,
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('renders with every part it uses imported, and every button works', async () => {
      const resolved = resolveStory(module.default, story as AnyStory);
      const fixture = mountStory({
        ...resolved,
        imports: resolved.imports.filter(Boolean),
      });
      const root: HTMLElement = fixture.nativeElement;
      expect(
        root.querySelector('iframe, table, pre, ul, strong'),
      ).not.toBeNull();
      for (const button of Array.from(root.querySelectorAll('andes-button'))) {
        (button as HTMLElement).querySelector('button')?.click();
        fixture.detectChanges();
        await fixture.whenStable();
      }
      for (const segmented of Array.from(
        root.querySelectorAll('andes-segmented [role="radio"]'),
      )) {
        (segmented as HTMLElement).click();
        fixture.detectChanges();
      }
      expect(root.textContent?.trim().length).toBeGreaterThan(20);
    });
  });
});
