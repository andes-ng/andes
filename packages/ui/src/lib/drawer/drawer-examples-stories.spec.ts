import { TestBed } from '@angular/core/testing';

import { must } from '../../testing/must';
import {
  asModule,
  mountStory,
  resolveStory,
  type AnyStory,
} from '../../testing/story-mount';
import * as examples from './drawer-examples.stories';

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

describe('Drawer example stories', () => {
  it('turns "Only my orders" off when the filters are cleared', async () => {
    const module = asModule(examples);
    const fixture = mountStory(
      resolveStory(module.default, module['MobileFilters'] as AnyStory),
    );
    document.body.appendChild(fixture.nativeElement);

    button('Filters (1)').click();
    await settle();
    const onlyMine = must(
      document.querySelector<HTMLElement>('[role="switch"]'),
    );
    onlyMine.click();
    await settle();
    expect(onlyMine.getAttribute('aria-checked')).toBe('true');

    button('Clear').click();
    await settle();

    expect(onlyMine.getAttribute('aria-checked')).toBe('false');
    fixture.nativeElement.remove();
  });
});
