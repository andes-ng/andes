/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { present } from './present';

/*
 * The editor draws every control with the library's own components - toggles, buttons, a
 * select, a popover, tooltips, an input, a checkbox - never with a native one. This guard reads
 * the templates of the editor folder and fails when one uses a native control, an element that
 * imitates one, a hand-made floating panel, a hand-drawn graphic or the browser's own tooltip.
 *
 * The allow-list is what the written content is made of: the single `contenteditable` writing
 * area, the `<a>` of a link in the text (content, not a control: it is drawn inside the text and
 * is never a tab stop of its own), and the document elements (`p`, `h1`-`h3`, `blockquote`,
 * `ul`, `ol`, `li`, `pre`, `hr`, `br`). The document editor adds, in the writing surface only, the
 * content it is made of: an image of the document (`img.andes-rte__img`) and a document table
 * (`table.andes-rte__table` with its rows and cells). Outside the surface it adds two sandboxed
 * frames (the email preview and the print page, which must not share the page's styles) and the
 * popup list of the variable combobox (`role="listbox"` and `role="option"` in
 * `rich-text-variable-list.html`): the writing area or the search field keeps the focus and
 * points at the active option, a pattern no library component covers inside an editable area.
 */

/** Native elements a template may use, by file, with a class or attribute the tag must carry. */
const CONTENT_ELEMENTS: readonly [string, string, string][] = [
  ['rich-text-editor.html', 'img', 'andes-rte__img'],
  ['rich-text-editor.html', 'table', 'andes-rte__table'],
  ['rich-text-editor.html', 'iframe', 'sandbox='],
];

/** Roles a template may use, by file. */
const COMBOBOX_ROLES: readonly [string, string][] = [
  ['rich-text-variable-list.html', 'listbox'],
  ['rich-text-variable-list.html', 'option'],
];

const FOLDER = 'packages/ui/src/lib/rich-text-editor';

const sources = readdirSync(FOLDER)
  .filter((file) => !file.endsWith('.spec.ts') && !file.endsWith('.stories.ts'))
  .map((file) => [file, readFileSync(`${FOLDER}/${file}`, 'utf8')] as const);

/** The markup the editor owns: its `.html` files and the inline `template` of a component. */
function templateOf(file: string, source: string): string {
  if (file.endsWith('.html')) {
    return source;
  }
  const start = source.indexOf('template: `');
  if (!file.endsWith('.ts') || start === -1) {
    return '';
  }
  return source.slice(start, source.indexOf('`', start + 12));
}

const NATIVE_CONTROLS = [
  'input',
  'button',
  'select',
  'option',
  'optgroup',
  'datalist',
  'textarea',
  'label',
  'fieldset',
  'legend',
  'details',
  'summary',
  'dialog',
  'progress',
  'meter',
  'output',
  'form',
  'img',
  'svg',
  'canvas',
  'iframe',
  'video',
  'audio',
  'table',
];

const CONTROL_ROLES = [
  'button',
  'checkbox',
  'radio',
  'switch',
  'menuitem',
  'combobox',
  'listbox',
  'option',
  'slider',
  'spinbutton',
  'searchbox',
  'tab',
];

function tagsOf(markup: string): [string, string][] {
  const found: [string, string][] = [];
  let from = markup.indexOf('<');
  while (from !== -1) {
    const next = markup[from + 1];
    if (next !== undefined && /[a-z]/.test(next)) {
      let end = from + 1;
      let quote = '';
      while (end < markup.length) {
        const char = markup[end];
        if (quote) {
          if (char === quote) quote = '';
        } else if (char === '"' || char === "'") {
          quote = char;
        } else if (char === '>') {
          break;
        }
        end++;
      }
      const tag = markup.slice(from, end + 1);
      let nameEnd = 1;
      while (nameEnd < tag.length && /[a-z0-9-]/i.test(tag[nameEnd] ?? ''))
        nameEnd++;
      found.push([tag.slice(1, nameEnd).toLowerCase(), tag]);
    }
    from = markup.indexOf('<', from + 1);
  }
  return found;
}

