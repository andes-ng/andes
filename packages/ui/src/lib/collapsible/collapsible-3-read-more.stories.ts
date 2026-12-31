import { NgIcon } from '@ng-icons/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import {
  CHEVRON,
  COLLAPSIBLE_STORY_STYLES as styles,
  collapsibleIcons,
} from '../../testing/collapsible-story-kit';
import { AndesButton } from '../button';
import { AndesCollapsible } from './collapsible';
import { AndesCollapsibleContent } from './collapsible-content';
import { AndesCollapsibleTrigger } from './collapsible-trigger';

const meta: Meta<AndesCollapsible> = {
  title: 'Data Display/Collapsible/Read more',
  component: AndesCollapsible,
};

export default meta;

type Story = StoryObj<AndesCollapsible>;

/**
 * `collapsedHeight` keeps a preview of the content while collapsed. Focus that reaches something
 * inside the preview expands it, so a link is never focused while it is clipped away.
 */
export const Preview: Story = {
  render: () => ({
    moduleMetadata: {
      imports: [
        NgIcon,
        AndesButton,
        AndesCollapsible,
        AndesCollapsibleTrigger,
        AndesCollapsibleContent,
      ],
      providers: [collapsibleIcons],
    },
    styles,
    template: `
      <andes-collapsible #terms="andesCollapsible" class="panel">
        <andes-collapsible-content collapsedHeight="4.125rem">
          <p style="margin: 0 0 0.5rem;">Orders placed before noon leave the warehouse the same day. Orders placed later leave on the next business day, and you receive the tracking number by email.</p>
          <p style="margin: 0 0 0.5rem;">Returns are free for 30 days. Pack the items in their original box and drop it at any collection point.</p>
          <p style="margin: 0;">Read the <a href="#policy">full return policy</a>.</p>
        </andes-collapsible-content>
        <andes-button variant="link" size="sm" andesCollapsibleTrigger>
          {{ terms.open() ? 'Show less' : 'Show more' }} ${CHEVRON}
        </andes-button>
      </andes-collapsible>
    `,
  }),
};
