import { TestBed } from '@angular/core/testing';

import {
  asModule,
  mountStory,
  resolveStory,
  type AnyStory,
} from '../../testing/story-mount';
import * as variableStories from './rich-text-editor-14-variables.stories';
import { present } from './present';

describe('the story that edits sample values', () => {
  it('asks for each value with the control of its type', async () => {
    const module = asModule(variableStories);
    const fixture = mountStory(
      resolveStory(module.default, module['VariableSampleValues'] as AnyStory),
    );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;

    expect(root.querySelector('andes-date-picker')).not.toBeNull();
    expect(root.querySelector('andes-switch')).not.toBeNull();
    const months = present(
      root.querySelector<HTMLInputElement>('andes-input-number input'),
    );
    months.value = '18';
    months.dispatchEvent(new Event('input', { bubbles: true }));
    months.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(root.textContent).toContain('runs for 18 months');
    TestBed.resetTestingModule();
  });
});
