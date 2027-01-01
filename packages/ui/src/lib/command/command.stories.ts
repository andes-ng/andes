import { Component, computed, signal, viewChild } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { expect, waitFor, within } from 'storybook/test';

import { CAPTION, StoryCommandIcons } from '../../testing/command-story-kit';
import { AndesButton } from '../button';
import { AndesCommand } from './command';
import type { AndesCommandEntry, AndesCommandItem } from './command-types';

const NAVIGATION: AndesCommandEntry[] = [
  {
    heading: 'Suggestions',
    items: [
      {
        value: 'dashboard',
        label: 'Dashboard',
        icon: 'lucideHouse',
        shortcut: 'G D',
      },
      {
        value: 'orders',
        label: 'Sales orders',
        icon: 'lucideShoppingCart',
        shortcut: ['G', 'O'],
      },
      {
        value: 'customers',
        label: 'Customers',
        icon: 'lucideUsers',
        keywords: ['clients', 'accounts'],
      },
      {
        value: 'invoices',
        label: 'Invoices',
        icon: 'lucideReceipt',
        description: 'Billing',
      },
    ],
  },
  { separator: true },
  {
    heading: 'Settings',
    items: [
      {
        value: 'profile',
        label: 'Profile',
        icon: 'lucideUser',
        shortcut: 'Mod+P',
      },
      {
        value: 'appearance',
        label: 'Appearance',
        icon: 'lucidePalette',
        keywords: ['theme', 'dark', 'light'],
      },
      {
        value: 'billing',
        label: 'Billing',
        icon: 'lucideCreditCard',
        disabled: true,
      },
      {
        value: 'shortcuts',
        label: 'Keyboard shortcuts',
        icon: 'lucideKeyboard',
        shortcut: 'Mod+/',
      },
    ],
  },
];

/** A controlled active item: the buttons move it, the arrow keys follow. */
@Component({
  selector: 'andes-story-controlled-command',
  imports: [AndesButton, AndesCommand, StoryCommandIcons],
  template: `
    <andes-story-command-icons />
    <div
      style="display: flex; flex-direction: column; gap: 0.75rem; width: min(30rem, calc(100vw - 2rem));"
    >
      <div style="display: flex; gap: 0.5rem;">
        <andes-button
          size="sm"
          variant="outline"
          (click)="value.set('appearance')"
          >Appearance</andes-button
        >
        <andes-button
          size="sm"
          variant="outline"
          (click)="value.set('invoices')"
          >Invoices</andes-button
        >
      </div>
      <andes-command [items]="items()" [(value)]="value" [autoFocus]="false" />
      <p style="${CAPTION}">Active item: {{ value() }}</p>
    </div>
  `,
})
class StoryControlledCommand {
  private readonly icons = viewChild(StoryCommandIcons);
  protected readonly items = computed(
    () => this.icons()?.decorate(NAVIGATION) ?? [],
  );
  protected readonly value = signal<string | null>('profile');
}

const meta: Meta<AndesCommand> = {
  title: 'Navigation/Command',
  component: AndesCommand,
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [StoryCommandIcons] })],
  parameters: {
    docs: {
      description: {
        component:
          'A searchable list of commands: a search box over items grouped under headings, filtered and ranked as you type with a fuzzy match, with the matched letters highlighted. Focus stays in the search box while the arrow keys move through the list (Home and End jump to the ends, Enter selects). Items can carry icons, keywords, shortcuts that run them and a nested page; the command dialog opens the same list over a scrim with a global shortcut.',
      },
    },
  },
  argTypes: {
    shouldFilter: { control: 'boolean' },
    loop: { control: 'boolean' },
    highlight: { control: 'boolean' },
    loading: { control: 'boolean' },
    vimBindings: { control: 'boolean' },
    showHints: { control: 'boolean' },
    itemShortcuts: { control: 'boolean' },
    placeholder: { control: 'text' },
    emptyText: { control: 'text' },
    loadingText: { control: 'text' },
    label: { control: 'text' },
  },
  args: {
    shouldFilter: true,
    loop: true,
    highlight: true,
    loading: false,
    vimBindings: false,
    showHints: false,
    itemShortcuts: true,
    placeholder: 'Type a command or search…',
    emptyText: 'No results found.',
    loadingText: 'Loading…',
    label: 'Command menu',
  },
  render: (args) => ({
    props: { ...args, sampleEntries: NAVIGATION },
    template: `
      <andes-story-command-icons #icons />
      <div style="width: min(30rem, calc(100vw - 2rem));">
        <andes-command
          [items]="icons.decorate(sampleEntries)"
          [shouldFilter]="shouldFilter"
          [loop]="loop"
          [highlight]="highlight"
          [loading]="loading"
          [vimBindings]="vimBindings"
          [showHints]="showHints"
          [itemShortcuts]="itemShortcuts"
          [placeholder]="placeholder"
          [emptyText]="emptyText"
          [loadingText]="loadingText"
          [label]="label"
          [autoFocus]="false"
        />
      </div>
    `,
  }),
};

export default meta;

type Story = StoryObj<AndesCommand>;

/**
 * Types in the search box of the command named `name` and waits for the list to be filtered.
 * A story's `props` are also written onto the command itself, so a prop that shares its name
 * with a member of the component breaks the filtering; this is what catches it.
 */
