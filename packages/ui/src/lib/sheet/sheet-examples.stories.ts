import {
  Component,
  computed,
  ElementRef,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideListFilter } from '@ng-icons/lucide';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { AndesButton } from '../button';
import { AndesCheckboxGroup } from '../checkbox';
import { AndesDivider } from '../divider';
import { AndesInput } from '../input';
import { AndesRadioGroup } from '../radio-group';
import { AndesSwitch } from '../switch';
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
          #nameField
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
              <andes-button size="sm" variant="outline" (click)="keepEditing()"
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
  private readonly nameField = viewChild.required('nameField', {
    read: ElementRef<HTMLElement>,
  });

  /** The question takes its own buttons with it, so focus goes back to the field first. */
  protected keepEditing(): void {
    this.nameField().nativeElement.querySelector('input')?.focus();
    this.asked.set(false);
  }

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

const SECTION = 'display: grid; gap: 0.75rem;';
const SECTION_TITLE =
  'margin: 0; font-size: var(--andes-font-size-sm); font-weight: var(--andes-font-weight-medium);';

@Component({
  selector: 'andes-story-sheet-filters',
  imports: [
    ...SHEET,
    AndesCheckboxGroup,
    AndesDivider,
    AndesInput,
    AndesRadioGroup,
    AndesSwitch,
    NgIcon,
  ],
  providers: [provideIcons({ lucideListFilter })],
  template: `
    <andes-sheet>
      <andes-button variant="outline" andesSheetTrigger>
        <ng-icon slot="icon-start" name="lucideListFilter" />
        Filters ({{ count() }})
      </andes-button>
      <andes-sheet-header>
        <andes-sheet-title>Filter orders</andes-sheet-title>
        <andes-sheet-description
          >Results update when you close the panel.</andes-sheet-description
        >
      </andes-sheet-header>
      <div
        style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem;"
      >
        <section style="${SECTION}" aria-labelledby="filter-status">
          <h3 id="filter-status" style="${SECTION_TITLE}">Status</h3>
          <andes-checkbox-group
            aria-labelledby="filter-status"
            orientation="vertical"
            [options]="statusOptions"
            [value]="statuses()"
            (valueChange)="statuses.set($event)"
          />
        </section>
        <andes-divider spacing="none" />
        <section style="${SECTION}" aria-labelledby="filter-period">
          <h3 id="filter-period" style="${SECTION_TITLE}">Period</h3>
          <andes-radio-group
            aria-labelledby="filter-period"
            orientation="vertical"
            [options]="periodOptions"
            [(value)]="period"
          />
        </section>
        <andes-divider spacing="none" />
        <section style="${SECTION}" aria-labelledby="filter-total">
          <h3 id="filter-total" style="${SECTION_TITLE}">Total (S/)</h3>
          <div
            style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem;"
          >
            <andes-input
              aria-label="Minimum total"
              placeholder="Min"
              inputMode="numeric"
              [value]="min()"
              (valueChange)="min.set($event)"
            />
            <andes-input
              aria-label="Maximum total"
              placeholder="Max"
              inputMode="numeric"
              [value]="max()"
              (valueChange)="max.set($event)"
            />
          </div>
        </section>
        <andes-divider spacing="none" />
        <div style="display: flex; justify-content: space-between; gap: 1rem;">
          <span id="filter-mine">Only my orders</span>
          <andes-switch
            aria-labelledby="filter-mine"
            [checked]="mine()"
            (checkedChange)="mine.set($event)"
          />
        </div>
      </div>
      <andes-sheet-footer>
        <andes-button andesSheetClose>Show results</andes-button>
        <andes-button variant="outline" (click)="clear()"
          >Clear all</andes-button
        >
      </andes-sheet-footer>
    </andes-sheet>
  `,
})
class FiltersStory {
  protected readonly statusOptions = ['Pending', 'Paid', 'Shipped'].map(
    (status) => ({ label: status, value: status }),
  );
  protected readonly periodOptions = [
    { label: 'Any time', value: 'any' },
    { label: 'Last 7 days', value: 'week' },
    { label: 'Last 30 days', value: 'month' },
  ];
  protected readonly statuses = signal<readonly string[]>(['Pending']);
  protected readonly period = signal<string | null>('any');
  protected readonly min = signal('');
  protected readonly max = signal('');
  protected readonly mine = signal(false);

  protected readonly count = computed(
    () =>
      this.statuses().length +
      Number(this.period() !== 'any') +
      Number(this.min() !== '' || this.max() !== '') +
      Number(this.mine()),
  );

  protected clear(): void {
    this.statuses.set([]);
    this.period.set('any');
    this.min.set('');
    this.max.set('');
    this.mine.set(false);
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
export const Filters: StoryObj = story(
  FiltersStory,
  'andes-story-sheet-filters',
);
