import { Component, computed, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesInput } from '../input';
import type { AndesEdgePanelBeforeClose } from './edge-panel';
import { AndesSheet } from './sheet';
import { AndesSheetClose } from './sheet-close';
import {
  AndesSheetDescription,
  AndesSheetFooter,
  AndesSheetHeader,
  AndesSheetTitle,
} from './sheet-parts';
import { AndesSheetTrigger } from './sheet-trigger';

const SHEET = [
  AndesButton,
  AndesSheet,
  AndesSheetTrigger,
  AndesSheetHeader,
  AndesSheetTitle,
  AndesSheetDescription,
  AndesSheetFooter,
  AndesSheetClose,
];

const ROW =
  'display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.625rem 0; border-bottom: 1px solid var(--andes-color-border);';

@Component({
  selector: 'andes-story-sheet-order',
  imports: SHEET,
  template: `
    <andes-sheet>
      <andes-button variant="outline" andesSheetTrigger
        >View order</andes-button
      >
      <andes-sheet-header>
        <andes-sheet-title>Order #1042</andes-sheet-title>
        <andes-sheet-description
          >Placed 2 hours ago by Ana Torres.</andes-sheet-description
        >
      </andes-sheet-header>
      @for (line of lines; track line.name) {
        <div style="${ROW}">
          <span>{{ line.name }}</span><strong>S/ {{ line.price }}</strong>
        </div>
      }
      <div style="${ROW}"><span>Total</span><strong>S/ 248</strong></div>
      <andes-sheet-footer>
        <andes-button>Mark as shipped</andes-button>
        <andes-button variant="outline" andesSheetClose>Close</andes-button>
      </andes-sheet-footer>
    </andes-sheet>
  `,
})
class OrderStory {
  protected readonly lines = [
    { name: 'Desk lamp', price: 89 },
    { name: 'Notebook × 3', price: 39 },
    { name: 'Office chair', price: 120 },
  ];
}

@Component({
  selector: 'andes-story-sheet-edit',
  imports: [...SHEET, AndesInput],
  template: `
    <andes-sheet [(open)]="open" [beforeClose]="guard">
      <andes-button variant="outline" andesSheetTrigger
        >Edit customer</andes-button
      >
      <andes-sheet-header>
        <andes-sheet-title>Edit customer</andes-sheet-title>
      </andes-sheet-header>
      <div style="display: grid; gap: 0.75rem;">
        <andes-input
          aria-label="Name"
          [value]="name()"
          (valueChange)="name.set($event)"
          [status]="invalid() ? 'error' : undefined"
        />
        @if (invalid()) {
          <span role="alert" style="color: var(--andes-color-danger);"
            >The name is required.</span
          >
        }
        @if (asked()) {
          <div role="alert" style="display: grid; gap: 0.5rem;">
            <span>You have unsaved changes.</span>
            <div style="display: flex; gap: 0.5rem;">
              <andes-button size="sm" variant="danger" (click)="discard()"
                >Discard</andes-button
              >
              <andes-button
                size="sm"
                variant="outline"
                (click)="asked.set(false)"
                >Keep editing</andes-button
              >
            </div>
          </div>
        }
      </div>
      <andes-sheet-footer>
        <andes-button [disabled]="invalid()" (click)="save()"
          >Save</andes-button
        >
      </andes-sheet-footer>
    </andes-sheet>
  `,
})
class EditStory {
  protected readonly open = signal(false);
  private readonly saved = signal('Ana Torres');
  protected readonly name = signal('Ana Torres');
  protected readonly asked = signal(false);
  protected readonly invalid = computed(() => this.name().trim() === '');

  protected readonly guard: AndesEdgePanelBeforeClose = () => {
    const clean = this.name() === this.saved();
    this.asked.set(!clean);
    return clean;
  };

  protected save(): void {
    this.saved.set(this.name());
    this.asked.set(false);
    this.open.set(false);
  }

  protected discard(): void {
    this.name.set(this.saved());
    this.asked.set(false);
    this.open.set(false);
  }
}

@Component({
  selector: 'andes-story-sheet-cart',
  imports: SHEET,
  template: `
    <andes-sheet>
      <andes-button andesSheetTrigger>Cart ({{ count() }})</andes-button>
      <andes-sheet-header>
        <andes-sheet-title>Your cart</andes-sheet-title>
      </andes-sheet-header>
      @for (item of items(); track item.name) {
        <div style="${ROW}">
          <span>{{ item.name }}</span>
          <span style="display: flex; align-items: center; gap: 0.5rem;">
            <andes-button
              size="icon-sm"
              variant="outline"
              [aria-label]="'One less ' + item.name"
              (click)="change(item.name, -1)"
              >−</andes-button
            >
            {{ item.units }}
            <andes-button
              size="icon-sm"
              variant="outline"
              [aria-label]="'One more ' + item.name"
              (click)="change(item.name, 1)"
              >+</andes-button
            >
          </span>
        </div>
      } @empty {
        <p>Your cart is empty.</p>
      }
      <andes-sheet-footer>
        <andes-button [disabled]="count() === 0">Checkout</andes-button>
        <andes-button variant="outline" andesSheetClose
          >Keep shopping</andes-button
        >
      </andes-sheet-footer>
    </andes-sheet>
  `,
})
class CartStory {
  protected readonly items = signal([
    { name: 'Coffee beans', units: 2 },
    { name: 'Filter papers', units: 1 },
  ]);
  protected readonly count = computed(() =>
    this.items().reduce((total, item) => total + item.units, 0),
  );

  protected change(name: string, by: number): void {
    this.items.update((items) =>
      items
        .map((item) =>
          item.name === name ? { ...item, units: item.units + by } : item,
        )
        .filter((item) => item.units > 0),
    );
  }
}

const meta: Meta = {
  title: 'Feedback/Sheet/Examples',
  parameters: { layout: 'padded' },
};

export default meta;

const story = (component: unknown, selector: string): StoryObj => ({
  render: () => ({
    moduleMetadata: { imports: [component as never] },
    template: `<${selector} />`,
  }),
});

export const OrderDetail: StoryObj = story(
  OrderStory,
  'andes-story-sheet-order',
);
export const UnsavedChanges: StoryObj = story(
  EditStory,
  'andes-story-sheet-edit',
);
export const Cart: StoryObj = story(CartStory, 'andes-story-sheet-cart');
