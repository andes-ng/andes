import { NgIcon } from '@ng-icons/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CHEVRON,
  COLLAPSIBLE_STORY_STYLES as styles,
  collapsibleIcons,
} from '../../testing/collapsible-story-kit';
import { AndesButton } from '../button';
import { AndesTag } from '../tag';
import { AndesCollapsible } from './collapsible';
import { AndesCollapsibleContent } from './collapsible-content';
import { AndesCollapsibleTrigger } from './collapsible-trigger';

const meta: Meta<AndesCollapsible> = {
  title: 'Data Display/Collapsible/Order detail',
  component: AndesCollapsible,
};

export default meta;

type Story = StoryObj<AndesCollapsible>;

/** A summary that is always visible, with the lines of the order behind its trigger. */
export const OrderSummary: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        NgIcon,
        AndesButton,
        AndesTag,
        AndesCollapsible,
        AndesCollapsibleTrigger,
        AndesCollapsibleContent,
      ],
      providers: [collapsibleIcons],
    },
    styles,
    template: `
      <andes-collapsible class="panel item">
        <div class="row">
          <h4>Order 1042</h4>
          <andes-tag color="success">Shipped</andes-tag>
        </div>
        <div class="row"><span>Total</span><strong>$184.00</strong></div>
        <andes-collapsible-content>
          <div class="body">
            <div class="row"><span>2 x Desk lamp</span><span>$96.00</span></div>
            <div class="row"><span>1 x Monitor stand</span><span>$72.00</span></div>
            <div class="row"><span>Shipping</span><span>$16.00</span></div>
          </div>
        </andes-collapsible-content>
        <andes-button variant="ghost" size="sm" fullWidth andesCollapsibleTrigger>Order lines ${CHEVRON}</andes-button>
      </andes-collapsible>
    `,
  }),
};
