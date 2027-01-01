import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  about,
  base,
  sampleEvents,
  stage,
  TODAY,
  withDescription,
  withEventCalendarKit,
} from '../../testing/event-calendar-story-kit';
import { AndesEventCalendar } from './event-calendar';

const meta: Meta<AndesEventCalendar> = {
  title: 'Data Display/Event Calendar/Customization',
  component: AndesEventCalendar,
  decorators: [withDescription, withEventCalendarKit],
  parameters: { layout: 'padded' },
};

export default meta;

type Story = StoryObj<AndesEventCalendar>;

const shown = (
  view: string,
  attributes = '',
  extra: Record<string, unknown> = {},
) => ({
  props: { events: sampleEvents(), today: TODAY, date: TODAY, ...extra },
  template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="${view}" ${base} ${attributes} /></div>`,
});

/** Working hours and holidays. */
export const WorkingHoursAndHolidays: Story = {
  parameters: about(
    'workingHours shades the hours outside them in the week and day, holidays paints days (a list of dates, or a predicate) and weekend picks the days painted as weekend; the locale gives the default.',
  ),
  render: () =>
    shown(
      'week',
      `[workingHours]="hours" [holidays]="holidays" [weekend]="[0, 6]"`,
      {
        hours: { from: '09:00', to: '17:00', days: [1, 2, 3, 4, 5] },
        holidays: ['2026-03-12'],
      },
    ),
};

/** A shorter day. */
export const HourRange: Story = {
  parameters: about(
    'hourRange limits the hours of the week and day, and slotMinutes sets the length of a row: here from 8 to 18 in 15-minute rows.',
  ),
  render: () => shown('day', `[hourRange]="[8, 18]" [slotMinutes]="15"`),
};

/** The week starts on Sunday. */
export const WeekStartsOnSunday: Story = {
  parameters: about(
    'weekStart puts Sunday first in every view. Left out, the first day comes from the locale.',
  ),
  render: () => shown('month', `[weekStart]="0"`),
};

/** An event template. */
export const EventTemplate: Story = {
  parameters: about(
    'eventTemplate draws the inside of every event: it receives the event, its time, the resource and the view, and how much room it has (compact, narrow, height), so it keeps to one line with an ellipsis in a short block, as the default does, and in a tall one stacks the title, with the whole lines that fit, over the time.',
  ),
  render: () => ({
    props: { events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}">
      <ng-template #own let-event let-time="time" let-view="view" let-compact="compact" let-narrow="narrow" let-height="height">
        @if (compact) {
        <span style="display: flex; align-items: center; gap: 0.375rem; min-inline-size: 0; white-space: nowrap;">
          <span style="flex: 1 1 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; font-weight: 600;">{{ event.title }}</span>
          @if (!narrow && view !== 'month') { <span style="flex: 0 100 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; font-size: min(0.75rem, 1em); color: var(--andes-color-foreground);">{{ time }}</span> }
        </span>
        } @else {
        <span [attr.style]="'display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; font-weight: 600; -webkit-line-clamp: ' + (height !== null && height < 76 ? 1 : 2)">{{ event.title }}</span>
        @if (height === null || height >= 56) { <span style="display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; color: var(--andes-color-foreground);">{{ time }}</span> }
        }
      </ng-template>
      <andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="week" [eventTemplate]="own" ${base} />
    </div>`,
  }),
};

