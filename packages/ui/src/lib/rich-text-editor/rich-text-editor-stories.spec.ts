import { readFileSync } from 'node:fs';

import { TestBed } from '@angular/core/testing';

import {
  asModule,
  mountStory,
  NATIVE_CONTROLS,
  resolveStory,
  storiesOf,
  type AnyStory,
} from '../../testing/story-mount';
import { AndesRichTextEditor } from './rich-text-editor';
import * as overviewStories from './rich-text-editor-01-overview.stories';
import * as formattingStories from './rich-text-editor-02-formatting.stories';
import * as toolbarStories from './rich-text-editor-03-toolbar.stories';
import * as typingStories from './rich-text-editor-04-typing.stories';
import * as formatStories from './rich-text-editor-05-formats.stories';
import * as pasteStories from './rich-text-editor-06-paste.stories';
import * as appearanceStories from './rich-text-editor-07-appearance.stories';
import * as limitStories from './rich-text-editor-08-limits.stories';
import * as formStories from './rich-text-editor-09-forms.stories';
import * as accessibilityStories from './rich-text-editor-10-accessibility.stories';
import * as compositionStories from './rich-text-editor-11-compositions.stories';
import * as imageStories from './rich-text-editor-12-images.stories';
import * as tableStories from './rich-text-editor-13-tables.stories';
import * as variableStories from './rich-text-editor-14-variables.stories';
import * as templateStories from './rich-text-editor-15-templates.stories';
import * as brandStories from './rich-text-editor-16-brand.stories';
import * as documentStories from './rich-text-editor-17-document.stories';
import * as emailStories from './rich-text-editor-18-email.stories';
import * as layoutStories from './rich-text-editor-19-layout.stories';
import * as headerStories from './rich-text-editor-20-header-footer.stories';
import * as signatureStories from './rich-text-editor-21-signatures.stories';
import * as useCaseStories from './rich-text-editor-22-use-cases.stories';
import * as allOptionsStories from './rich-text-editor-23-all-options.stories';
import * as channelStories from './rich-text-editor-24-channels.stories';
import * as downloadStories from './rich-text-editor-25-downloads.stories';

/*
 * Mounts every story of the Rich Text Editor, grouped by topic in the sidebar, through
 * Storybook's own decorator chain, so a template that uses a component its module metadata does
 * not import (an NG0304 in the browser, not a build error), or a handler that throws, fails
 * here. It presses every button and switch of a story and types into every editor, lets the
 * timers run out, and holds the sidebar to its tree: one group per topic, every story named and
 * described in a sentence, and no native control in a story file. The zero-padded numbers in
 * the story file names keep the groups in this order: Storybook lists story files
 * alphabetically.
 */

const modules = [
  [
    'Data Entry/Rich Text Editor/Overview',
    asModule(overviewStories),
    'rich-text-editor-01-overview',
  ],
  [
    'Data Entry/Rich Text Editor/Formatting',
    asModule(formattingStories),
    'rich-text-editor-02-formatting',
  ],
  [
    'Data Entry/Rich Text Editor/Toolbar',
    asModule(toolbarStories),
    'rich-text-editor-03-toolbar',
  ],
  [
    'Data Entry/Rich Text Editor/Typing and shortcuts',
    asModule(typingStories),
    'rich-text-editor-04-typing',
  ],
  [
    'Data Entry/Rich Text Editor/Value formats',
    asModule(formatStories),
    'rich-text-editor-05-formats',
  ],
  [
    'Data Entry/Rich Text Editor/Paste and safety',
    asModule(pasteStories),
    'rich-text-editor-06-paste',
  ],
  [
    'Data Entry/Rich Text Editor/Appearance and states',
    asModule(appearanceStories),
    'rich-text-editor-07-appearance',
  ],
  [
    'Data Entry/Rich Text Editor/Character count',
    asModule(limitStories),
    'rich-text-editor-08-limits',
  ],
  [
    'Data Entry/Rich Text Editor/Forms',
    asModule(formStories),
    'rich-text-editor-09-forms',
  ],
  [
    'Data Entry/Rich Text Editor/Accessibility',
    asModule(accessibilityStories),
    'rich-text-editor-10-accessibility',
  ],
  [
    'Data Entry/Rich Text Editor/Compositions',
    asModule(compositionStories),
    'rich-text-editor-11-compositions',
  ],
  [
    'Data Entry/Rich Text Editor/Images',
    asModule(imageStories),
    'rich-text-editor-12-images',
  ],
  [
    'Data Entry/Rich Text Editor/Tables',
    asModule(tableStories),
    'rich-text-editor-13-tables',
  ],
  [
    'Data Entry/Rich Text Editor/Variables',
    asModule(variableStories),
    'rich-text-editor-14-variables',
  ],
  [
    'Data Entry/Rich Text Editor/Templates',
    asModule(templateStories),
    'rich-text-editor-15-templates',
  ],
  [
    'Data Entry/Rich Text Editor/Brand',
    asModule(brandStories),
    'rich-text-editor-16-brand',
  ],
  [
    'Data Entry/Rich Text Editor/Document',
    asModule(documentStories),
    'rich-text-editor-17-document',
  ],
  [
    'Data Entry/Rich Text Editor/Email',
    asModule(emailStories),
    'rich-text-editor-18-email',
  ],
  [
    'Data Entry/Rich Text Editor/Layout',
    asModule(layoutStories),
    'rich-text-editor-19-layout',
  ],
  [
    'Data Entry/Rich Text Editor/Header and footer',
    asModule(headerStories),
    'rich-text-editor-20-header-footer',
  ],
  [
    'Data Entry/Rich Text Editor/Signatures',
    asModule(signatureStories),
    'rich-text-editor-21-signatures',
  ],
  [
    'Data Entry/Rich Text Editor/Use cases',
    asModule(useCaseStories),
    'rich-text-editor-22-use-cases',
  ],
  [
    'Data Entry/Rich Text Editor/All options',
    asModule(allOptionsStories),
    'rich-text-editor-23-all-options',
  ],
  [
    'Data Entry/Rich Text Editor/Channels',
    asModule(channelStories),
    'rich-text-editor-24-channels',
  ],
  [
    'Data Entry/Rich Text Editor/Downloads',
    asModule(downloadStories),
    'rich-text-editor-25-downloads',
  ],
] as const;

