import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideHeadphones, lucideShoppingCart } from '@ng-icons/lucide';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { signal } from '@angular/core';

import { AndesButton } from '../button';
import { AndesTag } from '../tag';
import {
  AndesCard,
  AndesCardContent,
  AndesCardDescription,
  AndesCardFooter,
  AndesCardHeader,
  AndesCardTitle,
} from './card';

/** Stands in for the product photo, so the story loads nothing from outside. */
const COVER_STYLE =
  'display: flex; align-items: center; justify-content: center; height: 140px; font-size: 3rem;' +
  ' background: color-mix(in srgb, var(--andes-color-card-foreground) 6%, var(--andes-color-card));';

const meta: Meta<AndesCard> = {
  title: 'Data Display/Card/Product',
  component: AndesCard,
  decorators: [
    moduleMetadata({
      imports: [
        AndesCardHeader,
        AndesCardTitle,
        AndesCardDescription,
        AndesCardContent,
        AndesCardFooter,
        AndesButton,
        AndesTag,
        NgIcon,
      ],
      providers: [provideIcons({ lucideHeadphones, lucideShoppingCart })],
    }),
  ],
};

export default meta;

type Story = StoryObj<AndesCard>;

/**
 * With `href` the whole card is one link, named by its title. The button inside stays a control
 * of its own: it sits above the link and pressing it does not follow it.
 */
export const Product: Story = {
  render: () => ({
    props: { coverStyle: COVER_STYLE, inCart: signal(0) },
    template: `
      <andes-card href="#headphones" style="width: min(280px, calc(100vw - 3rem));">
        <div [style]="coverStyle"><ng-icon name="lucideHeadphones" aria-hidden="true" /></div>
        <andes-card-header>
          <andes-card-title>Studio headphones</andes-card-title>
          <andes-card-description>Over-ear, 30 hours of battery.</andes-card-description>
        </andes-card-header>
        <andes-card-content style="display: flex; align-items: center; justify-content: space-between;">
          <strong>$149</strong>
          <andes-tag>In stock</andes-tag>
        </andes-card-content>
        <andes-card-footer>
          <andes-button size="sm" (click)="inCart.set(inCart() + 1)">
            <ng-icon slot="icon-start" name="lucideShoppingCart" aria-hidden="true" />
            Add to cart
          </andes-button>
          <span role="status">{{ inCart() ? inCart() + ' in cart' : '' }}</span>
        </andes-card-footer>
      </andes-card>
    `,
  }),
};
