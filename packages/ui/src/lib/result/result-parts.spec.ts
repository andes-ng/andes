import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AndesResult } from './result';
import type {
  AndesResultClassNamesInput,
  AndesResultStylesInput,
} from './result';

@Component({
  imports: [AndesResult],
  template: `<andes-result
    status="error"
    title="Title"
    subTitle="Sub title"
    [icon]="icon()"
    [compact]="true"
    [classNames]="classNames()"
    [styles]="styles()"
  >
    <span slot="extra">Extra</span>
    <p>Body</p>
  </andes-result>`,
})
class Host {
  readonly icon = signal<false | undefined>(undefined);
  readonly classNames = signal<AndesResultClassNamesInput | undefined>(
    undefined,
  );
  readonly styles = signal<AndesResultStylesInput | undefined>(undefined);
}

const PARTS = {
  root: '[data-slot="result"]',
  icon: '[data-slot="result-icon"]',
  title: '[data-slot="result-title"]',
  subtitle: '[data-slot="result-subtitle"]',
  extra: '[data-slot="result-extra"]',
  body: '[data-slot="result-body"]',
} as const;

function render() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const part = (name: keyof typeof PARTS) =>
    (fixture.nativeElement as HTMLElement).querySelector(
      PARTS[name],
    ) as HTMLElement;
  return { fixture, part, host: fixture.componentInstance };
}

const NAMES = Object.keys(PARTS) as (keyof typeof PARTS)[];

describe('AndesResult parts', () => {
  it('adds the class of each part and keeps its own', () => {
    const { fixture, part, host } = render();
    host.classNames.set(
      Object.fromEntries(NAMES.map((name) => [name, `my-${name}`])),
    );
    fixture.detectChanges();

    for (const name of NAMES) {
      expect(part(name).classList).toContain(`my-${name}`);
    }
    expect(part('root').classList).toContain('andes-result--error');
    expect(part('title').classList).toContain('andes-result__title');
  });

  it('applies the inline styles of each part', () => {
    const { fixture, part, host } = render();
    host.styles.set(
      Object.fromEntries(NAMES.map((name) => [name, { maxWidth: 320 }])),
    );
    fixture.detectChanges();

    for (const name of NAMES) {
      expect(part(name).style.maxWidth).toBe('320px');
    }
  });

  it('calls a function form with the resolved state', () => {
    const { fixture, part, host } = render();
    host.classNames.set(({ props }) => ({
      root: `is-${props.status}`,
      title: props.compact ? 'is-small' : 'is-large',
    }));
    host.styles.set(({ props }) => ({
      root: { '--andes-result-name': props.status },
    }));
    fixture.detectChanges();

    expect(part('root').classList).toContain('is-error');
    expect(part('title').classList).toContain('is-small');
    expect(part('root').style.getPropertyValue('--andes-result-name')).toBe(
      'error',
    );
  });

  it('draws no visual when the icon is false', () => {
    const { fixture, part, host } = render();
    host.icon.set(false);
    fixture.detectChanges();

    expect(part('icon').matches(':empty')).toBe(true);
    expect(part('title').textContent).toContain('Title');
  });
});