const CONTROLS = 'andes-button, [role="switch"]';

describe('Rich Text Editor stories: the sidebar', () => {
  it('has one group per topic, with no story name repeated in a group', () => {
    expect(modules.map(([, module]) => module.default.title)).toEqual(
      modules.map(([title]) => title),
    );
    for (const [, module] of modules) {
      const names = storiesOf(module).map(
        ([, story]) => (story as AnyStory).name,
      );

      expect(new Set(names).size).toBe(names.length);
    }
  });

  it('has one story per example, with no name used in two groups', () => {
    const names = modules.flatMap(([, module]) =>
      storiesOf(module).map(([, story]) => (story as AnyStory).name),
    );

    expect(names.length).toBeGreaterThanOrEqual(60);
    expect(new Set(names).size).toBe(names.length);
  });

  it('numbers its story files with two digits so the groups sort in order', () => {
    const files = modules.map(([, , file]) => file);

    expect([...files].sort()).toEqual(files);
  });

  it.each(modules)(
    '%s uses library components for every control',
    (_title, _module, file) => {
      const source = readFileSync(
        `packages/ui/src/lib/rich-text-editor/${file}.stories.ts`,
        'utf8',
      );

      for (const element of NATIVE_CONTROLS) {
        expect(source.includes(element)).toBe(false);
      }
      for (const element of [
        '<table',
        '<dialog',
        '<details',
        '<progress',
        '<fieldset',
      ]) {
        expect(source.includes(element)).toBe(false);
      }
      expect(source.includes('<svg')).toBe(false);
    },
  );

  it('never names a story prop after a member of the editor', () => {
    // Storybook assigns a story's props onto the component of its meta as well, so a prop
    // called `value` or `labels` would replace that input of the editor.
    const members = new Set<string>();
    let object: object | null = TestBed.createComponent(AndesRichTextEditor)
      .componentInstance as object;
    while (object && object !== Object.prototype) {
      Object.getOwnPropertyNames(object).forEach((name) => members.add(name));
      object = Object.getPrototypeOf(object);
    }
    const clashes: string[] = [];
    for (const [, module] of modules) {
      for (const [, story] of storiesOf(module)) {
        const name = (story as AnyStory).name ?? '';
        if (name === 'Playground') {
          continue;
        }
        const { props } = resolveStory(module.default, story as AnyStory);
        for (const key of Object.keys(props)) {
          if (members.has(key)) {
            clashes.push(`${name}: ${key}`);
          }
        }
      }
    }

    expect(clashes).toEqual([]);
  });
});

describe.each(modules)('Rich Text Editor stories: %s', (_, module) => {
  const stories = storiesOf(module);

  it.each(stories)('%s has a name', (_name, story) => {
    expect((story as AnyStory).name).toBeTruthy();
  });

  it.each(stories)('%s has a one-sentence description', (_name, story) => {
    const description = (story as AnyStory).parameters?.docs?.description
      ?.story;

    expect(description).toBeTruthy();
    expect(description?.length).toBeLessThan(420);
    // One sentence: no full stop followed by another capitalised sentence.
    expect(description).not.toMatch(/[.!?]\s+[A-Z]/);
  });

  describe.each(stories)('%s', (_name, story) => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('renders with every component it uses imported, and every control works', async () => {
      const fixture = mountStory(
        resolveStory(module.default, story as AnyStory),
      );
      const root: HTMLElement = fixture.nativeElement;
      const settle = async (ms = 50) => {
        fixture.detectChanges();
        await vi.advanceTimersByTimeAsync(ms);
        fixture.detectChanges();
      };
      await settle();

      const surfaces = Array.from(
        root.querySelectorAll<HTMLElement>('[role="textbox"]'),
      );
      expect(surfaces.length).toBeGreaterThan(0);

      // Type into every editor that can be edited.
      for (const surface of surfaces) {
        if (surface.getAttribute('contenteditable') !== 'true') {
          continue;
        }
        surface.focus();
        for (const char of 'ab ') {
          surface.dispatchEvent(
            new InputEvent('beforeinput', {
              inputType: 'insertText',
              data: char,
              cancelable: true,
              bubbles: true,
            }),
          );
        }
        await settle();
      }

      // The demo's own buttons and switches.
      for (const control of Array.from(root.querySelectorAll(CONTROLS))) {
        if (
          control.hasAttribute('disabled') ||
          control.closest('[role="toolbar"]')
        ) {
          continue;
        }
        (control as HTMLElement).click();
        await settle(500);
      }
      await settle(1000);

      // Every native control on the page sits inside a library component, and the only
      // elements a story draws by hand are the links inside the written text.
      const bare = Array.from(
        root.querySelectorAll('button, input, select, textarea'),
      ).filter((control) => {
        for (
          let parent = control.parentElement;
          parent && parent !== root;
          parent = parent.parentElement
        ) {
          if (parent.localName.startsWith('andes-')) {
            return false;
          }
        }
        return true;
      });

      expect(bare.map((control) => control.outerHTML.slice(0, 80))).toEqual([]);
    });
  });
});
