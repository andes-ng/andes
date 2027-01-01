import { TestBed } from '@angular/core/testing';

import { must } from '../../testing/must';
import {
  asModule,
  mountStory,
  resolveStory,
  type AnyStory,
} from '../../testing/story-mount';
import * as examples from './sheet-examples.stories';

const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve));
  TestBed.tick();
};

const button = (label: string) =>
  must(
    [...document.querySelectorAll('button')].find(
      (candidate) => candidate.textContent?.trim() === label,
    ),
  );

describe('Sheet example stories', () => {
  it('keeps focus inside the panel after "Keep editing"', async () => {
    const module = asModule(examples);
    const fixture = mountStory(
      resolveStory(module.default, module['UnsavedChanges'] as AnyStory),
    );
    document.body.appendChild(fixture.nativeElement);

    button('Edit customer').click();
    await settle();
    const name = must(
      document.querySelector<HTMLInputElement>('[role="dialog"] input'),
    );
    name.value = 'Ana';
    name.dispatchEvent(new Event('input'));
    await settle();
    must(
      document.querySelector<HTMLButtonElement>('button[aria-label="Close"]'),
    ).click();
    await settle();

    const keep = button('Keep editing');
    keep.focus();
    keep.click();
    await settle();

    expect(document.activeElement).toBe(name);
    fixture.nativeElement.remove();
  });
});
