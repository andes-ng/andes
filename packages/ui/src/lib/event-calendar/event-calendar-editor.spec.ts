import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { readFileSync } from 'node:fs';

import { AndesColorPicker } from '../color-picker';
import { AndesDatePicker } from '../date-picker';
import { AndesInput } from '../input';
import { AndesRecurrencePicker } from '../recurrence-picker';
import { AndesSelect } from '../select';
import { AndesSwitch } from '../switch';
import { AndesEventCalendarEditor } from './event-calendar-editor';
import type { AndesCalendarResource } from './event-calendar-model';
import type { AndesEventCalendarDraft } from './event-calendar-types';
import { must } from '../../testing/must';
import { plain } from '../../testing/resolve-literals';

const at = (d: number, h = 0, m = 0) => new Date(2026, 2, d, h, m);

const DRAFT: AndesEventCalendarDraft = {
  id: null,
  title: '',
  start: at(13, 9),
  end: at(13, 10, 30),
  allDay: false,
  color: null,
  resourceId: null,
  recurrence: null,
};

@Component({
  imports: [AndesEventCalendarEditor],
  template: `<andes-event-calendar-editor
    [draft]="draft()"
    [resources]="resources()"
    [deletable]="deletable()"
    locale="en-US"
    [weekStart]="1"
    (saved)="saved.push($event)"
    (deleted)="deleted = deleted + 1"
    (cancelled)="cancelled = cancelled + 1"
  />`,
})
class Host {
  readonly draft = signal<AndesEventCalendarDraft>(DRAFT);
  readonly resources = signal<AndesCalendarResource[]>([]);
  readonly deletable = signal(false);
  readonly saved: AndesEventCalendarDraft[] = [];
  deleted = 0;
  cancelled = 0;
}

async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

async function setup(prepare?: (host: Host) => void) {
  const fixture = TestBed.createComponent(Host);
  prepare?.(fixture.componentInstance);
  await settle(fixture);
  const root = fixture.nativeElement as HTMLElement;
  const part = <T>(type: new (...args: never[]) => T, index = 0): T =>
    must(fixture.debugElement.queryAll(By.directive(type))[index]).injector.get(
      type,
    ) as T;
  const buttons = () =>
    Array.from(
      root.querySelectorAll('andes-button button'),
    ) as HTMLButtonElement[];
  const text = () => root.textContent ?? '';
  return {
    fixture,
    host: fixture.componentInstance,
    root,
    part,
    buttons,
    text,
  };
}

describe('AndesEventCalendarEditor', () => {
  it('shows the title, the switch, the dates, the color and the repeat', async () => {
    const { root, part } = await setup();

    expect(
      root.querySelector('[data-slot="event-calendar-editor"]'),
    ).not.toBeNull();
    expect(part(AndesInput).value()).toBe('');
    expect(part(AndesSwitch).checked()).toBe(false);
    expect(part(AndesDatePicker, 0).value()).toEqual(at(13, 9));
    expect(part(AndesDatePicker, 1).value()).toEqual(at(13, 10, 30));
    expect(part(AndesRecurrencePicker).value()).toBeNull();
    expect(root.textContent).toContain('Title');
    expect(root.textContent).toContain('Color');
  });

  it('saves the draft with what the user wrote', async () => {
    const { host, fixture, part, buttons } = await setup();

    part(AndesInput).value.set('  Planning  ');
    // The swatch of teal in the picker is stored as the palette name.
    part(AndesColorPicker).value.set('#0D9488');
    part(AndesRecurrencePicker).value.set({ freq: 'WEEKLY', byDay: ['FR'] });
    await settle(fixture);
    buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();

    expect(host.saved).toEqual([
      {
        id: null,
        title: 'Planning',
        start: at(13, 9),
        end: at(13, 10, 30),
        allDay: false,
        color: 'teal',
        resourceId: null,
        recurrence: { freq: 'WEEKLY', byDay: ['FR'] },
      },
    ]);
  });

  it('asks for a title before it saves', async () => {
    const { host, fixture, root, buttons } = await setup();

    buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();
    await settle(fixture);

    expect(host.saved).toEqual([]);
    expect(root.textContent).toContain('Write a title.');
  });

  it('refuses an end before the start', async () => {
    const { host, fixture, root, part, buttons } = await setup();

    part(AndesInput).value.set('Planning');
    part(AndesDatePicker, 1).valueChange.emit(at(13, 8));
    await settle(fixture);
    expect(root.textContent).toContain('The end is before the start.');

    buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();
    expect(host.saved).toEqual([]);
  });

  it('moves the end with the start, keeping the length', async () => {
    const { host, fixture, part, buttons } = await setup();

    part(AndesInput).value.set('Planning');
    part(AndesDatePicker, 0).valueChange.emit(at(14, 15));
    await settle(fixture);
    buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();

    expect(must(host.saved[0]).start).toEqual(at(14, 15));
    expect(must(host.saved[0]).end).toEqual(at(14, 16, 30));
  });

  it('turns an event into an all-day event on whole days, and back', async () => {
    const { host, fixture, part, buttons } = await setup();
    part(AndesInput).value.set('Trip');

    part(AndesSwitch).checked.set(true);
    await settle(fixture);
    buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();

    expect(host.saved[0]).toMatchObject({
      allDay: true,
      start: at(13),
      end: at(14),
    });

    part(AndesSwitch).checked.set(false);
    await settle(fixture);
    buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();

    expect(must(host.saved[1]).allDay).toBe(false);
    expect(
      must(host.saved[1]).end.getTime() - must(host.saved[1]).start.getTime(),
    ).toBe(3_600_000);
  });

  it('shows the last day of an all-day event in the end field, and saves the day after', async () => {
    const { host, fixture, part, buttons } = await setup((h) =>
      h.draft.set({
        ...DRAFT,
        title: 'Trip',
        allDay: true,
        start: at(16),
        end: at(19),
      }),
    );

    expect(part(AndesDatePicker, 1).value()).toEqual(at(18));

    part(AndesDatePicker, 1).valueChange.emit(at(20));
    await settle(fixture);
    buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();

    expect(must(host.saved[0]).start).toEqual(at(16));
    expect(must(host.saved[0]).end).toEqual(at(21));
  });

  it('offers the resources, and a Delete button only for a saved event', async () => {
    const empty = await setup();
    expect(empty.text()).not.toContain('Resource');
    expect(empty.buttons().map((b) => b.textContent?.trim())).toEqual([
      'Cancel',
      'Save',
    ]);

    const { host, fixture, part, buttons } = await setup((h) => {
      h.resources.set([
        { id: 'a', label: 'Studio A' },
        { id: 'b', label: 'Studio B' },
      ]);
      h.deletable.set(true);
      h.draft.set({ ...DRAFT, id: 'x', title: 'Existing', resourceId: 'b' });
    });

    expect(part(AndesSelect, 0).value()).toBe('b');
    expect(buttons().map((b) => b.textContent?.trim())).toEqual([
      'Delete',
      'Cancel',
      'Save',
    ]);

    part(AndesSelect, 0).value.set('a');
    await settle(fixture);
    buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();
    expect(host.saved[0]).toMatchObject({ id: 'x', resourceId: 'a' });

    must(buttons()[0]).click();
    must(buttons()[1]).click();
    expect(host.deleted).toBe(1);
    expect(host.cancelled).toBe(1);
  });

  it('starts again from a new draft', async () => {
    const { host, fixture, part } = await setup();
    part(AndesInput).value.set('Typed');

    host.draft.set({ ...DRAFT, id: 'y', title: 'Another' });
    await settle(fixture);

    expect(part(AndesInput).value()).toBe('Another');
  });

  it('uses the words it is given', async () => {
    const fixture = TestBed.createComponent(AndesEventCalendarEditor);
    fixture.componentRef.setInput('draft', DRAFT);
    fixture.componentRef.setInput('labels', {
      fieldTitle: 'Titulo',
      save: 'Guardar',
      cancel: 'Cancelar',
      fieldRepeat: 'Repetir',
    });
    await settle(fixture);

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Titulo');
    expect(text).toContain('Guardar');
    expect(text).toContain('Cancelar');
  });
});

