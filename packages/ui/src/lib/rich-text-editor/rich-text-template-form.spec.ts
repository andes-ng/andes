import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesRichTextEditor } from './rich-text-editor';
import { present } from './present';

@Component({
  imports: [AndesRichTextEditor],
  template: `<andes-rich-text-editor
    aria-label="Notes"
    mode="document"
    [value]="value"
    [variables]="variables"
  />`,
})
class Host {
  readonly value = '<p>{{ total | number:2 }} {{ name | truncate:10 }}</p>';
  readonly variables = [
    { label: 'Total', path: 'total', type: 'number' as const },
    { label: 'Name', path: 'name', type: 'text' as const },
  ];
}

async function openChip(index: number) {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  const flush = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await flush();
  present(
    document.querySelectorAll<HTMLElement>('[data-rte-atom]')[index],
  ).click();
  await flush();
  return present(document.querySelector('andes-rich-text-template-form'));
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('the form of a variable chip', () => {
  it.each([0, 1])(
    'asks for a numeric format option as a number',
    async (at) => {
      const form = await openChip(at);

      const field = form.querySelector<HTMLInputElement>(
        'andes-input-number input',
      );
      expect(field?.getAttribute('aria-label')).toBe('Format option');
      expect(field?.value).toMatch(/^(2|10)$/);
    },
  );
});
