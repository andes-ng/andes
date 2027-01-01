import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesText } from './text';
import { AndesTypographyEditConfig } from './typography-types';

@Component({
  imports: [AndesText],
  template: `<andes-text [editable]="editable()" [disabled]="disabled()"
    >Draft name</andes-text
  >`,
})
class HostComponent {
  readonly editable = signal<boolean | AndesTypographyEditConfig>(true);
  readonly disabled = signal(false);
}

function setup(editable: boolean | AndesTypographyEditConfig) {
  const fixture = TestBed.createComponent(HostComponent);
  const host = fixture.componentInstance;
  host.editable.set(editable);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    host,
    el,
    doubleClick() {
      el.querySelector('.andes-typography__text')?.dispatchEvent(
        new MouseEvent('dblclick', { bubbles: true }),
      );
      fixture.detectChanges();
    },
    field: () => el.querySelector('textarea'),
  };
}

describe('typography editing by double click', () => {
  it('opens the editor from the text and keeps the pencil', () => {
    const view = setup({ openOnDoubleClick: true });
    expect(view.el.querySelector('.andes-typography__edit')).toBeTruthy();

    view.doubleClick();

    expect(view.field()?.value).toBe('Draft name');
  });

  it('leaves a double click to select words unless asked for', () => {
    const view = setup(true);

    view.doubleClick();

    expect(view.field()).toBeNull();
  });

  it('does nothing while disabled', () => {
    const view = setup({ openOnDoubleClick: true });
    view.host.disabled.set(true);
    view.fixture.detectChanges();

    view.doubleClick();

    expect(view.field()).toBeNull();
  });
});
