import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AndesRichTextEditor } from './rich-text-editor';

/*
 * The editor draws lucide icons through `<ng-icon>` and registers them itself: this test bed never
 * calls `provideIcons`, so an icon whose svg is rendered proves the registration is automatic,
 * in the toolbar, in the link popover and in a task item.
 */

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    [bubbleToolbar]="true"
    [toolbar]="[
      'undo',
      'redo',
      'blockType',
      'bold',
      'italic',
      'underline',
      'strike',
      'code',
      'link',
      'bulletList',
      'orderedList',
      'taskList',
      'quote',
      'codeBlock',
      'divider',
      'outdent',
      'indent',
      'clearFormatting',
    ]"
    value='<ul data-task-list><li data-checked="true">done</li></ul>'
  />`,
})
class Host {}

function icons(root: ParentNode, drawn = true): string[] {
  return Array.from(root.querySelectorAll('ng-icon'))
    .filter((icon) => (icon.querySelector('svg') !== null) === drawn)
    .map((icon) => icon.getAttribute('name') ?? '?');
}

async function settle(fixture: {
  detectChanges(): void;
  whenStable(): Promise<unknown>;
}) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('the rich text editor icons', () => {
  it('draws every toolbar icon', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const root: HTMLElement = fixture.nativeElement;

    expect(icons(root).length).toBeGreaterThanOrEqual(15);
    expect(icons(root, false)).toEqual([]);
  });

  it('draws the icons of the link popover and the selection bar', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const editor = fixture.debugElement.query(By.directive(AndesRichTextEditor))
      .componentInstance as AndesRichTextEditor;
    editor.linkOpen.set(true);
    await settle(fixture);
    const form = await vi.waitFor(() => {
      fixture.detectChanges();
      const found = document.querySelector<HTMLElement>(
        'andes-rich-text-link-form',
      );
      if (!found) throw new Error('the link form is not open yet');
      return found;
    });

    expect(icons(form).length).toBeGreaterThanOrEqual(2);
    expect(icons(form, false)).toEqual([]);
  });

  it('never draws an svg by hand', async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const root: HTMLElement = fixture.nativeElement;
    const strays = Array.from(root.querySelectorAll('svg')).filter(
      (svg) => !svg.closest('ng-icon'),
    );

    expect(strays).toEqual([]);
  });
});