/** A day template. */
export const DayTemplate: Story = {
  parameters: about(
    'dayTemplate draws extra content in a day of the month and the year, with the date, whether it is today, outside the month or selected, and its events.',
  ),
  render: () => ({
    props: { events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}">
      <ng-template #day let-date let-events="events">
        @if (events.length > 3) { <span style="position: absolute; inset-block-start: 0.25rem; inset-inline-end: 0.375rem; font-size: 0.6875rem; color: var(--andes-color-danger);">busy</span> }
      </ng-template>
      <andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="month" [dayTemplate]="day" ${base} />
    </div>`,
  }),
};

/** Your own toolbar. */
export const ToolbarTemplate: Story = {
  parameters: about(
    'toolbarTemplate replaces the whole toolbar. It receives the title and the controls: previous, next, today and setView, so the calendar can be driven from any markup.',
  ),
  render: () => ({
    props: { events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}">
      <ng-template #toolbar let-title let-previous="previous" let-next="next" let-today="today" let-setView="setView">
        <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
          <andes-button variant="outline" size="sm" (click)="previous()">Back</andes-button>
          <andes-button variant="outline" size="sm" (click)="today()">Today</andes-button>
          <andes-button variant="outline" size="sm" (click)="next()">Forward</andes-button>
          <strong style="margin-inline: 0.5rem;">{{ title }}</strong>
          <andes-button size="sm" variant="ghost" (click)="setView('month')">Month</andes-button>
          <andes-button size="sm" variant="ghost" (click)="setView('week')">Week</andes-button>
        </div>
      </ng-template>
      <andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="month" [toolbarTemplate]="toolbar" ${base} />
    </div>`,
  }),
};