describe('the rich text editor draws no native control', () => {
  const templates = sources
    .map(([file, source]) => [file, templateOf(file, source)] as const)
    .filter(([, markup]) => markup !== '');

  it('finds the templates', () => {
    expect(templates.map(([file]) => file).sort()).toEqual([
      'rich-text-channel-preview.html',
      'rich-text-document-tool.html',
      'rich-text-editor.html',
      'rich-text-find-bar.html',
      'rich-text-link-form.html',
      'rich-text-link-preview.ts',
      'rich-text-object-bar.html',
      'rich-text-slash-menu.ts',
      'rich-text-task-box.ts',
      'rich-text-template-form.html',
      'rich-text-toolbar.html',
      'rich-text-variable-list.html',
      'rich-text-versions.html',
    ]);
  });

  it.each(templates)('%s has no native control element', (file, markup) => {
    const offenders = tagsOf(markup)
      .filter(
        ([name, tag]) =>
          !CONTENT_ELEMENTS.some(
            ([where, element, mark]) =>
              where === file && element === name && tag.includes(mark),
          ),
      )
      .map(([name]) => name)
      .filter((name) => NATIVE_CONTROLS.includes(name));

    expect([file, offenders]).toEqual([file, []]);
  });

  it.each(templates)(
    '%s imitates no control and sets no native tooltip',
    (file, markup) => {
      const offenders: string[] = [];
      for (const [name, tag] of tagsOf(markup)) {
        const library = name.startsWith('andes-') || name.startsWith('ng-');
        for (const role of CONTROL_ROLES) {
          const allowed = COMBOBOX_ROLES.some(
            ([where, allowedRole]) => where === file && allowedRole === role,
          );
          if (!allowed && tag.includes(`role="${role}"`)) {
            offenders.push(`<${name}> role=${role}`);
          }
        }
        if (
          !library &&
          (tag.includes(' title="') || tag.includes('[attr.title]'))
        ) {
          offenders.push(`<${name}> title`);
        }
        if (tag.includes(' popover')) {
          offenders.push(`<${name}> hand-made panel`);
        }
        if (
          tag.includes('contenteditable="true"') ||
          tag.includes('[attr.contenteditable]')
        ) {
          if (
            file !== 'rich-text-editor.html' ||
            !tag.includes('role="textbox"')
          ) {
            offenders.push(
              `<${name}> editable area outside the writing surface`,
            );
          }
        }
      }

      expect([file, offenders]).toEqual([file, []]);
    },
  );

  it('uses an anchor only for a link in the written text', () => {
    const anchors = templates.flatMap(([file, markup]) =>
      tagsOf(markup)
        .filter(([name]) => name === 'a')
        .map(([, tag]) => [file, tag] as const),
    );

    expect(anchors).toHaveLength(1);
    expect(present(anchors[0])[0]).toBe('rich-text-editor.html');
    expect(present(anchors[0])[1]).toContain('andes-rte__link');
  });

  it.each(sources.filter(([file]) => file.endsWith('.ts')))(
    '%s sets no native title, draws no graphic and opens no panel by hand',
    (file, source) => {
      expect([file, source.includes("setAttribute('title'")]).toEqual([
        file,
        false,
      ]);
      expect([file, source.includes('showPopover')]).toEqual([file, false]);
      expect([file, source.includes('document.createElement')]).toEqual([
        file,
        false,
      ]);
      expect([file, source.includes('<svg')]).toEqual([file, false]);
    },
  );

  it.each(sources.filter(([file]) => file.endsWith('.css')))(
    '%s styles no native control',
    (file, source) => {
      const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
      for (const element of ['input', 'select', 'textarea', 'button']) {
        expect([
          file,
          element,
          css.includes(` ${element}`) || css.includes(`\n${element}`),
        ]).toEqual([file, element, false]);
      }
    },
  );
});
