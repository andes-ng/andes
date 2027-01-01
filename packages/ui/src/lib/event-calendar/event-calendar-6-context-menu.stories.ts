import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';

import {
  about,
  base,
  caption,
  eventStore,
  mono,
  ROOMS,
  stage,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import { AndesDropdownMenu } from '../dropdown-menu';
import { AndesEventCalendar } from './event-calendar';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Context menu',
  component: AndesEventCalendar,
  decorators: [
    withDescription,
    withEventCalendarKit,
    moduleMetadata({ imports: [AndesDropdownMenu] }),
  ],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const log = `<div style="margin-block-start: 0.75rem;">
  <div style="${caption}">What the calendar reported</div>
  @for (line of log(); track $index) { <div style="${mono}">{{ line }}</div> } @empty { <div style="${mono}">Nothing yet.</div> }
</div>`;

const calendar = (
  view: string,
  attributes = '',
  inner = '',
  props: Record<string, unknown> = {},
) => ({
  props: {
    ...eventStore(),
    today: TODAY,
    date: TODAY,
    rooms: ROOMS,
    ...props,
  },
  template: `<div style="${stage}">
    <andes-event-calendar aria-label="Studio calendar" [events]="events()" [(date)]="date" view="${view}" ${base} ${attributes}
      (eventChange)="onChange($event)" (eventCreate)="onCreate($event)" (eventDelete)="onDelete($event)"
      (contextMenu)="note('menu on ' + $event.kind)">${inner}</andes-event-calendar>
    ${log}
  </div>`,
});

/** The menu every view has. */
export const DefaultMenu: Story = {
  parameters: about(
    'Right-click an event, an empty slot, a day head or a "+N" for the actions that fit it; the menu is on by default and uses the same outputs as the rest of the calendar.',
  ),
  render: () => calendar('week', '[editable]="true"'),
};

/** The menu in the month grid. */
export const Month: Story = {
  parameters: about(
    'In the month the menu is for an event, a day cell, a day number or "+N more": New event, Go to this day, View week, and the list of the day.',
  ),
  render: () => calendar('month', '[editable]="true"'),
};

/** Resource columns. */
export const WithResources: Story = {
  parameters: about(
    'With resources a new event started from the menu belongs to the column that was clicked.',
  ),
  render: () => calendar('day', '[editable]="true" [resources]="rooms"'),
};

/** Entries of your own. */
export const CustomItems: Story = {
  parameters: about(
    'contextMenuItems returns the entries for a target: here events get two of their own, anything else keeps the default menu, and an empty list shows nothing.',
  ),
  render: () =>
    calendar('week', '[editable]="true" [contextMenuItems]="items"', '', {
      items: (target: { kind: string }) =>
        target.kind === 'event'
          ? [
              { key: 'share', label: 'Share' },
              { key: 'archive', label: 'Archive' },
            ]
          : null,
    }),
};

/** A menu of your own. */
export const CustomTemplate: Story = {
  parameters: about(
    'An andes-dropdown-menu projected in slot="context-menu" replaces the default menu; contextMenu tells it what was clicked, and preventDefault() on the payload turns the default one off.',
  ),
  render: () =>
    calendar(
      'week',
      '[editable]="true"',
      `<andes-dropdown-menu slot="context-menu" [items]="[{ key: 'hello', label: 'Your own menu' }, { key: 'bye', label: 'Another entry' }]" (itemClick)="note('chose ' + $event.key)" />`,
    ),
};

/** No menu. */
export const Disabled: Story = {
  parameters: about(
    'contextMenus="false" leaves the right click to the browser: no menu, no contextMenu output.',
  ),
  render: () => calendar('week', '[editable]="true" [contextMenus]="false"'),
};

/** Nothing to change. */
export const ReadOnly: Story = {
  parameters: about(
    'A calendar that is not editable keeps only the actions that do not change anything: details, the day, the week.',
  ),
  render: () => calendar('week'),
};

/** Without a mouse. */
export const Keyboard: Story = {
  parameters: about(
    'Focus an event or a slot and press the menu key or Shift+F10: the menu opens beside it, Escape closes it and gives the focus back. Ctrl or Cmd with C copies the focused event and with V pastes at the slot.',
  ),
  render: () => calendar('week', '[editable]="true"'),
};

/** In Spanish. */
export const Spanish: Story = {
  parameters: about(
    'labels writes every word of the menu, and colorNames the names of the palette colors.',
  ),
  render: () =>
    calendar('week', '[editable]="true" [labels]="labels"', '', {
      labels: {
        openDetails: 'Abrir detalles',
        edit: 'Editar',
        duplicate: 'Duplicar',
        copy: 'Copiar',
        paste: 'Pegar',
        changeColor: 'Cambiar color',
        delete: 'Eliminar',
        viewDay: 'Ver día',
        viewWeek: 'Ver semana',
        goToDay: 'Ir a este día',
        newEventHere: 'Nuevo evento aquí',
        newEventThisDay: 'Nuevo evento este día',
        openDay: 'Abrir el día',
        moreOptions: 'Más opciones',
        saveDraft: 'Guardar',
        discardDraft: 'Descartar',
        contextMenuLabel: 'Acciones',
        colorNames: { red: 'Rojo', blue: 'Azul', green: 'Verde' },
      },
    }),
};
