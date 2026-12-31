import { Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesCheckbox } from '../checkbox';
import { AndesSwitch } from '../switch';
import { AndesDrawer } from './drawer';
import { AndesDrawerClose } from './drawer-close';
import {
  AndesDrawerDescription,
  AndesDrawerFooter,
  AndesDrawerHeader,
  AndesDrawerTitle,
} from './drawer-parts';
import { AndesDrawerTrigger } from './drawer-trigger';

const DRAWER = [
  AndesButton,
  AndesDrawer,
  AndesDrawerTrigger,
  AndesDrawerHeader,
  AndesDrawerTitle,
  AndesDrawerDescription,
  AndesDrawerFooter,
  AndesDrawerClose,
];

const ROW =
  'display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.625rem 0; border-bottom: 1px solid var(--andes-color-border);';

@Component({
  selector: 'andes-story-drawer-actions',
  imports: DRAWER,
  template: `
    <andes-drawer height="340">
      <andes-button variant="outline" andesDrawerTrigger
        >Order actions</andes-button
      >
      <andes-drawer-header>
        <andes-drawer-title>Order #1042</andes-drawer-title>
        <andes-drawer-description>Choose what to do.</andes-drawer-description>
      </andes-drawer-header>
      <div style="display: grid; gap: 0.25rem;">
        @for (action of actions; track action) {
          <andes-button
            variant="ghost"
            fullWidth
            andesDrawerClose
            (click)="last.set(action)"
            >{{ action }}</andes-button
          >
        }
        <andes-button variant="danger" fullWidth andesDrawerClose
          >Cancel order</andes-button
        >
      </div>
    </andes-drawer>
    <p aria-live="polite">Last action: {{ last() || 'none' }}</p>
  `,
})
class ActionsStory {
  protected readonly actions = ['Duplicate', 'Print', 'Send by email'];
  protected readonly last = signal('');
}

@Component({
  selector: 'andes-story-drawer-filters',
  imports: [...DRAWER, AndesCheckbox, AndesSwitch],
  template: `
    <andes-drawer height="420">
      <andes-button variant="outline" andesDrawerTrigger
        >Filters ({{ active().length }})</andes-button
      >
      <andes-drawer-header>
        <andes-drawer-title>Filter orders</andes-drawer-title>
      </andes-drawer-header>
      @for (state of states; track state) {
        <div style="${ROW}">
          <andes-checkbox
            [checked]="active().includes(state)"
            (checkedChange)="toggle(state, $event)"
            >{{ state }}</andes-checkbox
          >
        </div>
      }
      <div style="${ROW}">
        <span id="only-mine">Only my orders</span>
        <andes-switch
          aria-labelledby="only-mine"
          [checked]="mine()"
          (checkedChange)="mine.set($event)"
        />
      </div>
      <andes-drawer-footer>
        <andes-button fullWidth andesDrawerClose>Show results</andes-button>
        <andes-button variant="outline" fullWidth (click)="clear()"
          >Clear</andes-button
        >
      </andes-drawer-footer>
    </andes-drawer>
  `,
})
class FiltersStory {
  protected readonly states = ['Pending', 'Paid', 'Shipped', 'Cancelled'];
  protected readonly active = signal<string[]>(['Pending']);
  protected readonly mine = signal(false);

  protected clear(): void {
    this.active.set([]);
    this.mine.set(false);
  }

  protected toggle(state: string, on: boolean): void {
    this.active.update((list) =>
      on ? [...list, state] : list.filter((item) => item !== state),
    );
  }
}

@Component({
  selector: 'andes-story-drawer-snap',
  imports: DRAWER,
  template: `
    <andes-drawer [snapPoints]="[0.4, 0.9]" [(activeSnapPoint)]="point">
      <andes-button variant="outline" andesDrawerTrigger
        >Nearby stores</andes-button
      >
      <andes-drawer-header>
        <andes-drawer-title>Nearby stores</andes-drawer-title>
        <andes-drawer-description
          >Drag up to see them all.</andes-drawer-description
        >
      </andes-drawer-header>
      @for (store of stores; track store) {
        <div style="${ROW}">
          <span>Store {{ store }}</span>
          <andes-button size="sm" variant="outline">Route</andes-button>
        </div>
      }
    </andes-drawer>
    <p aria-live="polite">Height: {{ (point() ?? 0.4) * 100 }}%</p>
  `,
})
class SnapStory {
  protected readonly stores = Array.from({ length: 12 }, (_, i) => i + 1);
  protected readonly point = signal<number | null>(null);
}

const meta: Meta = {
  title: 'Feedback/Drawer/Examples',
  parameters: { layout: 'padded' },
};

export default meta;

const story = (component: unknown, selector: string): StoryObj => ({
  render: () => ({
    moduleMetadata: { imports: [component as never] },
    template: `<${selector} />`,
  }),
});

export const Actions: StoryObj = story(
  ActionsStory,
  'andes-story-drawer-actions',
);
export const MobileFilters: StoryObj = story(
  FiltersStory,
  'andes-story-drawer-filters',
);
export const SnapPoints: StoryObj = story(SnapStory, 'andes-story-drawer-snap');