describe('AndesEventCalendarEditor: color, layout and repeat', () => {
  const css = plain(
    readFileSync(
      'packages/ui/src/lib/event-calendar/event-calendar-editor.css',
      'utf8',
    ),
  );
  const html = readFileSync(
    'packages/ui/src/lib/event-calendar/event-calendar-editor.html',
    'utf8',
  );

  it('shows a color picker with the default color, never an empty field', async () => {
    const { part, root } = await setup();
    const picker = part(AndesColorPicker);

    expect(picker.value()).toBe('#2563eb');
    expect(picker.showText()).toBe(true);
    expect(picker.allowClear()).toBe(false);
    expect(must(picker.presets()[0]).colors).toHaveLength(16);
    expect(root.querySelector('[data-field="color"]')).not.toBeNull();
  });

  it('keeps no color when the user does not pick one, and shows the hue of a palette name', async () => {
    const none = await setup();
    none
      .buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();
    // The title is required: the save did not happen, so write one first.
    none.part(AndesInput).value.set('A');
    await settle(none.fixture);
    none
      .buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();
    expect(must(none.host.saved[0]).color).toBeNull();

    const named = await setup((h) =>
      h.draft.set({ ...DRAFT, title: 'T', color: 'teal' }),
    );
    expect(named.part(AndesColorPicker).value()).toBe('#0d9488');
  });

  it('stores a color that is not in the palette as it is', async () => {
    const { host, fixture, part, buttons } = await setup((h) =>
      h.draft.set({ ...DRAFT, title: 'T' }),
    );
    part(AndesColorPicker).value.set('#123456');
    await settle(fixture);
    buttons()
      .find((b) => b.textContent?.includes('Save'))
      ?.click();

    expect(must(host.saved[0]).color).toBe('#123456');
    expect(part(AndesColorPicker).value()).toBe('#123456');
  });

  it('gives Starts and Ends two equal columns as wide as the form, one column when narrow', () => {
    expect(css).toContain('grid-template-columns: repeat(2, minmax(0, 1fr))');
    expect(css).toContain('--andes-date-picker-width: 100%');
    expect(css).toContain('--andes-color-picker-width: 100%');
    expect(css).toContain('@container (max-width: 26rem)');
    expect(css).toContain('grid-template-columns: minmax(0, 1fr)');
  });

  it('stacks the repeat rows like the other fields, labelled the same way', async () => {
    const { root } = await setup();
    const picker = root.querySelector('andes-recurrence-picker') as HTMLElement;

    expect(picker.hasAttribute('data-stacked')).toBe(true);
    expect(html).toContain('[stacked]="true"');
    expect(css).toContain(
      '--andes-recurrence-picker-label-color: var(--andes-color-foreground)',
    );
    expect(css).toContain('--andes-recurrence-picker-label-weight');
  });
});