/** A detail template. */
export const DetailTemplate: Story = {
  parameters: about(
    'detailTemplate fills the popover an event opens, with the event, its dates, the resource and a close function.',
  ),
  render: () => ({
    props: { events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}">
      <ng-template #detail let-event let-close="close">
        <p style="margin: 0; font-size: 0.8125rem;">Booked as <strong>{{ event.title }}</strong>.</p>
        <andes-button size="sm" variant="outline" (click)="close()">Got it</andes-button>
      </ng-template>
      <andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="month" [detailTemplate]="detail" ${base} />
    </div>`,
  }),
};

/** In Spanish. */
export const Spanish: Story = {
  parameters: about(
    'locale writes the names and dates of every view, and labels replaces the words of the toolbar, the events and the editor.',
  ),
  render: () => ({
    props: {
      events: sampleEvents(),
      today: TODAY,
      date: TODAY,
      labels: {
        today: 'Hoy',
        addEvent: 'Agregar evento',
        weekNumber: (week: number) => `S ${week}`,
        weekLabel: (week: number) => `Semana ${week}`,
        openDay: 'Abrir el día',
        views: {
          month: 'Mes',
          week: 'Semana',
          day: 'Día',
          agenda: 'Lista',
          year: 'Año',
        },
        previous: {
          month: 'Mes anterior',
          week: 'Semana anterior',
          day: 'Día anterior',
          agenda: 'Mes anterior',
          year: 'Año anterior',
        },
        next: {
          month: 'Mes siguiente',
          week: 'Semana siguiente',
          day: 'Día siguiente',
          agenda: 'Mes siguiente',
          year: 'Año siguiente',
        },
        allDay: 'Todo el día',
        moreEvents: (count: number) => `+${count} más`,
        noEvents: 'Sin eventos',
        untitled: '(Sin título)',
        until: (time: string) => `hasta ${time}`,
        repeats: 'Se repite',
        detail: 'Detalles del evento',
        edit: 'Editar',
        delete: 'Eliminar',
        close: 'Cerrar',
        moreOptions: 'Más opciones',
        openDetails: 'Abrir detalles',
        duplicate: 'Duplicar',
        copy: 'Copiar',
        paste: 'Pegar',
        changeColor: 'Cambiar color',
        viewDay: 'Ver día',
        viewWeek: 'Ver semana',
        goToDay: 'Ir a este día',
        newEventHere: 'Nuevo evento aquí',
        newEventThisDay: 'Nuevo evento este día',
        saveDraft: 'Guardar',
        discardDraft: 'Descartar',
        contextMenuLabel: 'Acciones',
        colorNames: {
          red: 'Rojo',
          blue: 'Azul',
          green: 'Verde',
          purple: 'Morado',
          orange: 'Naranja',
          teal: 'Turquesa',
          pink: 'Rosa',
          yellow: 'Amarillo',
        },
        newEvent: 'Nuevo evento',
        editEvent: 'Editar evento',
        save: 'Guardar',
        cancel: 'Cancelar',
        fieldTitle: 'Título',
        fieldStart: 'Comienza',
        fieldEnd: 'Termina',
        fieldAllDay: 'Todo el día',
        fieldColor: 'Color',
        fieldResource: 'Recurso',
        fieldRepeat: 'Repetir',
        noResource: 'Ninguno',
        noColor: 'Predeterminado',
        endBeforeStart: 'El final es anterior al comienzo.',
        titleRequired: 'Escribe un título.',
        eventLabel: (
          title: string,
          when: string,
          resource: string | null,
          recurring: boolean,
        ) =>
          [title, when, resource, recurring ? 'se repite' : null]
            .filter(Boolean)
            .join(', '),
        gridLabel: (view: string, title: string) =>
          `${title}, vista de ${view}`,
        dayLabel: (date: string, count: number) =>
          count === 0
            ? date
            : `${date}, ${count} ${count === 1 ? 'evento' : 'eventos'}`,
        moved: (title: string, when: string) => `${title} movido a ${when}`,
        resized: (title: string, when: string) => `${title} ahora ${when}`,
        selected: (when: string) => `Seleccionado ${when}`,
        moveHint:
          'Pulsa Alt con las flechas para mover el evento, Alt y Mayús para cambiar su duración.',
        toolbar: 'Navegación del calendario',
        viewSwitch: 'Vista',
        recurrence: {
          choices: {
            none: 'No se repite',
            hourly: 'Cada hora',
            daily: 'Cada día',
            weekday: 'Cada día laborable (de lunes a viernes)',
            weekly: 'Cada semana',
            monthly: 'Cada mes',
            yearly: 'Cada año',
            cycle: 'Días con y días sin',
          },
          interval: 'Cada',
          unit: (frequency: string, count: number) =>
            ({
              HOURLY: ['hora', 'horas'],
              DAILY: ['día', 'días'],
              WEEKLY: ['semana', 'semanas'],
              MONTHLY: ['mes', 'meses'],
              YEARLY: ['año', 'años'],
            })[frequency as 'DAILY'][count === 1 ? 0 : 1],
          weekdays: 'Repetir el',
          monthlyPattern: 'Repetir el',
          monthlyOnDay: (day: number) => `El día ${day}`,
          monthlyOnLast: 'El último día',
          month: 'Mes',
          day: 'Día',
          daysOn: 'Días con',
          daysOff: 'Días sin',
          ends: 'Termina',
          endsNever: 'Nunca',
          endsOnDate: 'El',
          endsAfter: 'Después de',
          occurrences: (count: number) => (count === 1 ? 'vez' : 'veces'),
          endDate: 'Fecha final',
          endCount: 'Número de veces',
          next: 'Próximas fechas',
          untilBeforeStart: 'La fecha final es anterior a la primera.',
          noOccurrences: 'No quedan fechas en esta serie.',
          noOccurrencesWhy:
            'Terminó antes de hoy, así que no queda nada por mostrar.',
        },
      },
    },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Calendario" [events]="events" [(date)]="date" view="month" locale="es" [today]="today" [weekStart]="1" [labels]="labels" [editable]="true" /></div>`,
  }),
};

/** Fewer views. */
export const SomeViews: Story = {
  parameters: about(
    'views lists the views the switch offers; with only one there is no switch. showToolbar turns the toolbar off for a calendar driven from outside.',
  ),
  render: () => shown('month', `[views]="['month', 'agenda']"`),
};

/** Theming. */
export const Theming: Story = {
  parameters: about(
    'Every color, the height of an hour and the height of an event are custom properties on the element, read with a fallback to the tokens, so a rule on the element changes them.',
  ),
  render: () => ({
    props: { events: sampleEvents(), today: TODAY, date: TODAY },
    template: `<div style="${stage}"><andes-event-calendar aria-label="Studio calendar" [events]="events" [(date)]="date" view="week" ${base}
      style="--andes-event-calendar-hour-height: 2.75rem; --andes-event-calendar-today-color: var(--andes-color-success); --andes-event-calendar-weekend-background: transparent; --andes-event-calendar-event-color: var(--andes-color-success); --andes-event-calendar-scroll-height: 28rem;" /></div>`,
  }),
};
