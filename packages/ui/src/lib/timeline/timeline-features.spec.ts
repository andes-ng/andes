import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { lucideCircleCheck } from '@ng-icons/lucide';
import { readFileSync } from 'node:fs';

import { AndesTimeline } from './timeline';
import { AndesTimelineItem } from './timeline-item';
import {
  AndesTimelineConnector,
  AndesTimelineMode,
  AndesTimelineOrientation,
} from './timeline-types';

@Component({
  imports: [AndesTimeline, AndesTimelineItem],
  viewProviders: [provideIcons({ lucideCircleCheck })],
  template: `
    <andes-timeline
      aria-label="Order"
      [mode]="mode()"
      [orientation]="orientation()"
      [connector]="connector()"
      [labelWidth]="labelWidth()"
      [reverse]="reverse()"
      [pending]="pending()"
    >
      <andes-timeline-item label="Mon" heading="Placed" icon="lucideCircleCheck"
        >By Lucia</andes-timeline-item
      >
      <andes-timeline-item connector="dotted" [position]="position()"
        >Paid</andes-timeline-item
      >
      <andes-timeline-item [pending]="true">Packing</andes-timeline-item>
    </andes-timeline>
  `,
})
class Host {
  readonly mode = signal<AndesTimelineMode>('start');
  readonly orientation = signal<AndesTimelineOrientation>('vertical');
  readonly connector = signal<AndesTimelineConnector>('solid');
  readonly labelWidth = signal<string | undefined>(undefined);
  readonly reverse = signal(false);
  readonly pending = signal(false);
  readonly position = signal<'start' | undefined>(undefined);
}

describe('AndesTimeline features', () => {
  function create() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const root = fixture.nativeElement.querySelector(
      'andes-timeline',
    ) as HTMLElement;
    const items = () =>
      Array.from(
        fixture.nativeElement.querySelectorAll('andes-timeline-item'),
      ) as HTMLElement[];
    const flush = () => {
      fixture.detectChanges();
      fixture.detectChanges();
    };
    return { fixture, host, root, items, flush };
  }

  it('shows the heading above the body of an entry', () => {
    const { items } = create();
    const content = items()[0]?.querySelector('.andes-timeline-item__content');

    expect(
      content?.querySelector('.andes-timeline-item__heading')?.textContent,
    ).toBe('Placed');
    expect(content?.textContent).toContain('By Lucia');
    expect(
      items()[1]?.querySelector('.andes-timeline-item__heading'),
    ).toBeNull();
  });

  it('draws a registered icon in a tinted marker instead of the dot', () => {
    const { items } = create();
    const first = items()[0];

    expect(first?.getAttribute('data-marker')).toBe('icon');
    expect(
      first?.querySelector('ng-icon.andes-timeline-item__icon svg'),
    ).not.toBeNull();
    expect(first?.querySelector('.andes-timeline-item__dot')).toBeNull();
    expect(items()[1]?.getAttribute('data-marker')).toBe('dot');
  });

  it('shows the library spinner on an entry that is pending', () => {
    const { items } = create();

    expect(items()[2]?.getAttribute('data-marker')).toBe('pending');
    expect(items()[2]?.querySelector('andes-spinner')).not.toBeNull();
  });

  it('lets an entry override the line style of the timeline', () => {
    const { host, items, flush } = create();
    host.connector.set('dashed');
    flush();

    expect(items().map((el) => el.getAttribute('data-connector'))).toEqual([
      'dashed',
      'dotted',
      'dashed',
    ]);
  });

  it('lays the entries out in a row when horizontal', () => {
    const { host, root, items, flush } = create();
    host.orientation.set('horizontal');
    flush();

    expect(root.getAttribute('data-orientation')).toBe('horizontal');
    expect(items()[0]?.getAttribute('data-orientation')).toBe('horizontal');
  });

  it('paints a reversed row newest first without moving the document order', () => {
    const { host, items, flush } = create();
    host.orientation.set('horizontal');
    host.reverse.set(true);
    flush();

    expect(items().map((el) => el.style.order)).toEqual(['2', '1', '0']);
    expect(items()[0]?.textContent).toContain('Placed');
  });

  it('leaves the visual order to the column when vertical', () => {
    const { host, items, flush } = create();
    host.reverse.set(true);
    flush();

    expect(items().map((el) => el.style.order)).toEqual(['', '', '']);
  });

  it('sizes the label column from labelWidth except when sides alternate', () => {
    const { host, root, items, flush } = create();
    host.labelWidth.set('6rem');
    flush();

    expect(root.style.getPropertyValue('--_andes-timeline-label-width')).toBe(
      '6rem',
    );
    expect(items()[0]?.hasAttribute('data-sized')).toBe(true);

    host.mode.set('alternate');
    flush();

    expect(items()[0]?.hasAttribute('data-sized')).toBe(false);
  });

  it('keeps one axis by ignoring labelWidth once an entry picks its own side', () => {
    const { host, items, flush } = create();
    host.labelWidth.set('6rem');
    host.position.set('start');
    flush();

    expect(items().some((el) => el.hasAttribute('data-sized'))).toBe(false);
  });

  it('makes the list a tab stop only through the overflow directive', () => {
    const source = readFileSync(
      'packages/ui/src/lib/timeline/timeline.html',
      'utf8',
    );

    expect(source).toContain('andesScrollTabStop');
  });

  it('keeps the row on a shared grid so every axis lines up', () => {
    const css = readFileSync(
      'packages/ui/src/lib/timeline/timeline-item.css',
      'utf8',
    );

    expect(css).toContain('grid-template-rows: subgrid');
  });
});