function filtersTo(
  name: string,
  search: string,
  option: RegExp,
): NonNullable<Story['play']> {
  return async ({ canvas, userEvent }) => {
    const box = canvas.getByRole('combobox', { name });
    await userEvent.type(box, search);
    const list = canvas.getByRole('listbox', { name });
    await waitFor(async () => {
      const options = within(list).getAllByRole('option');
      await expect(options).toHaveLength(1);
      await expect(options[0]).toHaveTextContent(option);
    });
    await userEvent.clear(box);
  };
}

/**
 * Type "ord", "dark" (a keyword), "theme" or "clients": matches are fuzzy and ranked. The list
 * shows icons, descriptions, keyboard shortcuts at the end of the row, a disabled item, and
 * `keywords` that match words which are not shown (type "theme" to find "Appearance").
 */
export const Default: Story = {};

/*
 * The `...Filters` stories are run by the story tests only, so the ones they copy open
 * untouched.
 */
export const DefaultFilters: Story = {
  ...Default,
  tags: ['!dev', '!autodocs'],
  play: filtersTo('Command menu', 'dark', /Appearance/),
};

/**
 * The two states with no list to show: a custom `emptyText` (type a word that matches nothing)
 * and `loading`, which shows a row while results are on their way.
 */
export const States: Story = {
  render: () => ({
    props: { sampleEntries: NAVIGATION },
    template: `
      <andes-story-command-icons #icons />
      <div style="display: flex; flex-direction: column; gap: 1.5rem; width: min(30rem, calc(100vw - 2rem));">
        <div>
          <p style="${CAPTION}">Custom empty text: type a word that matches nothing.</p>
          <andes-command [items]="icons.decorate(sampleEntries)" emptyText="Nothing here. Try another word." label="Empty state" [autoFocus]="false" />
        </div>
        <div>
          <p style="${CAPTION}">loading</p>
          <andes-command [items]="icons.decorate(sampleEntries)" [loading]="true" [itemShortcuts]="false" label="Loading" [autoFocus]="false" />
        </div>
      </div>
    `,
  }),
};

/**
 * Two customizations, one command each: a custom row template (a coloured status dot and the
 * label cut into matched slices) and a custom `filter` that ranks by anything you like - here,
 * only names that start with the text.
 */
export const Customization: Story = {
  render: () => ({
    props: {
      statusItems: [
        { value: 'ok', label: 'Warehouse north', data: 'ok' },
        { value: 'late', label: 'Warehouse south', data: 'late' },
        { value: 'off', label: 'Warehouse east', data: 'off' },
      ] as AndesCommandItem[],
      sampleEntries: NAVIGATION,
      startsWith: (item: AndesCommandItem, search: string) =>
        (item.label ?? item.value)
          .toLowerCase()
          .startsWith(search.toLowerCase())
          ? 1
          : 0,
    },
    template: `
      <andes-story-command-icons #icons />
      <div style="display: flex; flex-direction: column; gap: 1.5rem; width: min(30rem, calc(100vw - 2rem));">
        <div>
          <p style="${CAPTION}">Custom row template</p>
          <andes-command [items]="statusItems" [itemTemplate]="row" label="Warehouses" [autoFocus]="false" />
          <ng-template #row let-item let-segments="segments">
            <span aria-hidden="true" style="width: 0.5rem; height: 0.5rem; border-radius: 9999px;"
              [style.background]="item.data === 'ok' ? 'var(--andes-color-success)' : item.data === 'late' ? 'var(--andes-color-warning)' : 'var(--andes-color-muted-foreground)'"></span>
            <span style="flex: 1;">
              @for (segment of segments; track $index) {
                @if (segment.match) { <mark style="background: transparent; color: inherit; font-weight: 700;">{{ segment.text }}</mark> } @else { <ng-container>{{ segment.text }}</ng-container> }
              }
            </span>
            <span style="font-size: 0.75rem; color: var(--andes-color-muted-foreground);">{{ item.data }}</span>
          </ng-template>
        </div>
        <div>
          <p style="${CAPTION}">Custom filter: only names that start with the text</p>
          <andes-command [items]="icons.decorate(sampleEntries)" [filter]="startsWith" [itemShortcuts]="false" label="Starts with" [autoFocus]="false" />
        </div>
      </div>
    `,
  }),
};

export const StatesFilters: Story = {
  ...States,
  tags: ['!dev', '!autodocs'],
  play: filtersTo('Empty state', 'prof', /Profile/),
};

export const CustomizationFilters: Story = {
  ...Customization,
  tags: ['!dev', '!autodocs'],
  play: filtersTo('Starts with', 'prof', /Profile/),
};

/** The active item is a two-way `value`. */
export const ControlledValue: Story = {
  render: () => ({
    moduleMetadata: { imports: [StoryControlledCommand] },
    template: `<andes-story-controlled-command />`,
  }),
};

/** Right-to-left: the field, shortcuts and chevrons mirror. */
export const RightToLeft: Story = {
  render: () => ({
    props: {
      items: [
        { value: 'home', label: 'الرئيسية', shortcut: 'G H' },
        { value: 'orders', label: 'الطلبات' },
        {
          value: 'more',
          label: 'المزيد',
          children: [{ value: 'x', label: 'عنصر' }],
        },
      ] as AndesCommandItem[],
    },
    template: `
      <div dir="rtl" style="width: min(30rem, calc(100vw - 2rem));">
        <andes-command [items]="items" placeholder="اكتب أمرا أو ابحث…" [autoFocus]="false" />
      </div>
    `,
  }),
};
